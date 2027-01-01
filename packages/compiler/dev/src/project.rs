//! Native filesystem boundary for independent, read-only source checking.
use crate::{check_mate, CheckResult};
use crate::strategies::lit_strategy::{check::CheckDiagnostic, diagnostics::DiagnosticCode};
use serde::Serialize;
use std::{collections::BTreeSet, ffi::OsStr, fs, path::PathBuf};

const EXCLUDED_DIRECTORIES: &[&str] = &[".git", "node_modules", "dist", "build", ".mate"];

#[derive(Debug, Serialize)]
pub struct ProjectSource { pub directory: String }

#[derive(Debug, Serialize)]
pub struct ProjectDiagnostic {
    pub path: String,
    #[serde(flatten)]
    pub diagnostic: CheckDiagnostic,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectCheckResult {
    pub schema_version: u8,
    pub kind: &'static str,
    pub source: ProjectSource,
    pub ok: bool,
    pub files: Vec<CheckResult>,
    pub diagnostics: Vec<ProjectDiagnostic>,
}

impl ProjectCheckResult {
    fn new(directory: &str) -> Self {
        Self { schema_version: 1, kind: "project", source: ProjectSource { directory: directory.into() },
            ok: false, files: vec![], diagnostics: vec![] }
    }

    fn issue(&mut self, path: &str, code: DiagnosticCode, message: impl Into<String>) {
        self.diagnostics.push(ProjectDiagnostic { path: path.into(), diagnostic: CheckDiagnostic {
            code: code.as_str(), severity: "error", message: message.into(), range: None,
        } });
    }

    pub fn exit_code(&self) -> u8 {
        if !self.diagnostics.is_empty() || self.files.iter().any(|file| file.exit_code() == 2) { 2 }
        else if self.files.iter().any(|file| !file.ok) { 1 }
        else { 0 }
    }

