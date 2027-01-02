use mate::{check_mate, check_project};
use serde_json::{json, Value};
use std::{fs, path::PathBuf};

struct TestDirectory(PathBuf);
impl TestDirectory {
    fn new() -> Self {
        use std::sync::atomic::{AtomicUsize, Ordering};
        use std::time::{SystemTime, UNIX_EPOCH};
        static NEXT: AtomicUsize = AtomicUsize::new(0);
        let nonce = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("mate-project-{}-{nonce}-{}", std::process::id(), NEXT.fetch_add(1, Ordering::Relaxed)));
        fs::create_dir(&path).unwrap();
        Self(path)
    }
    fn root(&self) -> &str { self.0.to_str().unwrap() }
    fn write(&self, relative: &str, source: impl AsRef<[u8]>) {
        let path = self.0.join(relative);
        fs::create_dir_all(path.parent().unwrap()).unwrap();
        fs::write(path, source).unwrap();
    }
    fn report(&self, excluded: &[&str]) -> (u8, Value) {
        let result = check_project(self.root(), &excluded.iter().map(|value| value.to_string()).collect::<Vec<_>>());
        (result.exit_code(), serde_json::to_value(result).unwrap())
    }
}
impl Drop for TestDirectory {
    fn drop(&mut self) { let _ = fs::remove_dir_all(&self.0); }
}

#[test]
fn project_results_are_sorted_and_equal_independent_source_checks_without_writes() {
    let directory = TestDirectory::new();
    let sources = [
        ("z/valid.mate", "import Card from './unresolved.mate'\nconst explode = (() => { throw new Error('never execute') })()\n<Card />"),
        ("a/readonly.mate", "let { value } = props()\r\n<button data-label=\"👋\" onclick={value++}>{value}</button>"),
        (".hidden/empty.mate", ""),
        ("café/имя.mate", "<p>Hello</p>"),
    ];
    for (file, source) in sources { directory.write(file, source); }
    directory.write("a/readonly.js", "last valid output");
    directory.write("mate.config.mjs", "throw new Error('must not load config')");
    directory.write("ignored.txt", "invalid");
    let (exit, report) = directory.report(&[]);
    assert_eq!(exit, 1);
    assert_eq!(report["schemaVersion"], 1);
    assert_eq!(report["kind"], "project");
    assert_eq!(report["source"], json!({"directory": directory.root()}));
    assert_eq!(report["ok"], false);
    assert_eq!(report["diagnostics"], json!([]));
    let files = report["files"].as_array().unwrap();
    assert_eq!(files.iter().map(|file| file["source"]["file"].as_str().unwrap()).collect::<Vec<_>>(),
        [".hidden/empty.mate", "a/readonly.mate", "café/имя.mate", "z/valid.mate"]);
    for (file, source) in sources {
        let expected = serde_json::to_value(check_mate(source, Some(file))).unwrap();
        assert_eq!(files.iter().find(|item| item["source"]["file"] == file).unwrap(), &expected);
        assert_eq!(fs::read_to_string(directory.0.join(file)).unwrap(), source);
    }
    assert_eq!(files[1]["diagnostics"][0]["range"], json!({
        "start": {"line": 1, "character": 33}, "end": {"line": 1, "character": 38}
    }));
    assert_eq!(fs::read_to_string(directory.0.join("a/readonly.js")).unwrap(), "last valid output");
    assert!(!directory.0.join("z/valid.js").exists());
    for _ in 0..5 { assert_eq!(directory.report(&[]), (exit, report.clone())); }
}

#[test]
fn defaults_and_normalized_exclusions_apply_at_component_boundaries() {
    let directory = TestDirectory::new();
    for name in [".git", "node_modules", "dist", "build", ".mate"] {
        directory.write(&format!("{name}/bad.mate"), "invalid");
        directory.write(&format!("src/{name}/bad.mate"), "invalid");
    }
    for file in ["test/bad.mate", "test/deep/bad.mate", "src/generated.mate"] { directory.write(file, "invalid"); }
    for file in ["testing/kept.mate", "src/valid.mate", ".hidden.mate", "dist.mate"] { directory.write(file, "<p />"); }
    directory.write("ignored.MATE", "invalid");
    let (exit, report) = directory.report(&["./test/", "src//./generated.mate", "test"]);
    assert_eq!(exit, 0);
    assert_eq!(report["ok"], true);
    assert_eq!(report["files"].as_array().unwrap().iter().map(|file| file["source"]["file"].as_str().unwrap()).collect::<Vec<_>>(),
        [".hidden.mate", "dist.mate", "src/valid.mate", "testing/kept.mate"]);
}

