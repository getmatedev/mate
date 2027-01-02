use std::collections::{HashMap, HashSet};
use std::ops::Range;
use tree_sitter::Node;
use super::expression::{scope_names, text};
use super::model::{ComponentModel, validate_readonly};
use super::diagnostics::{DiagnosticCode as Code, ValidationDiagnostic};

#[derive(Debug, Clone)]
pub struct Snippet {
    pub name: String,
    pub parameters: Vec<String>,
    pub source: Range<usize>,
}

fn reserved_parameter(name: &str) -> bool {
    name == "props" || name.starts_with("__mate") || name.contains('\\')
        || matches!(name, "eval" | "arguments" | "await" | "yield" | "let" | "static"
            | "implements" | "interface" | "package" | "private" | "protected" | "public")
}

pub fn content_nodes(node: Node) -> Vec<Node> {
    let name = node.child_by_field_name("name").map(|node| node.id());
    let parameters = node.child_by_field_name("parameters").map(|node| node.id());
    node.named_children(&mut node.walk()).filter(|child| {
        Some(child.id()) != name && Some(child.id()) != parameters
            && !matches!(child.kind(), "start_tag" | "end_tag" | "comment" | "mustache_comment")
    }).collect()
}

pub fn has_content(node: Node, source: &str) -> bool {
    content_nodes(node).iter().any(|child| child.kind() != "text" || !text(*child, source).trim().is_empty())
}

pub fn loop_binding(node: Node, source: &str) -> Option<String> {
    if node.kind() != "mustache_block_for_of" { return None; }
    let start = node.named_child(0)?;
    let result = start.named_children(&mut start.walk())
        .find(|child| child.kind() == "mustache_javascript_variable")
        .map(|child| text(child, source).trim().to_string());
    result
}

pub fn declaration(node: Node, source: &str) -> Result<Snippet, ValidationDiagnostic> {
    let name = node.child_by_field_name("name").filter(|name| !name.is_missing())
        .ok_or_else(|| ValidationDiagnostic::at(node, Code::SnippetDeclaration, "a snippet requires a name"))?;
    let name_text = text(name, source);
    if name_text == "props" || name_text.starts_with("__mate") || name_text.contains('\\') {
        return Err(ValidationDiagnostic::at(name, Code::SnippetName, "reserved or unsupported snippet name"));
    }
    let params = node.child_by_field_name("parameters")
        .ok_or_else(|| ValidationDiagnostic::at(node, Code::SnippetDeclaration, "a snippet requires a parameter list"))?;
    let mut names = HashSet::new();
    let mut parameters = Vec::new();
    for parameter in params.named_children(&mut params.walk()).filter(|parameter| parameter.kind() == "identifier") {
        let value = text(parameter, source);
        if reserved_parameter(value) {
            return Err(ValidationDiagnostic::at(parameter, Code::SnippetParameter, "reserved or unsupported snippet parameter"));
        }
        if !names.insert(value.to_string()) {
            return Err(ValidationDiagnostic::at(parameter, Code::SnippetParameterDuplicate, format!("duplicate snippet parameter '{value}'")));
        }
        parameters.push(value.to_string());
    }
    Ok(Snippet { name: name_text.to_string(), parameters, source: node.byte_range() })
}

pub fn collect(model: &mut ComponentModel, root: Node, source: &str, declarations: &HashMap<String, usize>) -> Result<(), ValidationDiagnostic> {
    let Some(client) = root.named_children(&mut root.walk()).find(|child| child.kind() == "client_block") else { return Ok(()); };
    for node in client.named_children(&mut client.walk()).filter(|child| child.kind() == "snippet_declaration") {
        let snippet = declaration(node, source)?;
        if declarations.contains_key(&snippet.name) || model.bindings.contains(&snippet.name) {
            return Err(ValidationDiagnostic::at(node, Code::SnippetConflict, format!("snippet '{}' conflicts with another component binding", snippet.name)));
        }
        model.bindings.insert(snippet.name.clone());
        model.runtime_bindings.insert(snippet.name.clone(), format!("__mateSnippet_{}", snippet.name));
        model.snippets.push(snippet);
    }
    if model.bindings.contains("children") && !model.runtime_bindings.contains_key("children") {
        let private_name = if model.props.iter().any(|prop| prop.name == "children") { "__mateChildren" } else { "__mateValue_children" };
        model.runtime_bindings.insert("children".into(), private_name.into());
    }
    model.uses_snippets = !model.snippets.is_empty();
    validate_tree(root, source, &HashSet::new(), model)?;
    let names = model.snippets.iter().map(|snippet| snippet.name.clone()).collect();
    validate_readonly(root, source, &names, &HashSet::new(), &model.component_tags, "snippet", Code::SnippetReadonly)?;
    for snippet in &model.snippets {
        let node = root.descendant_for_byte_range(snippet.source.start, snippet.source.end).unwrap();
        let parameters = snippet.parameters.iter().cloned().collect();
        for body in content_nodes(node) {
            validate_readonly(body, source, &parameters, &HashSet::new(), &model.component_tags, "snippet parameter", Code::SnippetParameterReadonly)?;
        }
    }
    Ok(())
}

