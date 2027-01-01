use mate::{analyze_mate, manifest_mate, try_compile_mate};
use serde_json::{json, Value};

fn manifest(source: &str) -> Value {
    serde_json::to_value(manifest_mate(source, "Sample_Card", Some("src/card.mate")).unwrap()).unwrap()
}

#[test]
fn public_inputs_are_separate_from_private_state_and_local_snippets() {
    let source = "<!-- mate:shadow=closed -->\nconst config = { theme: 'light' }\nlet internal = 0\nlet { count = 7, heading = local, children } = props()\n{#snippet local()}<h2>Default</h2>{/snippet}\n<article>{@render heading?.()}{@render children?.()}<button onclick={internal++}>{count}</button></article>";
    let value = manifest(source);
    assert_eq!(value["schemaVersion"], 1);
    assert_eq!(value["source"], json!({"name":"Sample_Card", "file":"src/card.mate"}));
    assert_eq!(value["component"], json!({"tagName":"sample-card", "shadow":"closed", "shadowOrigin":"directive"}));
    let props = value["publicApi"]["props"].as_array().unwrap();
    assert_eq!(props.iter().map(|prop| prop["name"].as_str().unwrap()).collect::<Vec<_>>(), ["count", "heading", "children"]);
    assert!(props.iter().all(|prop| prop["readOnly"] == true && prop["required"].is_null()));
    assert_eq!(props[0]["default"]["expression"], "7");
    assert_eq!(props[0]["default"]["typeHint"], json!({"kind":"number", "confidence":"inferred"}));
    assert_eq!(props[0]["renderable"], json!({"value":null, "confidence":"unknown"}));
    assert_eq!(props[1]["default"]["typeHint"]["kind"], "snippet");
    assert_eq!(props[2]["renderable"], json!({"value":true, "confidence":"inferred"}));
    assert_eq!(value["state"][0]["kind"], "const");
    assert_eq!(value["state"][0]["reactive"], false);
    assert_eq!(value["state"][1]["name"], "internal");
    assert_eq!(value["state"][1]["reactive"], true);
    assert_eq!(value["snippets"][0]["visibility"], "local");
    assert_eq!(value["publicApi"]["attributes"], json!([]));
    assert!(value["publicApi"]["emittedEvents"].is_null());
    assert!(!value.to_string().contains("__mate"));
    assert!(try_compile_mate(source, "Sample_Card").unwrap().contains("customElements.define('sample-card'"));
}

#[test]
fn initializers_remain_source_expressions_with_conservative_hints() {
    let value = manifest("const explode = () => { throw new Error('must not execute') }\nconst undefined = 2\nlet { computed = explode(), text = 'Hi', negative = -2, list = [], absent = undefined } = props()\n<p>{text}</p>");
    let props = value["publicApi"]["props"].as_array().unwrap();
    assert_eq!(props[0]["default"]["expression"], "explode()");
    assert_eq!(props[0]["default"]["typeHint"], json!({"kind":"unknown", "confidence":"unknown"}));
    assert_eq!(props[1]["default"]["typeHint"]["kind"], "string");
    assert_eq!(props[2]["default"]["typeHint"]["kind"], "number");
    assert_eq!(props[3]["default"]["typeHint"]["kind"], "array");
    assert_eq!(props[4]["default"]["typeHint"]["kind"], "unknown");
    assert!(value["diagnostics"].as_array().unwrap().iter().any(|diagnostic| diagnostic["code"] == "manifest.dynamic-initializer"));
}

#[test]
fn dependencies_and_template_facts_do_not_claim_emitted_events() {
    let source = "import { Card as Panel } from './card.mate'\nimport { helper as convert } from './helpers.js'\nimport './setup.js'\nconst fake = '<Fake onclick={fake()}>'\nlet items = []\nlet { row } = props()\n{#snippet content(value)}<button onclick={() => convert(value)}>{value}</button>{/snippet}\n<Panel onChange={convert}>{#if items.length}{#for item of items}{@render row(item)}{/for}{/if}</Panel>";
    let value = manifest(source);
    assert_eq!(value["dependencies"]["components"][0]["source"], "./card.mate");
    assert_eq!(value["dependencies"]["components"][0]["bindings"], json!(["Panel"]));
    assert_eq!(value["dependencies"]["modules"][0]["bindings"], json!(["convert"]));
    assert_eq!(value["dependencies"]["modules"][1]["bindings"], json!([]));
    assert_eq!(value["template"]["rootTag"], "Panel");
    assert_eq!(value["template"]["eventHandlers"].as_array().unwrap().len(), 1);
    assert_eq!(value["template"]["eventHandlers"][0]["event"], "click");
    assert_eq!(value["template"]["branches"].as_array().unwrap().len(), 1);
    assert_eq!(value["template"]["loops"].as_array().unwrap().len(), 1);
    assert_eq!(value["template"]["renders"][0]["argumentCount"], 1);
    assert_eq!(value["template"]["components"][0]["implicitChildren"], true);
    assert!(value["template"]["references"].as_array().unwrap().iter().any(|reference| reference["name"] == "value" && reference["kind"] == "parameter"));
}