#[test]
fn read_failures_take_precedence_over_source_failures_and_do_not_stop_other_files() {
    let directory = TestDirectory::new();
    directory.write("a-bytes.mate", [0xff, 0xfe]);
    directory.write("b-invalid.mate", "<main>{@render missing()}</main>");
    directory.write("z-valid.mate", "<p />");
    let (exit, report) = directory.report(&[]);
    assert_eq!(exit, 2);
    assert_eq!(report["files"].as_array().unwrap().len(), 3);
    assert_eq!(report["files"][0]["diagnostics"][0]["code"], "MATE_IO_READ");
    assert!(report["files"][0]["diagnostics"][0]["range"].is_null());
    assert_eq!(report["files"][1]["diagnostics"][0]["code"], "MATE_RENDER_UNKNOWN");
    assert_eq!(report["files"][2]["ok"], true);
    assert_eq!(fs::read(directory.0.join("a-bytes.mate")).unwrap(), [0xff, 0xfe]);
}

#[test]
fn empty_or_fully_excluded_projects_are_not_successful() {
    let directory = TestDirectory::new();
    directory.write("README.md", "not source");
    let (exit, report) = directory.report(&[]);
    assert_eq!(exit, 2);
    assert_eq!(report["ok"], false);
    assert_eq!(report["files"], json!([]));
    assert_eq!(report["diagnostics"][0]["code"], "MATE_PROJECT_EMPTY");
    assert_eq!(report["diagnostics"][0]["path"], ".");
    assert!(report["diagnostics"][0]["range"].is_null());
    directory.write("src/app.mate", "<p />");
    assert_eq!(directory.report(&["src"]).0, 2);
    assert_eq!(directory.report(&[]).0, 0);
}

#[test]
fn exclusions_are_validated_before_discovery() {
    let directory = TestDirectory::new();
    directory.write("valid.mate", "<p />");
    for excluded in ["", ".", "./", "..", "src/../outside", "/absolute", "C:/source", "src\\nested", "src/*.mate", "src/?", "[source]", "bad\0path"] {
        let (exit, report) = directory.report(&[excluded]);
        assert_eq!(exit, 2, "{excluded:?}");
        assert_eq!(report["files"], json!([]));
        assert_eq!(report["diagnostics"].as_array().unwrap().len(), 1);
        assert_eq!(report["diagnostics"][0]["code"], "MATE_PROJECT_EXCLUDE");
    }
}

#[test]
fn native_project_api_reports_invalid_roots_and_explicit_roots_are_not_excluded() {
    let directory = TestDirectory::new();
    directory.write("file.mate", "<p />");
    for root in [directory.0.join("missing"), directory.0.join("file.mate")] {
        let result = check_project(root.to_str().unwrap(), &[]);
        assert_eq!(result.exit_code(), 2);
        let report = serde_json::to_value(result).unwrap();
        assert_eq!(report["diagnostics"].as_array().unwrap().len(), 1);
        assert_eq!(report["diagnostics"][0]["code"], "MATE_PROJECT_ROOT");
    }
    directory.write("dist/app.mate", "<p />");
    assert!(check_project(directory.0.join("dist").to_str().unwrap(), &[]).ok);
}

#[cfg(unix)]
#[test]
fn nested_symlinks_are_skipped_without_cycles_but_an_explicit_directory_link_is_valid() {
    use std::os::unix::fs::symlink;
    let directory = TestDirectory::new();
    directory.write("root/app.mate", "<p />");
    directory.write("outside/bad.mate", "invalid");
    let root = directory.0.join("root");
    symlink(&root, root.join("cycle")).unwrap();
    symlink(directory.0.join("outside"), root.join("outside")).unwrap();
    symlink(directory.0.join("outside/bad.mate"), root.join("linked.mate")).unwrap();
    symlink(directory.0.join("missing"), root.join("broken.mate")).unwrap();
    symlink(&root, directory.0.join("alias")).unwrap();
    for path in [root, directory.0.join("alias")] {
        let result = check_project(path.to_str().unwrap(), &[]);
        assert_eq!(result.exit_code(), 0);
        assert_eq!(result.files.len(), 1);
    }
}

// APFS rejects these names at creation; Linux CI exercises the actual filesystem boundary.
#[cfg(target_os = "linux")]
#[test]
fn non_utf8_paths_report_an_operational_error_without_lossy_filename_collisions() {
    use std::{ffi::OsString, os::unix::ffi::OsStringExt};
    let directory = TestDirectory::new();
    fs::write(directory.0.join(OsString::from_vec(b"bad-\xff.mate".to_vec())), "<p />").unwrap();
    directory.write("bad-\u{fffd}.mate", "<p />");
    let (exit, report) = directory.report(&[]);
    assert_eq!(exit, 2);
    assert_eq!(report["files"].as_array().unwrap().len(), 1);
    assert_eq!(report["files"][0]["source"]["file"], "bad-\u{fffd}.mate");
    assert_eq!(report["diagnostics"][0]["code"], "MATE_PROJECT_PATH");
}

