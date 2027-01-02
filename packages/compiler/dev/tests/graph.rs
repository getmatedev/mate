use mate::{analyze_mate, check_mate, graph_mate};
use serde_json::{json, Value};
use std::collections::BTreeSet;

fn graph(source: &str) -> Value {
    let report = graph_mate(source, Some("src/card.mate"));
    assert_eq!(report.exit_code(), 0, "{report:?}");
    serde_json::to_value(report).unwrap()
}

fn nodes(report: &Value) -> &[Value] { report["graph"]["nodes"].as_array().unwrap() }

fn declaration<'a>(report: &'a Value, name: &str, kind: &str) -> &'a Value {
    nodes(report).iter().find(|node| node["kind"] == "declaration" && node["name"] == name
        && node["declarationKind"] == kind).unwrap()
}

fn target<'a>(report: &'a Value, node: &Value, kind: &str) -> &'a Value {
    let edge = report["graph"]["edges"].as_array().unwrap().iter()
        .find(|edge| edge["from"] == node["id"] && edge["kind"] == kind).unwrap();
    nodes(report).iter().find(|node| node["id"] == edge["to"]).unwrap()
}

#[test]
fn graph_projects_real_declarations_references_renders_and_component_imports() {
    let source = "import Card from './card.mate'\nimport { identity as helper } from './helpers.js'\nlet count = 0\nconst greeting = '👋'\nlet { label = 'Hello', children } = props()\n{#snippet row(value)}<p>{helper(value)} {label}</p>{/snippet}\n<Card heading={row}><button onclick={count++}>{greeting}: {count}</button>{@render row(label)}{@render children?.()}</Card>";
    let report = graph(source);
    assert_eq!(report["schemaVersion"], 1);
    assert_eq!(report["kind"], "graph");
    assert_eq!(report["source"]["file"], "src/card.mate");
    assert_eq!(report["ok"], true);
    assert_eq!(report["diagnostics"], json!([]));
    assert_eq!(declaration(&report, "Card", "component")["importSource"], "./card.mate");
    assert_eq!(declaration(&report, "helper", "import")["importSource"], "./helpers.js");
    assert!(declaration(&report, "count", "variable")["importSource"].is_null());
    assert_eq!(declaration(&report, "row", "snippet")["parameters"], json!(["value"]));
    assert_eq!(declaration(&report, "children", "prop")["renderable"], true);

    let ids: BTreeSet<_> = nodes(&report).iter().map(|node| node["id"].as_str().unwrap()).collect();
    assert_eq!(ids.len(), nodes(&report).len());
    for edge in report["graph"]["edges"].as_array().unwrap() {
        assert!(ids.contains(edge["from"].as_str().unwrap()));
        assert!(ids.contains(edge["to"].as_str().unwrap()));
        assert!(["references", "renderTarget", "componentImport"].contains(&edge["kind"].as_str().unwrap()));
    }
    let component = nodes(&report).iter().find(|node| node["kind"] == "componentUse").unwrap();
    assert_eq!(component["implicitChildren"], true);
    assert_eq!(target(&report, component, "componentImport")["name"], "Card");
    for render in nodes(&report).iter().filter(|node| node["kind"] == "renderCall") {
        assert_eq!(target(&report, render, "renderTarget")["name"], render["name"]);
        assert_eq!(render["optional"], render["name"] == "children");
        assert_eq!(render["argumentCount"], if render["name"] == "children" { 0 } else { 1 });
    }
    for reference in nodes(&report).iter().filter(|node| node["kind"] == "reference") {
        assert_eq!(target(&report, reference, "references")["name"], reference["name"]);
    }
}

#[test]
fn graph_links_respect_snippet_loop_and_callback_shadowing() {
    let source = "let { value = 'parent' } = props()\nlet values = [1, 2]\n{#snippet row(value)}<span>{value}</span>{/snippet}\n<main>\n{#for value of values}<p>{value}</p>{@render row(value)}{/for}\n<p>{value}</p>\n<button onclick={(value) => console.log(value)}>Local callback</button>\n</main>";
    let report = graph(source);
    let prop = declaration(&report, "value", "prop");
    let parameter = declaration(&report, "value", "parameter");
    let local = declaration(&report, "value", "local");
    assert_ne!(prop["id"], parameter["id"]);
    assert_ne!(parameter["id"], local["id"]);
    assert_eq!(parameter["scope"]["start"]["line"], 2);
    assert_eq!(local["scope"]["start"]["line"], 4);
    for reference in nodes(&report).iter().filter(|node| node["kind"] == "reference" && node["name"] == "value") {
        let declaration = target(&report, reference, "references");
        match reference["range"]["start"]["line"].as_u64().unwrap() {
            2 => assert_eq!(declaration["id"], parameter["id"]),
            4 => assert_eq!(declaration["id"], local["id"]),
            5 => assert_eq!(declaration["id"], prop["id"]),
            line => panic!("unexpected reference or callback shadow leak at line {line}"),
        }
    }
    assert_eq!(nodes(&report).iter().filter(|node| node["kind"] == "reference" && node["name"] == "value").count(), 4);
}

