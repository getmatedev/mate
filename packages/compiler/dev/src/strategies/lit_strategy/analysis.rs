//! Source facts for editor consumers. Parsing never executes component JavaScript.
use std::collections::{HashMap, HashSet};
use std::ops::Range as ByteRange;
use serde::Serialize;
use tree_sitter::Node;
use super::expression::{is_reference, scope_names, text};
use super::model::{ComponentModel, Diagnostic, is_client_declarator, is_props_call};
use super::snippets::{has_content, loop_binding};
use super::strategy::resolve_shadow_mode;

#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord, Serialize)]
pub struct Position { pub line: usize, pub character: usize }

#[derive(Clone, Debug, Serialize)]
pub struct SourceRange { pub start: Position, pub end: Position }

#[derive(Debug, Serialize)]
pub struct Symbol {
    pub name: String,
    pub kind: &'static str,
    pub range: SourceRange,
    pub scope: SourceRange,
    pub parameters: Vec<String>,
    pub renderable: bool,
}

#[derive(Debug, Serialize)]
pub struct Reference {
    pub name: String,
    pub range: SourceRange,
    pub definition: SourceRange,
    pub kind: &'static str,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Import {
    pub name: String,
    pub source: String,
    pub range: SourceRange,
    pub source_range: SourceRange,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RenderSite {
    pub name: String,
    pub range: SourceRange,
    pub target_range: SourceRange,
    pub optional: bool,
    pub argument_count: Option<usize>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Attribute {
    pub name: String,
    pub range: SourceRange,
    pub value_name: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ComponentUse {
    pub name: String,
    pub range: SourceRange,
    pub attributes: Vec<Attribute>,
    pub implicit_children: bool,
}

#[derive(Debug, Serialize)]
pub struct AnalysisDiagnostic { pub message: String, pub range: SourceRange }

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Analysis {
    pub schema_version: u8,
    pub symbols: Vec<Symbol>,
    pub references: Vec<Reference>,
    pub imports: Vec<Import>,
    pub renders: Vec<RenderSite>,
    pub components: Vec<ComponentUse>,
    pub excluded_ranges: Vec<SourceRange>,
    pub diagnostics: Vec<AnalysisDiagnostic>,
}

pub(super) struct SourceMap<'a> { source: &'a str, lines: Vec<usize> }

impl<'a> SourceMap<'a> {
    pub(super) fn new(source: &'a str) -> Self {
        let mut lines = vec![0];
        lines.extend(source.bytes().enumerate().filter_map(|(index, byte)| (byte == b'\n').then_some(index + 1)));
        Self { source, lines }
    }

    fn position(&self, mut byte: usize) -> Position {
        byte = byte.min(self.source.len());
        while !self.source.is_char_boundary(byte) { byte -= 1; }
        let line = self.lines.partition_point(|start| *start <= byte).saturating_sub(1);
        Position { line, character: self.source[self.lines[line]..byte].encode_utf16().count() }
    }

    pub(super) fn range(&self, bytes: ByteRange<usize>) -> SourceRange {
        SourceRange { start: self.position(bytes.start), end: self.position(bytes.end) }
    }

    fn diagnostic(&self, diagnostic: Diagnostic) -> AnalysisDiagnostic {
        let line = diagnostic.line.saturating_sub(1).min(self.lines.len() - 1);
        let mut start = (self.lines[line] + diagnostic.column.saturating_sub(1)).min(self.source.len());
        while !self.source.is_char_boundary(start) { start -= 1; }
        let length = self.source[start..].chars().next().map(char::len_utf8).unwrap_or(0);
        AnalysisDiagnostic { message: diagnostic.message, range: self.range(start..start + length) }
    }
}

struct Collector<'a> {
    map: SourceMap<'a>,
    output: Analysis,
    globals: HashMap<String, usize>,
    declarations: HashSet<(usize, usize)>,
    parameters: HashMap<usize, Vec<usize>>,
    loops: HashMap<usize, usize>,
}

impl<'a> Collector<'a> {
    fn new(source: &'a str) -> Self {
        Self {
            map: SourceMap::new(source), globals: HashMap::new(), declarations: HashSet::new(),
            parameters: HashMap::new(), loops: HashMap::new(),
            output: Analysis { schema_version: 1, symbols: vec![], references: vec![], imports: vec![],
                renders: vec![], components: vec![], excluded_ranges: vec![], diagnostics: vec![] },
        }
    }