    fn finish(mut self) -> Self {
        if self.files.is_empty() && self.diagnostics.is_empty() {
            self.issue(".", DiagnosticCode::ProjectEmpty, "no .mate files found after exclusions");
        }
        self.files.sort_by(|a, b| a.source.file.cmp(&b.source.file));
        self.diagnostics.sort_by(|a, b| (&a.path, a.diagnostic.code, &a.diagnostic.message)
            .cmp(&(&b.path, b.diagnostic.code, &b.diagnostic.message)));
        self.ok = self.exit_code() == 0;
        self
    }
}

// Pure selection helpers: callers use portable paths, not platform-specific globs.
fn normalize_exclusions(values: &[String]) -> Result<Vec<String>, String> {
    let mut result = BTreeSet::new();
    for value in values {
        if value.starts_with('/') || value.contains(['\0', '\\', ':', '*', '?', '[', ']', '{', '}']) {
            return Err(format!("invalid exclusion {value:?}: use a root-relative path with / separators, without glob patterns"));
        }
        let parts: Vec<_> = value.split('/').filter(|part| !part.is_empty() && *part != ".").collect();
        if parts.is_empty() || parts.contains(&"..") {
            return Err(format!("invalid exclusion {value:?}: the root and parent traversal cannot be excluded"));
        }
        result.insert(parts.join("/"));
    }
    Ok(result.into_iter().collect())
}

fn is_excluded(path: &str, directory: bool, exclusions: &[String]) -> bool {
    (directory && EXCLUDED_DIRECTORIES.contains(&path.rsplit('/').next().unwrap_or(path)))
        || exclusions.iter().any(|excluded| path == excluded
            || path.strip_prefix(excluded.as_str()).is_some_and(|suffix| suffix.starts_with('/')))
}

fn relative_entry_path(parent: &str, name: &OsStr) -> Option<String> {
    name.to_str().map(|name| if parent == "." { name.into() } else { format!("{parent}/{name}") })
}

/// Check selected regular `.mate` files under a root, without evaluating config or imports.
/// Discovered symlinks/special files are skipped. Selection/discovery errors exit 2.
pub fn check_project(directory: &str, exclusions: &[String]) -> ProjectCheckResult {
    let mut result = ProjectCheckResult::new(directory);
    let exclusions = match normalize_exclusions(exclusions) {
        Ok(paths) => paths,
        Err(error) => {
            result.issue(".", DiagnosticCode::ProjectExclude, error);
            return result.finish();
        }
    };
    match fs::metadata(directory) {
        Ok(metadata) if metadata.is_dir() => {},
        Ok(_) => {
            result.issue(".", DiagnosticCode::ProjectRoot, "project root is not a directory");
            return result.finish();
        }
        Err(error) => {
            result.issue(".", DiagnosticCode::ProjectRoot, format!("could not access project directory: {error}"));
            return result.finish();
        }
    }

    // An explicit worklist avoids recursion depth limits. Final path sorting keeps
    // output independent of filesystem enumeration order; I/O failures remain visible.
    let mut pending = vec![(PathBuf::from(directory), String::from("."))];
    let mut files = vec![];
    while let Some((path, relative)) = pending.pop() {
        let entries = match fs::read_dir(&path) {
            Ok(entries) => entries,
            Err(error) => {
                result.issue(&relative, DiagnosticCode::ProjectRead, format!("could not read directory: {error}"));
                continue;
            }
        };
        for entry in entries {
            let entry = match entry {
                Ok(entry) => entry,
                Err(error) => {
                    result.issue(&relative, DiagnosticCode::ProjectRead, format!("could not enumerate directory entry: {error}"));
                    continue;
                }
            };
            let name = entry.file_name();
            let relative_entry = relative_entry_path(&relative, &name);
            let kind = match entry.file_type() {
                Ok(kind) => kind,
                Err(error) => {
                    result.issue(relative_entry.as_deref().unwrap_or(&relative), DiagnosticCode::ProjectRead,
                        format!("could not read entry metadata: {error}"));
                    continue;
                }
            };
            if kind.is_symlink() || (!kind.is_dir() && !(kind.is_file() && entry.path().extension() == Some(OsStr::new("mate")))) {
                continue;
            }
            let relative_entry = match relative_entry {
                Some(path) => path,
                None => {
                    result.issue(&relative, DiagnosticCode::ProjectPath, format!("entry name is not UTF-8: {name:?}"));
                    continue;
                }
            };
            if is_excluded(&relative_entry, kind.is_dir(), &exclusions) { continue; }
            if kind.is_dir() { pending.push((entry.path(), relative_entry)); }
            else { files.push((relative_entry, entry.path())); }
        }
    }
    files.sort_by(|a, b| a.0.cmp(&b.0));
    for (relative, path) in files {
        result.files.push(match fs::read_to_string(path) {
            Ok(source) => check_mate(&source, Some(&relative)),
            Err(error) => CheckResult::read_error(&relative, format!("could not read source: {error}")),
        });
    }
    result.finish()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exclusions_normalize_sort_deduplicate_and_keep_unicode_and_spaces() {
        let values = ["z/", "./café//./a b.mate", "z", "a"].map(String::from);
        assert_eq!(normalize_exclusions(&values).unwrap(), ["a", "café/a b.mate", "z"]);
    }

    #[test]
    fn selection_respects_directory_defaults_and_path_component_boundaries() {
        let excluded = vec!["src/generated".into()];
        assert!(is_excluded("src/generated/file.mate", false, &excluded));
        assert!(!is_excluded("src/generated-other/file.mate", false, &excluded));
        assert!(is_excluded("nested/node_modules", true, &[]));
        assert!(!is_excluded("nested/node_modules.mate", false, &[]));
        assert!(!is_excluded("node_modules", false, &[]));
    }

    #[cfg(unix)]
    #[test]
    fn relative_paths_preserve_unicode_and_reject_lossy_encoding() {
        use std::{ffi::OsString, os::unix::ffi::OsStringExt};
        assert_eq!(relative_entry_path("café", OsStr::new("имя.mate")).as_deref(), Some("café/имя.mate"));
        assert_eq!(relative_entry_path(".", &OsString::from_vec(b"bad-\xff.mate".to_vec())), None);
    }
}
