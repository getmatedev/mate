use mate::{check_mate, graph_mate, repair_plan_mate, RepairPlanResult};
use serde_json::{json, Value};

fn report(source: &str) -> Value {
    let result = repair_plan_mate(source, Some("src/café.mate"));
    let checked = check_mate(source, Some("src/café.mate"));
    assert_eq!(result.exit_code(), checked.exit_code());
    let value = serde_json::to_value(result).unwrap();
    assert_eq!(value["ok"], checked.ok);
    assert_eq!(value["diagnostics"], serde_json::to_value(checked.diagnostics).unwrap());
    assert_eq!(value["source"]["hash"], serde_json::to_value(graph_mate(source, None)).unwrap()["source"]["hash"]);
    value
}

#[test]
fn valid_source_has_no_plan_and_inspection_does_not_execute_imports_or_defaults() {
    for source in ["<p />", "import Card from './missing.mate'\nconst never = (() => { throw new Error('must not execute') })()\n<Card />"] {
        let result = report(source);
        assert_eq!(result["schemaVersion"], 1);
        assert_eq!(result["status"], "notNeeded");
        assert_eq!(result["plans"], json!([]));
        assert_eq!(result["diagnostics"], json!([]));
    }
}

#[test]
fn readonly_prop_plans_preserve_unicode_ranges_and_require_an_ownership_decision() {
    let source = "let { value } = props()\r\n<button data-label=\"👋\" onclick={value++}>{value}</button>";
    let result = report(source);
    assert_eq!(result["status"], "requiresDecision");
    assert_eq!(result["plans"].as_array().unwrap().len(), 1);
    let plan = &result["plans"][0];
    assert_eq!(plan["id"], "readonly-prop-write");
    assert_eq!(plan["diagnosticCode"], "MATE_PROP_READONLY");
    assert_eq!(plan["facts"], json!({ "kind": "readonlyProp", "name": "value" }));
    assert_eq!(plan["range"], json!({ "start": { "line": 1, "character": 33 }, "end": { "line": 1, "character": 38 } }));
    assert_eq!(plan["requiresDecision"], true);
    assert_eq!(plan["alternatives"].as_array().unwrap().iter().map(|choice| choice["id"].as_str().unwrap()).collect::<Vec<_>>(),
        ["request-owner-update", "use-local-state"]);
    assert!(plan.get("edits").is_none());
    assert!(graph_mate(source, None).graph.is_none());
    let fixed = "let { value, onChange = () => {} } = props()\n<button onclick={() => onChange(value + 1)}>{value}</button>";
    assert_eq!(report(fixed)["status"], "notNeeded");
}

#[test]
fn readonly_facts_follow_scoped_bindings_and_do_not_promote_other_readonly_codes() {
    let member = report("let { data } = props()\n<button onclick={() => data.value++}>Change</button>");
    assert_eq!(member["plans"][0]["facts"]["name"], "data");
    let scoped = "let { value } = props()\nconst change = value => value++\n<p>{value}</p>";
    assert_eq!(report(scoped)["status"], "notNeeded");
    let snippet = report("{#snippet row(value)}<button onclick={value++}>{value}</button>{/snippet}<main>{@render row(1)}</main>");
    assert_eq!(snippet["diagnostics"][0]["code"], "MATE_SNIPPET_PARAMETER_READONLY");
    assert_eq!(snippet["status"], "unsupported");
    assert_eq!(snippet["plans"], json!([]));
}