    fn symbol(&mut self, name: Node, kind: &'static str, scope: ByteRange<usize>, parameters: Vec<String>) -> Option<usize> {
        if name.is_missing() || name.start_byte() == name.end_byte() { return None; }
        let value = text(name, self.map.source).to_string();
        let index = self.output.symbols.len();
        self.output.symbols.push(Symbol { name: value.clone(), kind, range: self.map.range(name.byte_range()),
            scope: self.map.range(scope), parameters, renderable: kind == "snippet" });
        self.declarations.insert((name.start_byte(), name.end_byte()));
        if !matches!(kind, "parameter" | "local") { self.globals.insert(value, index); }
        Some(index)
    }

    fn collect(&mut self, node: Node) {
        let source = self.map.source;
        let global = 0..source.len();
        if matches!(node.kind(), "string" | "template_string" | "regex" | "comment" | "mustache_comment" | "quoted_attribute_value") {
            self.output.excluded_ranges.push(self.map.range(node.byte_range()));
        }
        if node.kind() == "javascript_block" && !node.has_error() {
            let end = node.parent().map(|parent| {
                parent.named_children(&mut parent.walk()).find(|sibling| sibling.start_byte() >= node.end_byte() && sibling.id() != node.id())
                    .map(|sibling| sibling.start_byte()).unwrap_or(parent.end_byte())
            }).unwrap_or(node.end_byte());
            self.output.excluded_ranges.push(self.map.range(node.start_byte()..end));
        }
        if node.kind() == "snippet_declaration" {
            if let (Some(name), Some(params)) = (node.child_by_field_name("name"), node.child_by_field_name("parameters")) {
                let params: Vec<_> = params.named_children(&mut params.walk())
                    .filter(|param| param.kind() == "identifier" && !param.is_missing()).collect();
                self.symbol(name, "snippet", global.clone(), params.iter().map(|param| text(*param, source).to_string()).collect());
                let indices = params.into_iter().filter_map(|param| self.symbol(param, "parameter", node.byte_range(), vec![])).collect();
                self.parameters.insert(node.id(), indices);
            }
        }
        if node.kind() == "variable_declarator" && is_client_declarator(node) {
            if let Some(name) = node.child_by_field_name("name") {
                if node.child_by_field_name("value").is_some_and(|value| is_props_call(value, source)) {
                    for entry in name.named_children(&mut name.walk()) {
                        let name = match entry.kind() {
                            "shorthand_property_identifier_pattern" => Some(entry),
                            "object_assignment_pattern" => entry.child_by_field_name("left"),
                            _ => None,
                        };
                        if let Some(name) = name { self.symbol(name, "prop", global.clone(), vec![]); }
                    }
                } else if name.kind() == "identifier" {
                    self.symbol(name, "variable", global.clone(), vec![]);
                }
            }
        }
        if node.kind() == "import_statement" {
            if let Some(path) = node.child_by_field_name("source") {
                let module = text(path, source).trim_matches(['\'', '"']);
                for name in import_binding_nodes(node) {
                    self.symbol(name, if module.ends_with(".mate") { "component" } else { "import" }, global.clone(), vec![]);
                    if module.ends_with(".mate") {
                        self.output.imports.push(Import { name: text(name, source).into(), source: module.into(),
                            range: self.map.range(name.byte_range()), source_range: self.map.range(path.byte_range()) });
                    }
                }
            }
        }
        if loop_binding(node, source).is_some() {
            if let Some(start) = node.named_child(0) {
                for binding in start.named_children(&mut start.walk()).filter(|child| child.kind() == "mustache_javascript_variable") {
                    if let Some(name) = binding.child_by_field_name("variable") {
                        if let Some(index) = self.symbol(name, "local", node.byte_range(), vec![]) { self.loops.insert(node.id(), index); }
                    }
                }
            }
        }
        for child in node.named_children(&mut node.walk()) { self.collect(child); }
    }

    fn reference(&mut self, node: Node, index: usize) {
        let symbol = &self.output.symbols[index];
        self.output.references.push(Reference { name: text(node, self.map.source).into(),
            range: self.map.range(node.byte_range()), definition: symbol.range.clone(), kind: symbol.kind });
    }

