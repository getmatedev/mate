//! Read-only checks share compiler validators without running code generation.
use serde::Serialize;
use super::analysis::{parse_source, SourceMap, SourceRange};
use super::diagnostics::DiagnosticCode;
use super::diagnostics::RepairContext;
use super::model::ComponentModel;
use super::strategy::resolve_shadow_mode;

#[derive(Debug, Serialize)]
pub struct CheckSource { pub file: Option<String> }

#[derive(Debug, Serialize)]
pub struct CheckDiagnostic {
    pub code: &'static str,
    pub severity: &'static str,
    pub message: String,
    pub range: Option<SourceRange>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CheckResult {
    pub schema_version: u8,
    pub source: CheckSource,
    pub ok: bool,
    pub diagnostics: Vec<CheckDiagnostic>,
}

impl CheckResult {
    pub(super) fn failure(file: Option<&str>, code: DiagnosticCode, message: impl Into<String>, range: Option<SourceRange>) -> Self {
        Self { schema_version: 1, source: CheckSource { file: file.map(String::from) }, ok: false,
            diagnostics: vec![CheckDiagnostic { code: code.as_str(), severity: "error", message: message.into(), range }] }
    }

    pub fn read_error(file: &str, message: impl Into<String>) -> Self {
        Self::failure(Some(file), DiagnosticCode::IoRead, message, None)
    }

    pub fn exit_code(&self) -> u8 {
        diagnostic_exit_code(self.ok, &self.diagnostics)
    }
}

pub(super) fn diagnostic_exit_code(ok: bool, diagnostics: &[CheckDiagnostic]) -> u8 {
    if ok { return 0; }
    if diagnostics.iter().any(|diagnostic| matches!(diagnostic.code, "MATE_IO_READ" | "MATE_INPUT_FILE" | "MATE_INPUT_REQUEST")) { 2 } else { 1 }
}

pub fn check_mate(source: &str, file: Option<&str>) -> CheckResult {
    checked_tree(source, file).0
}

// Graph projection can reuse the exact validated tree without parsing a second time.
pub(super) fn checked_tree(source: &str, file: Option<&str>) -> (CheckResult, Option<tree_sitter::Tree>) {
    let checked = checked_source(source, file);
    (checked.result, checked.tree)
}

pub(super) struct CheckedSource {
    pub result: CheckResult,
    pub tree: Option<tree_sitter::Tree>,
    pub repair: Option<RepairContext>,
}

pub(super) fn checked_source(source: &str, file: Option<&str>) -> CheckedSource {
    if file.is_some_and(|file| file.contains('\0')) {
        return CheckedSource { result: CheckResult::failure(file, DiagnosticCode::InputFile, "check filename metadata must not contain NUL characters", None), tree: None, repair: None };
    }
    let map = SourceMap::new(source);
    if let Some(offset) = source.find('\0') {
        return CheckedSource { result: CheckResult::failure(file, DiagnosticCode::SourceNul, "check source must not contain NUL characters", Some(map.range(offset..offset + 1))), tree: None, repair: None };
    }
    let tree = parse_source(source);
    let root = tree.root_node();
    match ComponentModel::analyze(root, source).and_then(|_| resolve_shadow_mode(root, source)) {
        Ok(_) => CheckedSource { result: CheckResult { schema_version: 1, source: CheckSource { file: file.map(String::from) }, ok: true, diagnostics: vec![] }, tree: Some(tree), repair: None },
        Err(error) => CheckedSource { result: CheckResult::failure(file, error.code, error.legacy.message, Some(map.range(error.span))), tree: None, repair: error.repair },
    }
}

#[cfg(any(target_arch = "wasm32", test))]
pub(crate) fn check_request_json(request: &str) -> CheckResult {
    #[derive(serde::Deserialize)]
    struct Request { source: String, file: Option<String> }
    match serde_json::from_str::<Request>(request) {
        Ok(request) => check_mate(&request.source, request.file.as_deref()),
        Err(_) => CheckResult::failure(None, DiagnosticCode::InputRequest,
            "invalid check request: expected a source string and optional file string", None),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn json_transport_preserves_nul_and_unicode_and_rejects_malformed_requests() {
        let source = "const greeting = '👋'\n<p>\0</p>";
        let request = serde_json::json!({"source": source, "file": "src/café.mate"}).to_string();
        assert_eq!(serde_json::to_value(check_request_json(&request)).unwrap(),
            serde_json::to_value(check_mate(source, Some("src/café.mate"))).unwrap());
        for invalid in ["not json", "{}", r#"{"source":null}"#, r#"{"source":"<p />","file":true}"#] {
            let result = check_request_json(invalid);
            assert_eq!(result.exit_code(), 2);
            assert_eq!(result.diagnostics[0].code, "MATE_INPUT_REQUEST");
            assert!(result.diagnostics[0].range.is_none());
        }
        assert!(check_request_json(r#"{"source":"<p />"}"#).ok);
    }
}
