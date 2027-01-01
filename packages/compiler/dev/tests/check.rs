use mate::{analyze_mate, check_mate, manifest_mate, try_compile_mate, Diagnostic};
use serde_json::{json, Value};

fn checked(source: &str) -> Value {
    serde_json::to_value(check_mate(source, Some("src/card.mate"))).unwrap()
}

#[test]
fn valid_checks_are_read_only_and_do_not_claim_unknown_contracts() {
    let source = "import Card from './does-not-exist.mate'\nconst explode = () => { throw new Error('must not execute') }\nlet { label = explode(), children } = props()\n<Card>{@render children?.()}</Card>";
    let report = check_mate(source, None);
    assert_eq!(report.exit_code(), 0);
    assert_eq!(serde_json::to_value(report).unwrap(), json!({
        "schemaVersion": 1, "source": {"file": null}, "ok": true, "diagnostics": []
    }));
    assert_eq!(serde_json::to_value(check_mate(source, Some(""))).unwrap()["source"]["file"], "");
}

#[test]
fn existing_validation_rules_have_stable_codes_and_unchanged_messages() {
    let cases = [
        ("{#snippet broken()}", "MATE_SYNTAX_INVALID"),
        ("const __mateValue = 1\n<p />", "MATE_BINDING_RESERVED"),
        ("let { a } = props()\nlet { b } = props()\n<p />", "MATE_PROPS_REPEATED"),
        ("const { a } = props()\n<p />", "MATE_PROPS_SHAPE"),
        ("props()\n<p />", "MATE_PROPS_PLACEMENT"),
        ("const value = props\n<p />", "MATE_PROPS_INTRINSIC"),
        ("let { a, ...rest } = props()\n<p />", "MATE_PROPS_PATTERN"),
        ("let { title } = props()\n<p />", "MATE_PROP_NAME"),
        ("let { a, a } = props()\n<p />", "MATE_PROP_DUPLICATE"),
        ("let {} = props()\n<p />", "MATE_PROPS_EMPTY"),
        ("const a = 1\nlet { a } = props()\n<p />", "MATE_PROP_CONFLICT"),
        ("let { a = b, b = 1 } = props()\n<p />", "MATE_PROP_DEFAULT_DEPENDENCY"),
        ("let { count } = props()\n<button onclick={count++}>Bad</button>", "MATE_PROP_READONLY"),
        ("import * as Card from './card.mate'\n<Card />", "MATE_IMPORT_SHAPE"),
        ("import card from './card.mate'\n<p />", "MATE_IMPORT_NAME"),
        ("import Card from './card.mate'\nimport Card from './other.mate'\n<Card />", "MATE_IMPORT_DUPLICATE"),
        ("{#snippet props()}<p />{/snippet}<main />", "MATE_SNIPPET_NAME"),
        ("{#snippet row(eval)}<p />{/snippet}<main />", "MATE_SNIPPET_PARAMETER"),
        ("{#snippet row(a, a)}<p />{/snippet}<main />", "MATE_SNIPPET_PARAMETER_DUPLICATE"),
        ("const row = 1\n{#snippet row()}<p />{/snippet}<main />", "MATE_SNIPPET_CONFLICT"),
        ("const change = () => { row = null }\n{#snippet row()}<p />{/snippet}<main />", "MATE_SNIPPET_READONLY"),
        ("{#snippet row(value)}<button onclick={value++}>Bad</button>{/snippet}<main />", "MATE_SNIPPET_PARAMETER_READONLY"),
        ("let items = []\n<main>{#for __mateItem of items}<p />{/for}</main>", "MATE_LOOP_BINDING"),
        ("const object = {}\n<main>{@render object.row()}</main>", "MATE_RENDER_TARGET"),
        ("<main>{@render missing()}</main>", "MATE_RENDER_UNKNOWN"),
        ("const value = 1\n<main>{@render value()}</main>", "MATE_RENDER_NOT_SNIPPET"),
        ("{#snippet row(value)}<p>{value}</p>{/snippet}<main>{@render row()}</main>", "MATE_RENDER_ARITY"),
        ("{#snippet row()}<p />{/snippet}<main>{row()}</main>", "MATE_SNIPPET_CALL"),
        ("import Card from './card.mate'\n<Card __mateInput={1} />", "MATE_INPUT_RESERVED"),
        ("import Card from './card.mate'\nlet { children } = props()\n<Card children={children}><p /></Card>", "MATE_CHILDREN_CONFLICT"),
        ("<!-- mate:shadow=other -->\n<p />", "MATE_SHADOW_MODE"),
    ];
    for (source, code) in cases {
        let report = check_mate(source, Some("src/card.mate"));
        assert_eq!(report.exit_code(), 1, "{code}: {source}");
        let value = serde_json::to_value(report).unwrap();
        assert_eq!(value["ok"], false, "{code}");
        assert_eq!(value["diagnostics"].as_array().unwrap().len(), 1, "{code}");
        assert_eq!(value["diagnostics"][0]["code"], code, "{source}");
        assert_eq!(value["diagnostics"][0]["severity"], "error");
        let error = try_compile_mate(source, "card").unwrap_err();
        assert_eq!(value["diagnostics"][0]["message"], error.message, "{code}");
        assert_eq!(manifest_mate(source, "card", None).unwrap_err().to_string(), error.to_string());
        assert_eq!(analyze_mate(source).diagnostics[0].message, error.message);
    }
}

