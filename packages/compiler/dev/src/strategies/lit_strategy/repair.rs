//! Read-only decision plans use typed facts retained at validator error sites.
use serde::Serialize;
use super::analysis::{SourceMap, SourceRange};
use super::check::{checked_source, diagnostic_exit_code, CheckDiagnostic, CheckResult};
use super::diagnostics::RepairContext;
use super::source_identity::source_hash;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum RepairStatus { NotNeeded, RequiresDecision, Unsupported, Unavailable }

#[derive(Debug, Serialize)]
pub struct RepairSource { pub file: Option<String>, pub hash: Option<String> }

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RepairPlanResult {
    pub schema_version: u8,
    pub source: RepairSource,
    pub ok: bool,
    pub status: RepairStatus,
    pub diagnostics: Vec<CheckDiagnostic>,
    pub plans: Vec<RepairPlan>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RepairPlan {
    pub id: &'static str,
    pub diagnostic_code: &'static str,
    pub range: SourceRange,
    pub summary: String,
    pub requires_decision: bool,
    pub facts: RepairFacts,
    pub alternatives: Vec<RepairAlternative>,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum RepairFacts {
    ReadonlyProp { name: String },
    RenderArity { name: String, expected_count: usize, actual_count: usize, parameters: Vec<String>, declaration_range: SourceRange },
    ShadowMode { actual: String, allowed: Vec<&'static str> },
}

#[derive(Debug, Serialize)]
pub struct RepairAlternative {
    pub id: &'static str,
    pub label: &'static str,
    pub explanation: &'static str,
    pub decisions: Vec<&'static str>,
}

fn alternative(id: &'static str, label: &'static str, explanation: &'static str, decisions: &[&'static str]) -> RepairAlternative {
    RepairAlternative { id, label, explanation, decisions: decisions.to_vec() }
}

fn project(diagnostic: &CheckDiagnostic, context: RepairContext, source: &str) -> Option<RepairPlan> {
    let range = diagnostic.range.clone()?;
    let (id, summary, facts, alternatives) = match (diagnostic.code, context) {
        ("MATE_PROP_READONLY", RepairContext::ReadonlyProp { name }) => (
            "readonly-prop-write", format!("Choose how to handle the write to readonly prop '{name}'."),
            RepairFacts::ReadonlyProp { name },
            vec![
                alternative("request-owner-update", "Request an update from the owner",
                    "Keep the prop readonly and communicate the requested change through an explicit callback contract.",
                    &["Identify the state owner and intended update.", "Choose or provide the callback prop and update its callers deliberately."]),
                alternative("use-local-state", "Use component-owned state",
                    "Ordinary component let bindings own local reactive state; changing a public input into local state changes its contract.",
                    &["Confirm the value should belong to this component.", "Review defaults and parent bindings before changing ownership."]),
            ]),
        ("MATE_RENDER_ARITY", RepairContext::RenderArity { name, parameters, actual_count, declaration }) => (
            "snippet-arity-mismatch", format!("Align the call to snippet '{name}' with its declared {} parameter(s).", parameters.len()),
            RepairFacts::RenderArity { name, expected_count: parameters.len(), actual_count, parameters,
                declaration_range: SourceMap::new(source).range(declaration) },
            vec![
                alternative("align-render-arguments", "Align the render arguments",
                    "Match the known declaration's parameter count. Missing values require intent; extra argument expressions may have effects.",
                    &["Choose the intended value for each declared parameter.", "Review extra expressions and their effects before removing or moving them."]),
                alternative("review-snippet-contract", "Review the snippet contract",
                    "If the declaration is wrong, changing its parameters requires reviewing the body and affected calls.",
                    &["Confirm the intended signature.", "Review every affected caller and parameter use, then check again."]),
            ]),
        ("MATE_SHADOW_MODE", RepairContext::ShadowMode { actual }) => (
            "invalid-shadow-mode", format!("Choose an allowed shadow mode instead of '{actual}'."),
            RepairFacts::ShadowMode { actual, allowed: vec!["none", "open", "closed"] },
            vec![
                alternative("choose-shadow-none", "Use none (light DOM)", "Render into the host element.",
                    &["Confirm that host/light-DOM rendering is intended."]),
                alternative("choose-shadow-open", "Use an open shadow root", "Render into an open shadow root.",
                    &["Confirm the intended encapsulation and external shadow-root access."]),
                alternative("choose-shadow-closed", "Use a closed shadow root", "Render into a closed shadow root, accessed through public component behavior.",
                    &["Confirm that external code should not access the shadow root directly."]),
            ]),
        _ => return None,
    };
    Some(RepairPlan { id, diagnostic_code: diagnostic.code, range, summary, requires_decision: true, facts, alternatives })
}

impl RepairPlanResult {
    fn from_check(checked: CheckResult, hash: Option<String>, context: Option<RepairContext>, source: &str) -> Self {
        let plans: Vec<_> = if checked.ok { Vec::new() } else {
            context.and_then(|context| checked.diagnostics.first().and_then(|diagnostic| project(diagnostic, context, source))).into_iter().collect()
        };
        let status = if checked.ok { RepairStatus::NotNeeded }
            else if checked.exit_code() == 2 { RepairStatus::Unavailable }
            else if plans.is_empty() { RepairStatus::Unsupported } else { RepairStatus::RequiresDecision };
        Self { schema_version: 1, source: RepairSource { file: checked.source.file, hash }, ok: checked.ok,
            status, diagnostics: checked.diagnostics, plans }
    }

    pub fn read_error(file: &str, message: impl Into<String>) -> Self {
        Self::from_check(CheckResult::read_error(file, message), None, None, "")
    }

    pub fn exit_code(&self) -> u8 { diagnostic_exit_code(self.ok, &self.diagnostics) }
}

pub fn repair_plan_mate(source: &str, file: Option<&str>) -> RepairPlanResult {
    let checked = checked_source(source, file);
    RepairPlanResult::from_check(checked.result, Some(source_hash(source)), checked.repair, source)
}

#[cfg(any(target_arch = "wasm32", test))]
pub(crate) fn repair_request_json(request: &str) -> RepairPlanResult {
    #[derive(serde::Deserialize)]
    struct Request { source: String, file: Option<String> }
    match serde_json::from_str::<Request>(request) {
        Ok(request) => repair_plan_mate(&request.source, request.file.as_deref()),
        Err(_) => RepairPlanResult::from_check(CheckResult::failure(None, super::diagnostics::DiagnosticCode::InputRequest,
            "invalid repair plan request: expected a source string and optional file string", None), None, None, ""),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use super::super::diagnostics::DiagnosticCode;

    #[test]
    fn plans_use_typed_context_instead_of_interpreting_human_messages() {
        let checked = CheckResult::failure(None, DiagnosticCode::PropReadonly, "unrelated localized wording",
            Some(SourceMap::new("value").range(0..5)));
        let report = RepairPlanResult::from_check(checked, Some(source_hash("value")),
            Some(RepairContext::ReadonlyProp { name: "value".into() }), "value");
        assert_eq!(report.plans[0].id, "readonly-prop-write");
        assert_eq!(report.diagnostics[0].message, "unrelated localized wording");
        assert_eq!(serde_json::to_value(&report.plans[0].facts).unwrap()["name"], "value");
    }

    #[test]
    fn transport_preserves_nul_and_reports_invalid_requests_without_fabricated_identity() {
        for source in ["<p />", "<p>👋\0</p>", ""] {
            let request = serde_json::json!({ "source": source, "file": "café.mate" }).to_string();
            assert_eq!(serde_json::to_value(repair_request_json(&request)).unwrap(),
                serde_json::to_value(repair_plan_mate(source, Some("café.mate"))).unwrap());
        }
        for request in ["not json", "{}", r#"{"source":null}"#, r#"{"source":"<p />","file":true}"#] {
            let report = repair_request_json(request);
            assert_eq!(report.exit_code(), 2);
            assert!(matches!(report.status, RepairStatus::Unavailable));
            assert!(report.source.hash.is_none());
            assert!(report.plans.is_empty());
        }
    }
}