#[cfg(unix)]
#[test]
fn unreadable_directories_report_discovery_failure_and_keep_other_file_results() {
    use std::os::unix::fs::PermissionsExt;
    let directory = TestDirectory::new();
    directory.write("locked/bad.mate", "invalid");
    directory.write("good.mate", "<p />");
    let locked = directory.0.join("locked");
    fs::set_permissions(&locked, fs::Permissions::from_mode(0o000)).unwrap();
    let cannot_read = fs::read_dir(&locked).is_err();
    let (exit, report) = directory.report(&[]);
    fs::set_permissions(&locked, fs::Permissions::from_mode(0o700)).unwrap();
    assert!(cannot_read, "run permission-boundary tests as an unprivileged user");
    assert_eq!(exit, 2);
    assert_eq!(report["files"].as_array().unwrap().len(), 1);
    assert_eq!(report["files"][0]["ok"], true);
    assert_eq!(report["diagnostics"][0]["code"], "MATE_PROJECT_READ");
    assert_eq!(report["diagnostics"][0]["path"], "locked");
}

#[test]
fn directory_cli_matches_the_library_and_preserves_json_human_and_output_contracts() {
    use std::process::Command;
    let directory = TestDirectory::new();
    directory.write("project with spaces/bad.mate", "let { value } = props()\n<button data-label=\"👋\" onclick={value++}>{value}</button>");
    directory.write("project with spaces/src/good.mate", "<p />");
    directory.write("project with spaces/bad.js", "keep output");
    let root = directory.0.join("project with spaces");
    let root = root.to_str().unwrap();
    let json_output = Command::new(env!("CARGO_BIN_EXE_matec")).args([root, "--check", "--json"]).output().unwrap();
    assert_eq!(json_output.status.code(), Some(1));
    assert!(json_output.stderr.is_empty());
    assert_eq!(serde_json::from_slice::<Value>(&json_output.stdout).unwrap(), serde_json::to_value(check_project(root, &[])).unwrap());
    let human = Command::new(env!("CARGO_BIN_EXE_matec")).args([root, "--check"]).output().unwrap();
    assert_eq!(human.status.code(), Some(1));
    assert!(human.stdout.is_empty());
    let error = String::from_utf8(human.stderr).unwrap();
    assert!(error.contains("bad.mate:2:34: error [MATE_PROP_READONLY]"), "{error}");
    assert!(error.contains("2 files"));
    let valid = Command::new(env!("CARGO_BIN_EXE_matec")).args([root, "--check", "--exclude", "bad.mate"]).output().unwrap();
    assert_eq!(valid.status.code(), Some(0), "{}", String::from_utf8_lossy(&valid.stderr));
    assert!(valid.stderr.is_empty());
    assert_eq!(String::from_utf8(valid.stdout).unwrap(), format!("{root}: OK (1 file checked)\n"));
    assert_eq!(fs::read_to_string(directory.0.join("project with spaces/bad.js")).unwrap(), "keep output");
    assert!(!directory.0.join("project with spaces/src/good.js").exists());
}

#[test]
fn directory_cli_continues_after_read_errors_and_reports_empty_or_invalid_selection() {
    use std::process::Command;
    let directory = TestDirectory::new();
    directory.write("a.mate", [0xff]);
    directory.write("b.mate", "<main>{@render missing()}</main>");
    directory.write("c.mate", "<p />");
    for exclusions in [vec![], vec!["--exclude", "a.mate", "--exclude", "b.mate", "--exclude", "c.mate"], vec!["--exclude", "../outside"]] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).args([directory.root(), "--check", "--json"]).args(&exclusions).output().unwrap();
        assert_eq!(result.status.code(), Some(2));
        assert!(result.stderr.is_empty());
        let report: Value = serde_json::from_slice(&result.stdout).unwrap();
        assert_eq!(report["kind"], "project");
        if exclusions.is_empty() {
            assert_eq!(report["files"].as_array().unwrap().len(), 3);
            assert_eq!(report["files"][2]["ok"], true);
        } else {
            assert!(report["files"].as_array().unwrap().is_empty());
            assert_eq!(report["diagnostics"][0]["code"], if exclusions.len() == 2 { "MATE_PROJECT_EXCLUDE" } else { "MATE_PROJECT_EMPTY" });
        }
    }
}

#[test]
fn project_options_reject_usage_errors_and_leave_single_file_reports_unchanged() {
    use std::process::Command;
    let directory = TestDirectory::new();
    directory.write("app.mate", "<p />");
    directory.write("kept.js", "keep output");
    let file = directory.0.join("app.mate");
    let file = file.to_str().unwrap();
    let output = directory.0.join("kept.js");
    for flags in [
        vec![directory.root(), "--exclude", "app.mate"],
        vec![directory.root(), "--check", "--output", output.to_str().unwrap()],
        vec![directory.root(), "--check", "--manifest"],
        vec![file, "--check", "--json", "--exclude", "app.mate"],
    ] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).args(flags).output().unwrap();
        assert_eq!(result.status.code(), Some(2));
        assert!(result.stdout.is_empty());
        assert!(!result.stderr.is_empty());
    }
    let result = Command::new(env!("CARGO_BIN_EXE_matec")).args([file, "--check", "--json"]).output().unwrap();
    assert_eq!(result.status.code(), Some(0));
    assert_eq!(serde_json::from_slice::<Value>(&result.stdout).unwrap(), serde_json::to_value(check_mate("<p />", Some(file))).unwrap());
    assert_eq!(fs::read_to_string(output).unwrap(), "keep output");
}