#[test]
fn full_utf16_ranges_do_not_change_legacy_coordinates_or_analysis_shape() {
    let source = "let { value } = props()\n<button data-label=\"👋\" onclick={value++}>{value}</button>";
    assert_eq!(checked(source)["diagnostics"][0]["range"], json!({
        "start": {"line": 1, "character": 33}, "end": {"line": 1, "character": 38}
    }));
    let legacy = try_compile_mate(source, "card").unwrap_err();
    assert_eq!((legacy.line, legacy.column), (2, 36));
    let analysis = serde_json::to_value(analyze_mate(source)).unwrap();
    assert_eq!(analysis["diagnostics"][0]["range"]["end"]["character"], 34);
    assert!(analysis["diagnostics"][0].get("code").is_none());
    // Existing Rust consumers can still construct and display the public error.
    assert_eq!(Diagnostic { message: "kept".into(), line: 2, column: 3 }.to_string(), "Mate 2:3: kept");
}

#[test]
fn checks_are_deterministic_and_keep_first_failure_order() {
    let source = "const { __mateB, __mateA } = value\n<p />";
    let expected = checked(source);
    for _ in 0..30 { assert_eq!(checked(source), expected); }
    let invalid = "<!-- mate:shadow=other -->\nlet { count } = props()\n<button onclick={count++}>Bad</button>";
    assert_eq!(checked(invalid)["diagnostics"][0]["code"], "MATE_PROP_READONLY");
}

#[test]
fn empty_and_nul_source_and_invalid_file_metadata_have_precise_reports() {
    let empty = checked("");
    assert_eq!(empty["ok"], false);
    assert_eq!(empty["diagnostics"][0]["range"], json!({
        "start": {"line": 0, "character": 0}, "end": {"line": 0, "character": 0}
    }));
    let nul = checked("const greeting = '👋'\n<p>\0</p>");
    assert_eq!(nul["diagnostics"][0]["code"], "MATE_SOURCE_NUL");
    assert_eq!(nul["diagnostics"][0]["range"], json!({
        "start": {"line": 1, "character": 3}, "end": {"line": 1, "character": 4}
    }));
    let bad_file = check_mate("<p />", Some("bad\0file"));
    assert_eq!(bad_file.exit_code(), 2);
    let value = serde_json::to_value(bad_file).unwrap();
    assert_eq!(value["diagnostics"][0]["code"], "MATE_INPUT_FILE");
    assert!(value["diagnostics"][0]["range"].is_null());
}

struct TestDirectory(std::path::PathBuf);
impl TestDirectory {
    fn new() -> Self {
        use std::time::{SystemTime, UNIX_EPOCH};
        use std::sync::atomic::{AtomicUsize, Ordering};
        static NEXT: AtomicUsize = AtomicUsize::new(0);
        let nonce = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("mate-check-{}-{nonce}-{}", std::process::id(), NEXT.fetch_add(1, Ordering::Relaxed)));
        std::fs::create_dir(&path).unwrap();
        Self(path)
    }
}
impl Drop for TestDirectory {
    fn drop(&mut self) { let _ = std::fs::remove_dir_all(&self.0); }
}

