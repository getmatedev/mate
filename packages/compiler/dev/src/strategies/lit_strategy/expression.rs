use std::collections::{HashMap, HashSet};
use tree_sitter::Node;

pub fn text<'a>(node: Node, source: &'a str) -> &'a str {
    &source[node.byte_range()]
}

pub fn binding_names(node: Node, source: &str, names: &mut HashSet<String>) {
    match node.kind() {
        "identifier" | "shorthand_property_identifier_pattern" => {
            names.insert(text(node, source).to_string());
        }
        "pair_pattern" => {
            if let Some(value) = node.child_by_field_name("value") {
                binding_names(value, source, names);
            }
        }
        "assignment_pattern" | "object_assignment_pattern" => {
            if let Some(left) = node.child_by_field_name("left") {
                binding_names(left, source, names);
            }
        }
        "rest_pattern" | "object_pattern" | "array_pattern" | "formal_parameters" | "snippet_parameters" => {
            for child in node.named_children(&mut node.walk()) {
                binding_names(child, source, names);
            }
        }
        _ => {}
    }
}

fn is_function(node: Node) -> bool {
    matches!(node.kind(), "arrow_function" | "function_expression" | "function_declaration"
        | "generator_function" | "generator_function_declaration" | "method_definition")
}

fn declared_names(node: Node, source: &str, names: &mut HashSet<String>) {
    match node.kind() {
        "lexical_declaration" | "variable_declaration" => {
            for child in node.named_children(&mut node.walk()) {
                if let Some(name) = child.child_by_field_name("name") {
                    binding_names(name, source, names);
                }
            }
        }
        "function_declaration" | "generator_function_declaration" | "class_declaration" => {
            if let Some(name) = node.child_by_field_name("name") {
                binding_names(name, source, names);
            }
        }
        "switch_case" | "switch_default" => {
            for child in node.named_children(&mut node.walk()) {
                declared_names(child, source, names);
            }
        }
        _ => {}
    }
}

fn function_vars(node: Node, source: &str, names: &mut HashSet<String>) {
    if is_function(node) { return; }
    if node.kind() == "variable_declaration" { declared_names(node, source, names); }
    for child in node.named_children(&mut node.walk()) {
        function_vars(child, source, names);
    }
}

/// Names introduced by this lexical scope, not references to component bindings.
pub fn scope_names(node: Node, source: &str) -> HashSet<String> {
    let mut names = HashSet::new();
    if node.kind() == "snippet_declaration" {
        if let Some(parameters) = node.child_by_field_name("parameters") {
            binding_names(parameters, source, &mut names);
        }
    }
    if is_function(node) {
        for field in ["name", "parameter", "parameters"] {
            if let Some(binding) = node.child_by_field_name(field) {
                binding_names(binding, source, &mut names);
            }
        }
        if let Some(body) = node.child_by_field_name("body") {
            function_vars(body, source, &mut names);
        }
    }
    if matches!(node.kind(), "statement_block" | "switch_body") {
        for child in node.named_children(&mut node.walk()) {
            declared_names(child, source, &mut names);
        }
    }
    if node.kind() == "catch_clause" {
        if let Some(parameter) = node.child_by_field_name("parameter") {
            binding_names(parameter, source, &mut names);
        }
    }
    if node.kind() == "for_statement" {
        if let Some(initializer) = node.child_by_field_name("initializer") {
            declared_names(initializer, source, &mut names);
        }
    }
    if node.kind() == "for_in_statement" && node.child_by_field_name("kind").is_some() {
        if let Some(left) = node.child_by_field_name("left") {
            binding_names(left, source, &mut names);
        }
    }
    names
}

pub(crate) fn is_reference(node: Node) -> bool {
    let Some(parent) = node.parent() else { return true; };
    if parent.child_by_field_name("name") == Some(node)
        && matches!(parent.kind(), "variable_declarator" | "function_expression"
            | "function_declaration" | "class" | "class_declaration" | "snippet_declaration") {
        return false;
    }
    if parent.child_by_field_name("parameter") == Some(node) { return false; }
    !matches!(parent.kind(), "formal_parameters" | "snippet_parameters" | "import_clause" | "import_specifier"
        | "namespace_import" | "array_pattern" | "object_pattern" | "rest_pattern")
}

pub fn scoped_bindings(node: Node, source: &str, bindings: &HashSet<String>) -> HashSet<String> {
    let shadowed = scope_names(node, source);
    bindings.difference(&shadowed).cloned().collect()
}

/// Preserve source punctuation and strings, replacing only resolved identifier nodes.
pub fn rewrite_named(node: Node, source: &str, bindings: &HashSet<String>, names: &HashMap<String, String>) -> String {
    let bindings = scoped_bindings(node, source, bindings);
    let value = text(node, source);
    let runtime_name = names.get(value).map(String::as_str).unwrap_or(value);
    if node.kind() == "identifier" && is_reference(node) && bindings.contains(value) {
        return format!("this.{runtime_name}");
    }
    if node.kind() == "shorthand_property_identifier" && bindings.contains(value) {
        return format!("{value}: this.{runtime_name}");
    }
    let mut output = String::new();
    let mut offset = node.start_byte();
    for child in node.named_children(&mut node.walk()) {
        output.push_str(&source[offset..child.start_byte()]);
        output.push_str(&rewrite_named(child, source, &bindings, names));
        offset = child.end_byte();
    }
    output.push_str(&source[offset..node.end_byte()]);
    output
}

pub fn references(node: Node, source: &str, bindings: &HashSet<String>) -> HashSet<String> {
    let bindings = scoped_bindings(node, source, bindings);
    let mut found = HashSet::new();
    if ((node.kind() == "identifier" && is_reference(node))
        || node.kind() == "shorthand_property_identifier") && bindings.contains(text(node, source)) {
        found.insert(text(node, source).to_string());
    }
    for child in node.named_children(&mut node.walk()) {
        found.extend(references(child, source, &bindings));
    }
    found
}