    fn uses(&mut self, node: Node, environment: &HashMap<String, Option<usize>>) {
        let source = self.map.source;
        let mut scope = environment.clone();
        if node.kind() == "snippet_declaration" {
            if let Some(parameters) = self.parameters.get(&node.id()) {
                for index in parameters { scope.insert(self.output.symbols[*index].name.clone(), Some(*index)); }
            }
        } else {
            for name in scope_names(node, source) { scope.insert(name, None); }
        }
        if node.kind() == "identifier" && is_reference(node) && !self.declarations.contains(&(node.start_byte(), node.end_byte())) {
            if let Some(Some(index)) = scope.get(text(node, source)) { self.reference(node, *index); }
        }
        if node.kind() == "tag_name" {
            if let Some(index) = self.globals.get(text(node, source)).copied() {
                if self.output.symbols[index].kind == "component" { self.reference(node, index); }
            }
        }
        if node.kind() == "snippet_render" {
            if let Some(call) = node.child_by_field_name("call") {
                if let Some(function) = call.child_by_field_name("function") {
                    let name = text(function, source);
                    let count = call.child_by_field_name("arguments").filter(|args| args.kind() == "arguments").and_then(|args| {
                        let args: Vec<_> = args.named_children(&mut args.walk()).filter(|arg| arg.kind() != "comment").collect();
                        (!args.iter().any(|arg| arg.kind() == "spread_element")).then_some(args.len())
                    });
                    self.output.renders.push(RenderSite { name: name.into(), range: self.map.range(node.byte_range()),
                        target_range: self.map.range(function.byte_range()), optional: call.child_by_field_name("optional_chain").is_some(), argument_count: count });
                    if let Some(Some(index)) = scope.get(name) { self.output.symbols[*index].renderable = true; }
                }
            }
        }
        if matches!(node.kind(), "start_tag" | "self_closing_tag") {
            if let Some(tag) = node.child_by_field_name("tag_name") {
                let name = text(tag, source);
                if self.output.imports.iter().any(|import| import.name == name) {
                    let mut attributes = Vec::new();
                    for attribute in node.named_children(&mut node.walk()).filter(|child| child.kind() == "attribute") {
                        if let Some(name) = attribute.child_by_field_name("attribute_name") {
                            let value_name = attribute.child_by_field_name("mustache_statement")
                                .and_then(|statement| statement.named_child(0)).and_then(|expression| expression.named_child(0))
                                .filter(|value| value.kind() == "identifier").map(|value| text(value, source).into());
                            attributes.push(Attribute { name: text(name, source).into(), range: self.map.range(name.byte_range()), value_name });
                        }
                    }
                    self.output.components.push(ComponentUse { name: name.into(), range: self.map.range(node.byte_range()), attributes,
                        implicit_children: node.kind() == "start_tag" && node.parent().is_some_and(|parent| has_content(parent, source)) });
                }
            }
        }
        let mut body_scope = scope.clone();
        if let Some(index) = self.loops.get(&node.id()) { body_scope.insert(self.output.symbols[*index].name.clone(), Some(*index)); }
        for child in node.named_children(&mut node.walk()) {
            self.uses(child, if child.kind() == "mustache_block_for_of_start" { &scope } else { &body_scope });
        }
    }
}

pub(super) fn import_binding_nodes(node: Node) -> Vec<Node> {
    let mut names = Vec::new();
    for clause in node.named_children(&mut node.walk()).filter(|child| child.kind() == "import_clause") {
        for child in clause.named_children(&mut clause.walk()) {
            match child.kind() {
                "identifier" => names.push(child),
                "named_imports" => names.extend(child.named_children(&mut child.walk())
                    .filter(|entry| entry.kind() == "import_specifier")
                    .filter_map(|entry| entry.child_by_field_name("alias").or_else(|| entry.child_by_field_name("name")))),
                "namespace_import" => names.extend(child.named_children(&mut child.walk()).filter(|name| name.kind() == "identifier")),
                _ => {}
            }
        }
    }
    names
}

pub(super) fn parse_source(source: &str) -> tree_sitter::Tree {
    let mut parser = tree_sitter::Parser::new();
    parser.set_language(&tree_sitter_mate::LANGUAGE.into()).expect("Mate grammar must load");
    parser.parse(source, None).expect("Mate parser must return a tree")
}

pub(super) fn source_facts(root: Node, source: &str) -> Analysis {
    let mut collector = Collector::new(source);
    collector.collect(root);
    let globals = collector.globals.iter().map(|(name, index)| (name.clone(), Some(*index))).collect();
    collector.uses(root, &globals);
    collector.output
}

pub fn analyze_mate(source: &str) -> Analysis {
    let tree = parse_source(source);
    let root = tree.root_node();
    let mut output = source_facts(root, source);
    if let Err(error) = ComponentModel::analyze(root, source).and_then(|_| resolve_shadow_mode(root, source)) {
        output.diagnostics.push(SourceMap::new(source).diagnostic(error.into()));
    }
    output
}
