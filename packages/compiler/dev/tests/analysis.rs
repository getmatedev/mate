use mate::analyze_mate;
use serde_json::{json, Value};

fn analyze(source: &str) -> Value {
    serde_json::to_value(analyze_mate(source)).unwrap()
}

#[test]
fn analysis_exposes_snippet_signatures_props_imports_and_render_sites() {
    let source = "import { Card as Panel } from './card.mate'\nlet { children } = props()\n{#snippet heading(name)}<h2>{name}</h2>{/snippet}\n<Panel heading={heading}>{@render children?.()}</Panel>";
    let value = analyze(source);
    assert_eq!(value["schemaVersion"], 1);
    assert_eq!(value["diagnostics"], json!([]));
    let symbols = value["symbols"].as_array().unwrap();
    let snippet = symbols.iter().find(|symbol| symbol["name"] == "heading" && symbol["kind"] == "snippet").unwrap();
    assert_eq!(snippet["parameters"], json!(["name"]));
    assert!(symbols.iter().any(|symbol| symbol["name"] == "children" && symbol["kind"] == "prop" && symbol["renderable"] == true));
    assert_eq!(value["imports"][0]["name"], "Panel");
    assert_eq!(value["imports"][0]["source"], "./card.mate");
    assert_eq!(value["renders"][0]["name"], "children");
    assert_eq!(value["renders"][0]["optional"], true);
    assert_eq!(value["components"][0]["name"], "Panel");
    assert_eq!(value["components"][0]["attributes"][0]["valueName"], "heading");
    assert_eq!(value["components"][0]["implicitChildren"], true);
}

#[test]
fn analysis_ranges_are_utf16_and_refs_respect_snippet_parameter_scope() {
    let source = "{#snippet привет(имя)}<p>👋 {имя}</p>{/snippet}\n<main>{@render привет('Ana')}</main>";
    let value = analyze(source);
    let refs = value["references"].as_array().unwrap();
    let parameter = refs.iter().find(|reference| reference["name"] == "имя").unwrap();
    let start = source.find("{имя}").unwrap() + 1;
    assert_eq!(parameter["range"]["start"]["character"], source[..start].encode_utf16().count());
    let declaration = source.find("имя)").unwrap();
    assert_eq!(parameter["definition"]["start"]["character"], source[..declaration].encode_utf16().count());
    let render = refs.iter().find(|reference| reference["name"] == "привет").unwrap();
    assert_eq!(render["definition"]["start"]["line"], 0);
}

#[test]
fn incomplete_input_keeps_known_symbols_and_reports_syntax_diagnostics() {
    let value = analyze("{#snippet heading(name)}<h2>{name}</h2>{/snippet}\n<main>{@render hea</main>");
    assert!(value["symbols"].as_array().unwrap().iter().any(|symbol| symbol["name"] == "heading"));
    assert!(!value["diagnostics"].as_array().unwrap().is_empty());
}

#[test]
fn string_and_comment_lookalikes_are_not_snippets_or_references() {
    let value = analyze("const text = '{@render fake()}'\n// {#snippet invented()}\n<p>{text}</p>");
    assert!(value["renders"].as_array().unwrap().is_empty());
    assert!(!value["symbols"].as_array().unwrap().iter().any(|symbol| symbol["kind"] == "snippet"));
    assert!(value["excludedRanges"].as_array().unwrap().len() >= 2);
}

#[test]
fn analysis_reports_semantic_errors_without_claiming_dynamic_types() {
    let value = analyze("<p>{@render missing()}</p>");
    assert!(value["diagnostics"][0]["message"].as_str().unwrap().contains("unknown"));
    let dynamic = analyze("let { row, item } = props()\n<p>{@render row(item)}</p>");
    assert_eq!(dynamic["diagnostics"], json!([]));
    assert_eq!(dynamic["renders"][0]["argumentCount"], 1);
}
