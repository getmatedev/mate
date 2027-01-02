use std::collections::{HashMap, HashSet};
use std::ops::Range;
use tree_sitter::Node;
use super::expression::{binding_names, references, scoped_bindings, text};
use super::snippets::{self, Snippet};
pub use super::diagnostics::Diagnostic;
use super::diagnostics::{DiagnosticCode as Code, ValidationDiagnostic};

#[derive(Debug, Clone)]
pub struct Prop {
    pub name: String,
    pub default: Option<Range<usize>>,
    pub source: Range<usize>,
}

#[derive(Debug, Clone, Default)]
pub struct ComponentModel {
    pub props: Vec<Prop>,
    pub bindings: HashSet<String>,
    pub state: HashSet<String>,
    pub component_tags: HashMap<String, String>,
    pub snippets: Vec<Snippet>,
    pub runtime_bindings: HashMap<String, String>,
    pub import_bindings: HashSet<String>,
    pub non_renderable: HashSet<String>,
    pub uses_snippets: bool,
}

pub fn component_tag(name: &str) -> String {
    let normalized = name.replace('_', "-").to_ascii_lowercase();
    if normalized.contains('-') { normalized } else { format!("m-{normalized}") }
}

pub fn is_props_call(node: Node, source: &str) -> bool {
    node.kind() == "call_expression" && node.child_by_field_name("function")
        .is_some_and(|function| function.kind() == "identifier" && text(function, source) == "props")
}

pub fn is_host_attribute(name: &str) -> bool {
    matches!(name, "class" | "style" | "id" | "slot" | "part" | "role" | "title")
        || name.starts_with("aria-") || name.starts_with("data-")
}

fn runtime_name(name: &str) -> bool {
    name.starts_with("__mate") || is_host_attribute(name) || matches!(name, "props" | "constructor" | "__proto__"
        | "render" | "createRenderRoot" | "renderRoot" | "shadowRoot" | "connectedCallback"
        | "disconnectedCallback" | "attributeChangedCallback" | "requestUpdate" | "updateComplete"
        | "getUpdateComplete" | "update" | "updated" | "willUpdate" | "shouldUpdate"
        | "firstUpdated" | "performUpdate" | "scheduleUpdate" | "enableUpdating"
        | "isUpdatePending" | "hasUpdated" | "addController" | "removeController")
}

fn walk(node: Node, visit: &mut impl FnMut(Node) -> Result<(), ValidationDiagnostic>) -> Result<(), ValidationDiagnostic> {
    visit(node)?;
    for child in node.named_children(&mut node.walk()) { walk(child, visit)?; }
    Ok(())
}

pub(crate) fn is_client_declarator(node: Node) -> bool {
    node.parent().and_then(|declaration| declaration.parent())
        .is_some_and(|block| block.kind() == "javascript_block"
            && block.parent().is_some_and(|parent| parent.kind() == "client_block"))
}

impl ComponentModel {
    pub fn runtime_name<'a>(&'a self, name: &'a str) -> &'a str {
        self.runtime_bindings.get(name).map(String::as_str).unwrap_or(name)
    }