#[test]
fn native_check_reports_json_and_human_results_without_writing_files() {
    use std::{fs, process::Command};
    let directory = TestDirectory::new();
    let input = directory.0.join("card with spaces.mate");
    let generated = input.with_extension("js");
    fs::write(&generated, "last valid output").unwrap();
    for (source, code) in [
        ("let count = 0\n<p>{count}</p>", 0),
        ("let { count } = props()\n<button onclick={count++}>Bad</button>", 1),
        ("<p>\0</p>", 1),
    ] {
        fs::write(&input, source).unwrap();
        let json = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).args(["--check", "--json"]).output().unwrap();
        assert_eq!(json.status.code(), Some(code), "{}", String::from_utf8_lossy(&json.stderr));
        assert!(json.stderr.is_empty());
        assert_eq!(serde_json::from_slice::<Value>(&json.stdout).unwrap(),
            serde_json::to_value(check_mate(source, input.to_str())).unwrap());
        let human = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).arg("--check").output().unwrap();
        assert_eq!(human.status.code(), Some(code));
        if code == 0 {
            assert_eq!(String::from_utf8(human.stdout).unwrap(), format!("{}: OK\n", input.display()));
            assert!(human.stderr.is_empty());
        } else {
            assert!(human.stdout.is_empty());
            assert!(String::from_utf8_lossy(&human.stderr).contains("error [MATE_"));
        }
        assert_eq!(fs::read_to_string(&generated).unwrap(), "last valid output");
        assert_eq!(fs::read_to_string(&input).unwrap(), source);
    }
    fs::remove_file(&generated).unwrap();
    fs::write(&input, "<p />").unwrap();
    assert!(Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).arg("--check").output().unwrap().status.success());
    assert!(!generated.exists());
}

#[test]
fn native_read_failures_have_json_and_exit_two() {
    use std::{fs, process::Command};
    let directory = TestDirectory::new();
    let invalid_utf8 = directory.0.join("bytes.mate");
    fs::write(&invalid_utf8, [0xff, 0xfe]).unwrap();
    // Existing directories now use the project report; project_check.rs covers them.
    for input in [directory.0.join("missing.mate"), invalid_utf8] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).args(["--check", "--json"]).output().unwrap();
        assert_eq!(result.status.code(), Some(2));
        assert!(result.stderr.is_empty());
        let value: Value = serde_json::from_slice(&result.stdout).unwrap();
        assert_eq!(value["ok"], false);
        assert_eq!(value["source"]["file"], input.to_str().unwrap());
        assert_eq!(value["diagnostics"][0]["code"], "MATE_IO_READ");
        assert!(value["diagnostics"][0]["range"].is_null());
        let human = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).arg("--check").output().unwrap();
        assert_eq!(human.status.code(), Some(2));
        assert!(human.stdout.is_empty());
        assert!(String::from_utf8_lossy(&human.stderr).contains("MATE_IO_READ"));
    }
}

#[test]
fn cli_rejects_conflicts_and_json_without_check_before_touching_outputs() {
    use std::{fs, process::Command};
    let directory = TestDirectory::new();
    let input = directory.0.join("card.mate");
    let output = directory.0.join("kept.js");
    fs::write(&input, "<p />").unwrap();
    fs::write(&output, "kept").unwrap();
    let output_arg = output.to_str().unwrap();
    for flags in [vec!["--json"], vec!["--check", "--manifest"], vec!["--check", "--output", output_arg],
        vec!["--check", "--json", "-o", output_arg], vec!["--check", "another.mate"]] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).args(flags).output().unwrap();
        assert_eq!(result.status.code(), Some(2));
        assert!(result.stdout.is_empty());
        assert!(!result.stderr.is_empty());
        assert_eq!(fs::read_to_string(&output).unwrap(), "kept");
        assert!(!input.with_extension("js").exists());
    }
}