#[test]
fn arity_plans_expose_validator_counts_names_and_declaration_ranges_without_guessing_values() {
    let declaration = "{#snippet row(left, right)}<p>{left} {right}</p>{/snippet}";
    for (arguments, actual) in [("", 0), ("1", 1), ("1, 2, 3", 3)] {
        let source = format!("const emoji = '👋'\r\n{declaration}\r\n<main>{{@render row({arguments})}}</main>");
        let result = report(&source);
        let plan = &result["plans"][0];
        assert_eq!(result["status"], "requiresDecision");
        assert_eq!(plan["id"], "snippet-arity-mismatch");
        assert_eq!(plan["facts"], json!({ "kind": "renderArity", "name": "row", "expectedCount": 2,
            "actualCount": actual, "parameters": ["left", "right"], "declarationRange": {
                "start": { "line": 1, "character": 0 }, "end": { "line": 1, "character": declaration.encode_utf16().count() }
            } }));
        assert_eq!(plan["range"], result["diagnostics"][0]["range"]);
        assert_eq!(plan["requiresDecision"], true);
    }
    assert_eq!(report(&format!("{declaration}<main>{{@render row(1, 2)}}</main>"))["status"], "notNeeded");
    assert_eq!(report(&format!("let values = [1, 2]\n{declaration}<main>{{@render row(...values)}}</main>"))["status"], "notNeeded");
    assert_eq!(report("let { children } = props()\n<main>{@render children?.(1)}</main>")["status"], "notNeeded");
}

#[test]
fn invalid_shadow_modes_offer_all_declared_modes_without_selecting_one() {
    let result = report("<!-- mate:shadow=INVALID -->\n<p />");
    let plan = &result["plans"][0];
    assert_eq!(result["status"], "requiresDecision");
    assert_eq!(plan["facts"], json!({ "kind": "shadowMode", "actual": "invalid", "allowed": ["none", "open", "closed"] }));
    assert_eq!(plan["alternatives"].as_array().unwrap().iter().map(|choice| choice["id"].as_str().unwrap()).collect::<Vec<_>>(),
        ["choose-shadow-none", "choose-shadow-open", "choose-shadow-closed"]);
    for mode in ["none", "open", "closed", " OPEN "] {
        assert_eq!(report(&format!("<!-- mate:shadow={mode} -->\n<p />"))["status"], "notNeeded");
    }
    assert_eq!(report("const text = '<!-- mate:shadow=invalid -->'\n<p>{text}</p>")["status"], "notNeeded");
}

#[test]
fn plans_keep_first_error_order_and_distinguish_unsupported_from_operational_failures() {
    let source = "<!-- mate:shadow=invalid -->\nlet { value } = props()\n<button onclick={value++}>{value}</button>";
    assert_eq!(report(source)["plans"][0]["diagnosticCode"], "MATE_PROP_READONLY");
    assert_eq!(report(&source.replace("value++", "() => {}"))["plans"][0]["diagnosticCode"], "MATE_SHADOW_MODE");
    for source in ["", "{#snippet broken()}", "<main>{@render missing()}</main>", "<p>\0</p>"] {
        let result = report(source);
        assert_eq!(result["status"], "unsupported");
        assert_eq!(result["plans"], json!([]));
        assert_eq!(result["ok"], false);
    }
    let invalid_file = serde_json::to_value(repair_plan_mate("<p />", Some("bad\0file"))).unwrap();
    assert_eq!(invalid_file["status"], "unavailable");
    assert_eq!(invalid_file["diagnostics"][0]["code"], "MATE_INPUT_FILE");
    assert!(invalid_file["source"]["hash"].is_string());
    let missing = RepairPlanResult::read_error("missing.mate", "could not read source");
    assert_eq!(missing.exit_code(), 2);
    let missing = serde_json::to_value(missing).unwrap();
    assert_eq!(missing["status"], "unavailable");
    assert!(missing["source"]["hash"].is_null());
    assert_eq!(missing["plans"], json!([]));
}

#[test]
fn plans_are_deterministic_and_source_identity_is_independent_of_filename_metadata() {
    let source = "let { value } = props()\n<button onclick={value++}>Change</button>";
    let initial = report(source);
    for _ in 0..10 { assert_eq!(report(source), initial); }
    for file in [None, Some(""), Some("different.mate")] {
        let changed = serde_json::to_value(repair_plan_mate(source, file)).unwrap();
        assert_eq!(changed["plans"], initial["plans"]);
        assert_eq!(changed["source"]["hash"], initial["source"]["hash"]);
        assert_eq!(changed["source"]["file"], json!(file));
    }
    assert_ne!(report(&format!("{source}\n"))["source"]["hash"], initial["source"]["hash"]);
}