fn validate_tree(node: Node, source: &str, locals: &HashSet<String>, model: &mut ComponentModel) -> Result<(), ValidationDiagnostic> {
    let mut locals = locals.clone();
    locals.extend(scope_names(node, source));
    if let Some(binding) = loop_binding(node, source) {
        if reserved_parameter(&binding) {
            return Err(ValidationDiagnostic::at(node, Code::LoopBinding, "reserved or unsupported template loop binding"));
        }
        locals.insert(binding);
    }
    if node.kind() == "snippet_render" {
        model.uses_snippets = true;
        let call = node.child_by_field_name("call").unwrap();
        let function = call.child_by_field_name("function").unwrap();
        let arguments = call.child_by_field_name("arguments")
            .filter(|arguments| arguments.kind() == "arguments")
            .ok_or_else(|| ValidationDiagnostic::at(call, Code::RenderArguments, "snippet render requires an argument list"))?;
        if function.kind() != "identifier" {
            return Err(ValidationDiagnostic::at(function, Code::RenderTarget, "render a snippet binding by name; select complex values in a JavaScript binding"));
        }
        let name = text(function, source);
        if !locals.contains(name) {
            if !model.bindings.contains(name) && !model.import_bindings.contains(name) {
                return Err(ValidationDiagnostic::at(function, Code::RenderUnknown, format!("unknown snippet binding '{name}'")));
            }
            if model.non_renderable.contains(name) || model.component_tags.contains_key(name) {
                return Err(ValidationDiagnostic::at(function, Code::RenderNotSnippet, format!("'{name}' is not a snippet value")));
            }
            if let Some(snippet) = model.snippets.iter().find(|snippet| snippet.name == name) {
                let args: Vec<_> = arguments.named_children(&mut arguments.walk()).filter(|arg| arg.kind() != "comment").collect();
                if !args.iter().any(|arg| arg.kind() == "spread_element") && args.len() != snippet.parameters.len() {
                    return Err(ValidationDiagnostic::at(arguments, Code::RenderArity, format!("snippet '{name}' expects {} argument(s), received {}", snippet.parameters.len(), args.len()))
                        .with_repair(super::diagnostics::RepairContext::RenderArity {
                            name: name.to_string(), parameters: snippet.parameters.clone(),
                            actual_count: args.len(), declaration: snippet.source.clone(),
                        }));
                }
            }
        }
    }
    if node.kind() == "call_expression" && !node.parent().is_some_and(|parent| parent.kind() == "snippet_render") {
        if let Some(function) = node.child_by_field_name("function").filter(|function| function.kind() == "identifier") {
            let name = text(function, source);
            if !locals.contains(name) && model.snippets.iter().any(|snippet| snippet.name == name) {
                return Err(ValidationDiagnostic::at(function, Code::SnippetCall, "invoke snippet values with {@render name(...)}"));
            }
        }
    }
    if matches!(node.kind(), "start_tag" | "self_closing_tag") {
        if node.child_by_field_name("tag_name").is_some_and(|name| model.component_tags.contains_key(text(name, source))) {
            let mut explicit_children = None;
            for attribute in node.named_children(&mut node.walk()).filter(|child| child.kind() == "attribute") {
                if let Some(name) = attribute.child_by_field_name("attribute_name") {
                    if text(name, source).starts_with("__mate") {
                        return Err(ValidationDiagnostic::at(name, Code::InputReserved, "the __mate input namespace is reserved"));
                    }
                    if text(name, source) == "children" { explicit_children = Some(name); }
                }
            }
            if node.kind() == "start_tag" && node.parent().is_some_and(|parent| has_content(parent, source)) {
                model.uses_snippets = true;
                if let Some(name) = explicit_children {
                    return Err(ValidationDiagnostic::at(name, Code::ChildrenConflict, "children cannot be supplied both explicitly and as nested content"));
                }
            }
        }
    }
    for child in node.named_children(&mut node.walk()) {
        validate_tree(child, source, &locals, model)?;
    }
    Ok(())
}