    pub fn analyze(root: Node, source: &str) -> Result<Self, ValidationDiagnostic> {
        if root.has_error() {
            fn first_error(node: Node) -> Node {
                for child in node.children(&mut node.walk()) {
                    if child.is_error() || child.is_missing() { return child; }
                    if child.has_error() { return first_error(child); }
                }
                node
            }
            return Err(ValidationDiagnostic::at(first_error(root), Code::SyntaxInvalid, "invalid Mate syntax"));
        }
        let mut model = Self::default();
        let mut declarations = HashMap::new();
        let mut props_declaration = None;
        walk(root, &mut |node| {
            if node.kind() == "import_statement" {
                model.collect_import(node, source)?;
                for clause in node.named_children(&mut node.walk()).filter(|child| child.kind() == "import_clause") {
                    walk(clause, &mut |entry| {
                        if entry.kind() == "import_specifier" {
                            if let Some(name) = entry.child_by_field_name("alias").or_else(|| entry.child_by_field_name("name")) {
                                declarations.insert(text(name, source).to_string(), node.start_byte());
                                if text(name, source).starts_with("__mate") { return Err(ValidationDiagnostic::at(name, Code::BindingReserved, "the __mate namespace is reserved")); }
                                model.import_bindings.insert(text(name, source).to_string());
                            }
                        } else if entry.kind() == "identifier" && entry.parent().is_some_and(|parent| matches!(parent.kind(), "import_clause" | "namespace_import")) {
                            declarations.insert(text(entry, source).to_string(), node.start_byte());
                            if text(entry, source).starts_with("__mate") { return Err(ValidationDiagnostic::at(entry, Code::BindingReserved, "the __mate namespace is reserved")); }
                            model.import_bindings.insert(text(entry, source).to_string());
                        }
                        Ok(())
                    })?;
                }
            }
            if node.kind() != "variable_declarator" || !is_client_declarator(node) { return Ok(()); }
            let Some(name) = node.child_by_field_name("name") else { return Ok(()); };
            let value = node.child_by_field_name("value");
            if value.is_some_and(|value| is_props_call(value, source)) {
                if props_declaration.is_some() {
                    return Err(ValidationDiagnostic::at(node, Code::PropsRepeated, "only one props() declaration is allowed"));
                }
                props_declaration = Some(node.id());
                model.collect_props(node, source)?;
            } else {
                if name.kind() == "identifier"
                    && node.parent().and_then(|parent| parent.child_by_field_name("kind")).is_some_and(|kind| text(kind, source) == "const")
                    && value.is_some_and(|value| matches!(value.kind(), "number" | "string" | "template_string" | "true" | "false" | "object" | "array" | "arrow_function" | "function_expression")) {
                    model.non_renderable.insert(text(name, source).to_string());
                }
                let mut names = HashSet::new();
                binding_names(name, source, &mut names);
                let mut names: Vec<_> = names.into_iter().collect();
                names.sort();
                for name in names {
                    if name == "props" || name.starts_with("__mate") {
                        return Err(ValidationDiagnostic::at(node, Code::BindingReserved, format!("'{name}' is reserved by Mate")));
                    }
                    declarations.insert(name.clone(), node.start_byte());
                    model.bindings.insert(name.clone());
                    if node.parent().and_then(|parent| parent.child_by_field_name("kind"))
                        .is_some_and(|kind| text(kind, source) == "let") {
                        model.state.insert(name);
                    }
                }
            }
            Ok(())
        })?;
        let prop_names: HashSet<_> = model.props.iter().map(|prop| prop.name.clone()).collect();
        for prop in &model.props {
            if declarations.contains_key(&prop.name) {
                return Err(ValidationDiagnostic::at(root.descendant_for_byte_range(prop.source.start, prop.source.end).unwrap_or(root), Code::PropConflict,
                    format!("prop '{}' conflicts with another component binding", prop.name)));
            }
            model.bindings.insert(prop.name.clone());
        }
        snippets::collect(&mut model, root, source, &declarations)?;
        walk(root, &mut |node| {
            if is_props_call(node, source) {
                if node.parent().map(|parent| parent.id()) != props_declaration {
                    return Err(ValidationDiagnostic::at(node, Code::PropsPlacement, "props() must initialize a top-level client let object declaration"));
                }
            } else if node.kind() == "identifier" && text(node, source) == "props" {
                if !node.parent().is_some_and(|parent| is_props_call(parent, source)) {
                    return Err(ValidationDiagnostic::at(node, Code::PropsIntrinsic, "props is a reserved compiler intrinsic; use let { name } = props()"));
                }
            }
            if node.kind() == "object_assignment_pattern" {
                if let Some(default) = node.child_by_field_name("right") {
                    if model.props.iter().any(|prop| prop.default.as_ref() == Some(&default.byte_range())) {
                        let dependencies = references(default, source, &model.bindings);
                        if dependencies.iter().any(|name| prop_names.contains(name)
                            || (!model.snippets.iter().any(|snippet| &snippet.name == name)
                                && declarations.get(name).is_some_and(|position| *position >= node.start_byte()))) {
                            return Err(ValidationDiagnostic::at(default, Code::PropDefaultDependency, "prop defaults may only reference earlier non-prop bindings or imports"));
                        }
                    }
                }
            }
            Ok(())
        })?;
        let native_props = prop_names.iter().filter(|name| name.as_str() != "children").cloned().collect();
        validate_readonly(root, source, &prop_names, &native_props, &model.component_tags, "prop", Code::PropReadonly)?;
        Ok(model)
    }