struct TestDirectory(std::path::PathBuf);
impl TestDirectory {
    fn new() -> Self {
        use std::sync::atomic::{AtomicUsize, Ordering};
        static NEXT: AtomicUsize = AtomicUsize::new(0);
        let nonce = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("mate-repair-{}-{nonce}-{}", std::process::id(), NEXT.fetch_add(1, Ordering::Relaxed)));
        std::fs::create_dir(&path).unwrap();
        Self(path)
    }
}
impl Drop for TestDirectory { fn drop(&mut self) { let _ = std::fs::remove_dir_all(&self.0); } }

#[test]
fn cli_reports_plans_and_source_failures_as_json_without_writing_any_output() {
    use std::{fs, process::Command};
    let directory = TestDirectory::new();
    let input = directory.0.join("repair café.mate");
    let output = input.with_extension("js");
    fs::write(&output, "preserve output").unwrap();
    for source in ["<p />", "let { value } = props()\n<button onclick={value++}>Change</button>",
        "{#snippet row(value)}<p>{value}</p>{/snippet}<main>{@render row()}</main>",
        "<!-- mate:shadow=invalid -->\n<p />", "", "<p>\0</p>"] {
        fs::write(&input, source).unwrap();
        let expected = repair_plan_mate(source, input.to_str());
        for flags in [vec!["--repair-plan"], vec!["--repair-plan", "--json"]] {
            let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).args(flags).output().unwrap();
            assert_eq!(result.status.code(), Some(expected.exit_code() as i32));
            assert!(result.stderr.is_empty());
            assert_eq!(serde_json::from_slice::<Value>(&result.stdout).unwrap(), serde_json::to_value(&expected).unwrap());
        }
        assert_eq!(fs::read_to_string(&input).unwrap(), source);
        assert_eq!(fs::read_to_string(&output).unwrap(), "preserve output");
    }
}

#[test]
fn cli_read_errors_are_unavailable_with_no_fabricated_source_hash() {
    use std::{fs, process::Command};
    let directory = TestDirectory::new();
    let bytes = directory.0.join("bytes.mate");
    fs::write(&bytes, [0xff]).unwrap();
    for input in [directory.0.join("missing.mate"), directory.0.clone(), bytes] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).args(["--repair-plan", "--json"]).output().unwrap();
        assert_eq!(result.status.code(), Some(2));
        assert!(result.stderr.is_empty());
        let result: Value = serde_json::from_slice(&result.stdout).unwrap();
        assert_eq!(result["status"], "unavailable");
        assert_eq!(result["source"]["file"], input.to_str().unwrap());
        assert!(result["source"]["hash"].is_null());
        assert_eq!(result["diagnostics"][0]["code"], "MATE_IO_READ");
        assert!(result["diagnostics"][0]["range"].is_null());
        assert_eq!(result["plans"], json!([]));
    }
}

#[test]
fn cli_rejects_mixed_operations_before_reading_or_writing() {
    use std::{fs, process::Command};
    let directory = TestDirectory::new();
    let input = directory.0.join("app.mate");
    let output = directory.0.join("kept.json");
    fs::write(&input, "<p />").unwrap();
    fs::write(&output, "preserve output").unwrap();
    for flags in [vec!["--check"], vec!["--graph"], vec!["--manifest"], vec!["--skills"], vec!["--skill", "language"],
        vec!["--exclude", "src"], vec!["--output", output.to_str().unwrap()]] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).arg("--repair-plan").args(&flags).output().unwrap();
        assert_eq!(result.status.code(), Some(2), "{flags:?}");
        assert!(result.stdout.is_empty());
        assert!(!result.stderr.is_empty());
    }
    assert_eq!(fs::read_to_string(input).unwrap(), "<p />");
    assert_eq!(fs::read_to_string(output).unwrap(), "preserve output");
}