#[test]
fn renderable_evidence_respects_scopes_and_forwarded_values_stay_unknown() {
    let source = "import Card from './card.mate'\nlet { row, forwarded } = props()\n{#snippet wrapper(row)}{@render row()}{/snippet}<Card heading={forwarded} />";
    let value = manifest(source);
    assert!(value["publicApi"]["props"].as_array().unwrap().iter().all(|prop| prop["renderable"]["value"].is_null()));
}

#[test]
fn metadata_is_deterministic_and_ranges_are_utf16() {
    let source = "const greeting = '👋'; let { имя = 'Ada' } = props()\n<p>{имя}</p>";
    let expected = manifest(source);
    for _ in 0..10 { assert_eq!(manifest(source), expected); }
    let start = source.find("имя =").unwrap();
    assert_eq!(expected["publicApi"]["props"][0]["range"]["start"]["character"], source[..start].encode_utf16().count());
    assert_eq!(expected["component"]["shadowOrigin"], "default");
    let unnamed = serde_json::to_value(manifest_mate("<p />", "example", None).unwrap()).unwrap();
    assert!(unnamed["source"]["file"].is_null());
    assert_eq!(unnamed["component"]["tagName"], "m-example");
}

#[test]
fn invalid_source_is_rejected_while_editor_analysis_remains_tolerant() {
    for source in ["<main>{@render missing()}</main>", "let { count } = props()\n<button onclick={count++}>Bad</button>", "{#snippet row()}", "<p>\0</p>"] {
        assert!(manifest_mate(source, "invalid", None).is_err(), "{source}");
    }
    assert!(manifest_mate("<p />", "nul\0name", None).is_err());
    assert!(manifest_mate("<p />", "valid", Some("bad\0file")).is_err());
    assert!(!analyze_mate("{#snippet row()}").diagnostics.is_empty());
}

#[test]
fn literal_hints_and_dynamic_dependencies_are_explicit() {
    let value = manifest("import primary, * as helpers from './helpers.js'\nconst load = () => import('./dynamic.js')\nlet { absent, nullable = null, flag = false, data = {}, callback = () => {}, missing = undefined, grouped = (3), big = 1n } = props()\n<p />");
    let props = value["publicApi"]["props"].as_array().unwrap();
    assert!(props[0]["default"].is_null());
    assert_eq!(props[1]["default"]["expression"], "null");
    for (prop, kind) in props[1..].iter().zip(["null", "boolean", "object", "function", "undefined", "number", "unknown"]) {
        assert_eq!(prop["default"]["typeHint"]["kind"], kind);
    }
    assert_eq!(value["dependencies"]["modules"].as_array().unwrap().len(), 1);
    assert_eq!(value["dependencies"]["modules"][0]["bindings"], json!(["primary", "helpers"]));
    assert!(value["diagnostics"].as_array().unwrap().iter().any(|entry| entry["code"] == "manifest.dynamic-import-unavailable"));
}

#[test]
fn native_manifest_stdout_and_output_match_the_library_without_implicit_javascript() {
    use std::{env, fs, process::Command, time::{SystemTime, UNIX_EPOCH}};
    let nonce = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
    let directory = env::temp_dir().join(format!("mate-manifest-{}-{nonce}", std::process::id()));
    fs::create_dir(&directory).unwrap();
    let input = directory.join("manifest-card.mate");
    let output = directory.join("metadata.json");
    let source = "<!-- mate:shadow=open -->\nlet { count = 3 } = props()\n<p>{count}</p>";
    fs::write(&input, source).unwrap();
    let expected = serde_json::to_value(manifest_mate(source, "manifest-card", input.to_str()).unwrap()).unwrap();
    let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).arg("--manifest").output().unwrap();
    assert!(result.status.success(), "{}", String::from_utf8_lossy(&result.stderr));
    assert_eq!(serde_json::from_slice::<Value>(&result.stdout).unwrap(), expected);
    assert!(!input.with_extension("js").exists());
    let saved = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).args(["--manifest", "--output"]).arg(&output).output().unwrap();
    assert!(saved.status.success(), "{}", String::from_utf8_lossy(&saved.stderr));
    assert!(saved.stdout.is_empty());
    assert_eq!(serde_json::from_str::<Value>(&fs::read_to_string(&output).unwrap()).unwrap(), expected);
    fs::remove_dir_all(directory).unwrap();
}

#[test]
fn native_manifest_errors_preserve_existing_output() {
    use std::{env, fs, process::Command, time::{SystemTime, UNIX_EPOCH}};
    let nonce = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
    let directory = env::temp_dir().join(format!("mate-manifest-errors-{}-{nonce}", std::process::id()));
    fs::create_dir(&directory).unwrap();
    let input = directory.join("invalid.mate");
    let output = directory.join("metadata.json");
    fs::write(&output, "last valid metadata").unwrap();
    for source in ["let { count } = props()\n<button onclick={count++}>Bad</button>", "{#snippet row()}", "<p>\0</p>"] {
        fs::write(&input, source).unwrap();
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).args(["--manifest", "--output"]).arg(&output).output().unwrap();
        assert!(!result.status.success());
        assert!(result.stdout.is_empty());
        assert!(String::from_utf8_lossy(&result.stderr).contains("Mate "));
        assert_eq!(fs::read_to_string(&output).unwrap(), "last valid metadata");
        assert!(!input.with_extension("js").exists());
    }
    fs::remove_dir_all(directory).unwrap();
}