    fn collect_props(&mut self, node: Node, source: &str) -> Result<(), ValidationDiagnostic> {
        let declaration = node.parent().unwrap();
        let value = node.child_by_field_name("value").unwrap();
        let pattern = node.child_by_field_name("name").unwrap();
        let arguments = value.child_by_field_name("arguments").unwrap();
        if declaration.child_by_field_name("kind").map(|kind| text(kind, source)) != Some("let")
            || declaration.named_children(&mut declaration.walk()).filter(|child| child.kind() == "variable_declarator").count() != 1
            || arguments.kind() != "arguments"
            || arguments.named_children(&mut arguments.walk()).any(|child| child.kind() != "comment")
            || value.child_by_field_name("optional_chain").is_some()
            || pattern.kind() != "object_pattern" {
            return Err(ValidationDiagnostic::at(node, Code::PropsShape, "expected let { name, count = 0 } = props() with no arguments"));
        }
        let mut names = HashSet::new();
        for entry in pattern.named_children(&mut pattern.walk()) {
            if entry.kind() == "comment" { continue; }
            let (name, default) = match entry.kind() {
                "shorthand_property_identifier_pattern" => (entry, None),
                "object_assignment_pattern" => {
                    let name = entry.child_by_field_name("left").unwrap();
                    if name.kind() != "shorthand_property_identifier_pattern" {
                        return Err(ValidationDiagnostic::at(entry, Code::PropsPattern, "nested prop patterns are not supported in v1"));
                    }
                    (name, entry.child_by_field_name("right").map(|value| value.byte_range()))
                }
                _ => return Err(ValidationDiagnostic::at(entry, Code::PropsPattern, "props v1 supports shorthand names and defaults; rest, renaming and nested patterns are not supported")),
            };
            let name_text = text(name, source);
            if runtime_name(name_text) || name_text.contains('\\') {
                return Err(ValidationDiagnostic::at(name, Code::PropName, format!("'{name_text}' is reserved or unsupported as a prop name")));
            }
            if !names.insert(name_text.to_string()) {
                return Err(ValidationDiagnostic::at(name, Code::PropDuplicate, format!("duplicate prop '{name_text}'")));
            }
            self.props.push(Prop { name: name_text.to_string(), default, source: entry.byte_range() });
        }
        if self.props.is_empty() {
            return Err(ValidationDiagnostic::at(pattern, Code::PropsEmpty, "props() requires at least one public input"));
        }
        Ok(())
    }

    fn collect_import(&mut self, node: Node, source: &str) -> Result<(), ValidationDiagnostic> {
        let Some(path_node) = node.child_by_field_name("source") else { return Ok(()); };
        let path = text(path_node, source).trim_matches(['\'', '"']);
        if !path.ends_with(".mate") { return Ok(()); }
        let filename = path.rsplit('/').next().unwrap().trim_end_matches(".mate");
        let tag = component_tag(filename);
        for clause in node.named_children(&mut node.walk()).filter(|child| child.kind() == "import_clause") {
            for child in clause.named_children(&mut clause.walk()) {
                let names = match child.kind() {
                    "identifier" => vec![child],
                    "named_imports" => child.named_children(&mut child.walk())
                        .filter(|entry| entry.kind() == "import_specifier")
                        .filter_map(|entry| entry.child_by_field_name("alias").or_else(|| entry.child_by_field_name("name")))
                        .collect(),
                    _ => return Err(ValidationDiagnostic::at(child, Code::ImportShape, "Mate components require named or default imports")),
                };
                for name in names {
                    let alias = text(name, source);
                    if !alias.starts_with(|ch: char| ch.is_ascii_uppercase()) {
                        return Err(ValidationDiagnostic::at(name, Code::ImportName, "imported Mate component names must start with an uppercase letter"));
                    }
                    if self.component_tags.insert(alias.to_string(), tag.clone()).is_some() {
                        return Err(ValidationDiagnostic::at(name, Code::ImportDuplicate, format!("duplicate component import '{alias}'")));
                    }
                }
            }
        }
        Ok(())
    }
}