#[test]
fn unicode_and_crlf_ranges_match_existing_source_facts() {
    let source = "const greeting = '👋'; let { имя = 'Ada' } = props()\r\n<p>{имя}</p>";
    let report = graph(source);
    let facts = serde_json::to_value(analyze_mate(source)).unwrap();
    let prop = declaration(&report, "имя", "prop");
    assert_eq!(prop["range"]["start"]["character"].as_u64().unwrap() as usize,
        source[..source.find("имя").unwrap()].encode_utf16().count());
    assert_eq!(prop["range"], facts["symbols"].as_array().unwrap().iter().find(|node| node["name"] == "имя").unwrap()["range"]);
    let reference = nodes(&report).iter().find(|node| node["kind"] == "reference" && node["name"] == "имя").unwrap();
    assert_eq!(reference["range"], json!({"start":{"line":1,"character":4},"end":{"line":1,"character":7}}));
    assert_eq!(target(&report, reference, "references")["id"], prop["id"]);
}

#[test]
fn hashes_and_ids_are_deterministic_content_snapshots_independent_of_filename_metadata() {
    let source = "let count = 0\n<button onclick={count++}>{count}</button>";
    let expected = graph(source);
    for _ in 0..20 { assert_eq!(graph(source), expected); }
    for file in [None, Some(""), Some("other/renamed.mate")] {
        let report = serde_json::to_value(graph_mate(source, file)).unwrap();
        assert_eq!(report["source"]["file"], json!(file));
        assert_eq!(report["source"]["hash"], expected["source"]["hash"]);
        assert_eq!(report["graph"], expected["graph"]);
    }
    for key in [&expected["source"]["hash"], &expected["graph"]["hash"]] {
        let hash = key.as_str().unwrap().strip_prefix("sha256:").unwrap();
        assert_eq!(hash.len(), 64);
        assert!(hash.bytes().all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte)));
    }
    for changed in [format!("{source}\n"), source.replace("count = 0", "count = 1"), source.replace('\n', "\r\n")] {
        let report = graph(&changed);
        assert_ne!(report["source"]["hash"], expected["source"]["hash"]);
        assert_ne!(report["graph"]["hash"], expected["graph"]["hash"]);
    }
}

#[test]
fn source_digest_uses_exact_bytes_and_valid_empty_binding_graphs_are_distinct_from_invalid_source() {
    let report = graph("<p />");
    // Independent Node standard-library digest of the exact UTF-8 fixture.
    assert_eq!(report["source"]["hash"], "sha256:21526aa8ace6b048657cb006098b61611dc6d811d616b554e5e9bfc7dc1f789c");
    assert_eq!(report["graph"]["nodes"], json!([]));
    assert_eq!(report["graph"]["edges"], json!([]));
    let invalid = serde_json::to_value(graph_mate("", None)).unwrap();
    assert_eq!(invalid["source"]["hash"], "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    assert!(invalid["graph"].is_null());
}

#[test]
fn invalid_graphs_return_exact_checker_diagnostics_without_partial_facts() {
    for (source, file) in [
        ("let { count } = props()\n<button onclick={count++}>Bad</button>", Some("bad.mate")),
        ("{#snippet broken()}", None),
        ("<main>{@render missing()}</main>", Some("")),
        ("<!-- mate:shadow=other -->\n<p />", None),
        ("<p>\0</p>", None),
        ("<p />", Some("bad\0file")),
    ] {
        let checked = check_mate(source, file);
        let result = graph_mate(source, file);
        assert_eq!(result.exit_code(), checked.exit_code());
        let report = serde_json::to_value(result).unwrap();
        assert_eq!(report["ok"], false);
        assert_eq!(report["kind"], "graph");
        assert!(report["graph"].is_null());
        assert!(report["source"]["hash"].is_string());
        assert_eq!(report["diagnostics"], serde_json::to_value(checked).unwrap()["diagnostics"]);
    }
}

#[test]
fn conservative_graphs_do_not_evaluate_source_follow_imports_or_invent_global_binding_links() {
    let source = "import './unresolved-setup.js'\nimport Card from './unresolved-card.mate'\nconst explode = () => { throw new Error('must not execute') }\nconst config = { get value() { throw new Error('must not read') } }\nconst reader = value => Math.max(value, external)\nlet { label = explode() } = props()\n<Card>{label} {reader(1)} {config.value} {unknown}</Card>";
    let report = graph(source);
    assert_eq!(declaration(&report, "Card", "component")["importSource"], "./unresolved-card.mate");
    for name in ["value", "Math", "external", "unknown", "./unresolved-setup.js"] {
        assert!(!nodes(&report).iter().any(|node| node["name"] == name), "must not invent a binding for {name}");
    }
    assert_eq!(report["diagnostics"], json!([]));
}

#[test]
fn bound_import_aliases_and_unknown_render_arity_remain_explicit() {
    let source = "import { Card as Panel } from './card.mate'\nimport * as tools from './tools.js'\nimport raw from \"'quoted.js'\"\nlet { heading } = props()\n<Panel>{@render heading?.(...tools.args)}</Panel>";
    let report = graph(source);
    assert_eq!(declaration(&report, "Panel", "component")["importSource"], "./card.mate");
    assert_eq!(declaration(&report, "tools", "import")["importSource"], "./tools.js");
    assert_eq!(declaration(&report, "raw", "import")["importSource"], "'quoted.js'");
    let render = nodes(&report).iter().find(|node| node["kind"] == "renderCall").unwrap();
    assert_eq!(render["optional"], true);
    assert!(render["argumentCount"].is_null());
    assert_eq!(target(&report, render, "renderTarget")["declarationKind"], "prop");
}
