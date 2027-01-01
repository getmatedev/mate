//! Conservative source contracts. No JavaScript or imported module is executed.
use serde::Serialize;
use tree_sitter::Node;
use super::analysis::{import_binding_nodes, parse_source, source_facts, ComponentUse, Reference, RenderSite, SourceMap, SourceRange};
use super::expression::text;
use super::model::{component_tag, is_client_declarator, is_props_call, ComponentModel, Diagnostic};
use super::strategy::resolve_shadow_mode;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ComponentManifest {
    pub schema_version: u8,
    pub source: Source,
    pub component: Identity,
    pub public_api: PublicApi,
    pub state: Vec<State>,
    pub snippets: Vec<LocalSnippet>,
    pub template: Template,
    pub dependencies: Dependencies,
    pub diagnostics: Vec<ManifestDiagnostic>,
}

#[derive(Debug, Serialize)]
pub struct Source { pub name: String, pub file: Option<String> }
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Identity { pub tag_name: String, pub shadow: String, pub shadow_origin: &'static str }
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PublicApi {
    pub props: Vec<PublicProp>,
    pub attributes: Vec<String>,
    pub emitted_events: Option<Vec<String>>,
}
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PublicProp {
    pub name: String,
    pub range: SourceRange,
    pub read_only: bool,
    pub required: Option<bool>,
    pub default: Option<Expression>,
    pub renderable: Renderable,
}
#[derive(Debug, Serialize)]
pub struct Renderable { pub value: Option<bool>, pub confidence: &'static str }
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Expression { pub expression: String, pub range: SourceRange, pub type_hint: TypeHint }
#[derive(Debug, Serialize)]
pub struct TypeHint { pub kind: &'static str, pub confidence: &'static str }
#[derive(Debug, Serialize)]
pub struct State {
    pub name: String, pub range: SourceRange, pub kind: String,
    pub reactive: bool, pub initializer: Option<Expression>,
}
#[derive(Debug, Serialize)]
pub struct LocalSnippet {
    pub name: String, pub parameters: Vec<String>, pub range: SourceRange,
    pub visibility: &'static str,
}
#[derive(Debug, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Template {
    pub root_tag: Option<String>,
    pub event_handlers: Vec<EventHandler>,
    pub branches: Vec<SourceRange>,
    pub loops: Vec<SourceRange>,
    pub renders: Vec<RenderSite>,
    pub components: Vec<ComponentUse>,
    pub references: Vec<Reference>,
}
#[derive(Debug, Serialize)]
pub struct EventHandler {
    pub event: String, pub element: String, pub expression: Option<String>, pub range: SourceRange,
}
#[derive(Debug, Default, Serialize)]
pub struct Dependencies { pub components: Vec<Dependency>, pub modules: Vec<Dependency> }
#[derive(Debug, Serialize)]
pub struct Dependency { pub source: String, pub bindings: Vec<String>, pub range: SourceRange }
#[derive(Debug, Serialize)]
pub struct ManifestDiagnostic {
    pub code: &'static str, pub severity: &'static str, pub message: String, pub range: Option<SourceRange>,
}

fn hint(node: Node, source: &str, model: &ComponentModel) -> TypeHint {
    let kind = match node.kind() {
        "number" if !text(node, source).ends_with('n') => "number",
        "string" | "template_string" => "string",
        "true" | "false" => "boolean",
        "null" => "null",
        "array" => "array",
        "object" => "object",
        "arrow_function" | "function_expression" | "generator_function" => "function",
        "identifier" if model.snippets.iter().any(|snippet| snippet.name == text(node, source)) => "snippet",
        "identifier" | "undefined" if text(node, source) == "undefined" && !model.bindings.contains("undefined") && !model.import_bindings.contains("undefined") => "undefined",
        "parenthesized_expression" => return node.named_children(&mut node.walk()).find(|child| child.kind() != "comment")
            .map(|child| hint(child, source, model)).unwrap_or(TypeHint { kind: "unknown", confidence: "unknown" }),
        "unary_expression" if node.child_by_field_name("operator").is_some_and(|op| matches!(text(op, source), "+" | "-"))
            && node.child_by_field_name("argument").is_some_and(|arg| hint(arg, source, model).kind == "number") => "number",
        _ => "unknown",
    };
    TypeHint { kind, confidence: if kind == "unknown" { "unknown" } else { "inferred" } }
}

fn expression(node: Node, source: &str, map: &SourceMap, model: &ComponentModel) -> Expression {
    Expression { expression: text(node, source).into(), range: map.range(node.byte_range()), type_hint: hint(node, source, model) }
}

fn diagnostic(code: &'static str, message: &str, range: Option<SourceRange>) -> ManifestDiagnostic {
    ManifestDiagnostic { code, severity: "info", message: message.into(), range }
}

fn record_unknown(value: &Option<Expression>, diagnostics: &mut Vec<ManifestDiagnostic>) {
    if let Some(value) = value.as_ref().filter(|value| value.type_hint.kind == "unknown") {
        diagnostics.push(diagnostic("manifest.dynamic-initializer", "The initializer is preserved as source; its value/type is not evaluated.", Some(value.range.clone())));
    }
}

fn first_tag(node: Node, source: &str) -> Option<String> {
    if matches!(node.kind(), "start_tag" | "self_closing_tag") {
        return node.child_by_field_name("tag_name").map(|tag| text(tag, source).into());
    }
    for child in node.named_children(&mut node.walk()) {
        if let Some(tag) = first_tag(child, source) { return Some(tag); }
    }
    None
}

fn visit(node: Node, source: &str, map: &SourceMap, model: &ComponentModel, output: &mut ComponentManifest, template_ranges: &mut Vec<SourceRange>) {
    match node.kind() {
        "html_block" => {
            output.template.root_tag = first_tag(node, source);
            template_ranges.push(map.range(node.byte_range()));
        }
        "snippet_declaration" => template_ranges.push(map.range(node.byte_range())),
        "mustache_block_if" => output.template.branches.push(map.range(node.byte_range())),
        "mustache_block_for_of" => output.template.loops.push(map.range(node.byte_range())),
        "variable_declarator" if is_client_declarator(node) => {
            let value = node.child_by_field_name("value");
            if !value.is_some_and(|value| is_props_call(value, source)) {
                if let Some(name) = node.child_by_field_name("name").filter(|name| name.kind() == "identifier") {
                    let initializer = value.map(|value| expression(value, source, map, model));
                    record_unknown(&initializer, &mut output.diagnostics);
                    let kind = node.parent().and_then(|parent| parent.child_by_field_name("kind"))
                        .map(|kind| text(kind, source)).unwrap_or("var");
                    output.state.push(State { name: text(name, source).into(), range: map.range(name.byte_range()),
                        kind: kind.into(), reactive: model.state.contains(text(name, source)), initializer });
                } else {
                    output.diagnostics.push(diagnostic("manifest.binding-unavailable", "Only simple identifier state declarations are described by this schema.", Some(map.range(node.byte_range()))));
                }
            }
        }
        "import_statement" => {
            if let Some(module) = node.child_by_field_name("source") {
                let module = text(module, source).trim_matches(['\'', '"']);
                let bindings = import_binding_nodes(node).into_iter().map(|name| text(name, source).into()).collect();
                let dependency = Dependency { source: module.into(), bindings, range: map.range(node.byte_range()) };
                if module.ends_with(".mate") { output.dependencies.components.push(dependency); }
                else { output.dependencies.modules.push(dependency); }
            }
        }
        "call_expression" if node.child_by_field_name("function").is_some_and(|function| function.kind() == "import") => {
            output.diagnostics.push(diagnostic("manifest.dynamic-import-unavailable", "Dynamic imports are not resolved or included in the static dependency lists.", Some(map.range(node.byte_range()))));
        }
        "attribute" => {
            if let (Some(name), Some(tag)) = (node.child_by_field_name("attribute_name"), node.parent().and_then(|tag| tag.child_by_field_name("tag_name"))) {
                if !model.component_tags.contains_key(text(tag, source)) {
                    if let Some(event) = text(name, source).strip_prefix("on").filter(|event| !event.is_empty()) {
                        let expression = node.child_by_field_name("mustache_statement").and_then(|statement| statement.named_child(0))
                            .and_then(|js| js.named_children(&mut js.walk()).find(|child| child.kind() != "comment"))
                            .map(|value| text(value, source).into());
                        output.template.event_handlers.push(EventHandler { event: event.into(), element: text(tag, source).into(), expression, range: map.range(node.byte_range()) });
                    }
                }
            }
        }
        _ => {}
    }
    for child in node.named_children(&mut node.walk()) { visit(child, source, map, model, output, template_ranges); }
}

pub fn manifest_mate(source: &str, name: &str, file: Option<&str>) -> Result<ComponentManifest, Diagnostic> {
    if source.contains('\0') || name.contains('\0') || file.is_some_and(|file| file.contains('\0')) {
        return Err(Diagnostic { message: "manifest source and metadata must not contain NUL characters".into(), line: 1, column: 1 });
    }
    let tree = parse_source(source);
    let root = tree.root_node();
    let model = ComponentModel::analyze(root, source)?;
    let shadow = resolve_shadow_mode(root, source)?;
    let facts = source_facts(root, source);
    let map = SourceMap::new(source);
    let mut output = ComponentManifest {
        schema_version: 1, source: Source { name: name.into(), file: file.map(String::from) },
        component: Identity { tag_name: component_tag(name), shadow: shadow.into(),
            shadow_origin: if root.named_children(&mut root.walk()).any(|node| node.kind() == "shadow_directive") { "directive" } else { "default" } },
        public_api: PublicApi { props: vec![], attributes: vec![], emitted_events: None },
        state: vec![], snippets: vec![], template: Template::default(), dependencies: Dependencies::default(),
        diagnostics: vec![
            diagnostic("manifest.required-props-unavailable", "Mate does not declare required inputs; absence of a default does not establish requiredness.", None),
            diagnostic("manifest.emitted-events-unavailable", "Emitted event contracts are unknown; handled DOM events are template facts only.", None),
        ],
    };
    for prop in &model.props {
        let default = prop.default.as_ref().map(|range| expression(root.descendant_for_byte_range(range.start, range.end).unwrap(), source, &map, &model));
        record_unknown(&default, &mut output.diagnostics);
        let renderable = facts.symbols.iter().any(|symbol| symbol.kind == "prop" && symbol.name == prop.name && symbol.renderable)
            || default.as_ref().is_some_and(|value| value.type_hint.kind == "snippet");
        output.public_api.props.push(PublicProp { name: prop.name.clone(), range: map.range(prop.source.clone()), read_only: true, required: None,
            default, renderable: Renderable { value: renderable.then_some(true), confidence: if renderable { "inferred" } else { "unknown" } } });
    }
    for snippet in &model.snippets {
        output.snippets.push(LocalSnippet { name: snippet.name.clone(), parameters: snippet.parameters.clone(), range: map.range(snippet.source.clone()), visibility: "local" });
    }
    let mut template_ranges = Vec::new();
    visit(root, source, &map, &model, &mut output, &mut template_ranges);
    output.template.references = facts.references.into_iter().filter(|reference| template_ranges.iter()
        .any(|range| range.start <= reference.range.start && reference.range.end <= range.end)).collect();
    output.template.renders = facts.renders;
    output.template.components = facts.components;
    Ok(output)
}