fn written_prop(node: Node, source: &str, active: &HashSet<String>, all: &HashSet<String>) -> Option<String> {
    match node.kind() {
        "identifier" | "shorthand_property_identifier_pattern" => {
            let name = text(node, source);
            active.contains(name).then(|| name.to_string())
        }
        "member_expression" | "subscript_expression" => {
            let object = node.child_by_field_name("object")?;
            if object.kind() == "this" {
                let property = node.child_by_field_name("property").or_else(|| node.child_by_field_name("index"))?;
                let name = text(property, source).trim_matches(['\'', '"']);
                return all.contains(name).then(|| name.to_string());
            }
            written_prop(object, source, active, all)
        }
        "pair_pattern" => node.child_by_field_name("value").and_then(|value| written_prop(value, source, active, all)),
        "assignment_pattern" | "object_assignment_pattern" => node.child_by_field_name("left").and_then(|value| written_prop(value, source, active, all)),
        "object_pattern" | "array_pattern" | "parenthesized_expression" | "rest_pattern" => {
            node.named_children(&mut node.walk()).find_map(|child| written_prop(child, source, active, all))
        }
        _ => None,
    }
}

pub(crate) fn validate_readonly(node: Node, source: &str, active: &HashSet<String>, all: &HashSet<String>, tags: &HashMap<String, String>, kind: &str, code: Code) -> Result<(), ValidationDiagnostic> {
    let active = scoped_bindings(node, source, active);
    let target = match node.kind() {
        "assignment_expression" | "augmented_assignment_expression" => node.child_by_field_name("left"),
        "update_expression" => node.child_by_field_name("argument"),
        "unary_expression" if node.child_by_field_name("operator").is_some_and(|op| text(op, source) == "delete") => node.child_by_field_name("argument"),
        "unary_expression" if node.parent().is_some_and(|parent| parent.kind() == "mustache_javascript_expression") => {
            let attribute = node.parent().and_then(|expression| expression.parent()).and_then(|statement| statement.parent());
            attribute.filter(|attribute| attribute.kind() == "attribute"
                && attribute.child_by_field_name("attribute_name").is_some_and(|name| text(name, source).starts_with("on"))
                && !attribute.parent().and_then(|tag| tag.child_by_field_name("tag_name")).is_some_and(|name| tags.contains_key(text(name, source))))
                .and_then(|_| node.child_by_field_name("argument").filter(|argument| argument.kind() == "identifier"))
        }
        "for_in_statement" if node.child_by_field_name("kind").is_none() => node.child_by_field_name("left"),
        _ => None,
    };
    if let Some(target) = target {
        if let Some(name) = written_prop(target, source, &active, all) {
            let diagnostic = ValidationDiagnostic::at(target, code, format!("{kind} '{name}' is read-only; pass a callback to request a parent update"));
            return Err(if matches!(code, Code::PropReadonly) {
                diagnostic.with_repair(super::diagnostics::RepairContext::ReadonlyProp { name })
            } else { diagnostic });
        }
    }
    let mut body_bindings = active.clone();
    if node.kind() == "mustache_block_for_of" {
        if let Some(start) = node.named_child(0) {
            for child in start.named_children(&mut start.walk()) {
                if child.kind() == "mustache_javascript_variable" {
                    body_bindings.remove(text(child, source).trim());
                }
            }
        }
    }
    for child in node.named_children(&mut node.walk()) {
        let bindings = if child.kind() == "mustache_block_for_of_start" { &active } else { &body_bindings };
        validate_readonly(child, source, bindings, all, tags, kind, code)?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn public_props_and_internal_state_have_distinct_metadata() {
        let source = "const base = 2\nlet local = 0\nlet { label, count = base } = props()\n<p>{label} {count} {local}</p>";
        let mut parser = tree_sitter::Parser::new();
        parser.set_language(&tree_sitter_mate::LANGUAGE.into()).unwrap();
        let tree = parser.parse(source, None).unwrap();
        let model = ComponentModel::analyze(tree.root_node(), source).unwrap();
        assert_eq!(model.props.iter().map(|prop| prop.name.as_str()).collect::<Vec<_>>(), vec!["label", "count"]);
        assert!(model.props[0].default.is_none());
        assert_eq!(&source[model.props[1].default.clone().unwrap()], "base");
        assert_eq!(model.state, HashSet::from(["local".to_string()]));
        assert_eq!(model.bindings.len(), 4);
    }
}
