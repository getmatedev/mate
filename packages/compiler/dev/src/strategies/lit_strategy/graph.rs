//! A conservative, read-only binding graph projected from validated source facts.
use std::collections::BTreeMap;
use serde::Serialize;
use sha2::{Digest, Sha256};
use tree_sitter::Node;
use super::analysis::{import_binding_nodes, source_facts, SourceMap, SourceRange};
use super::check::{checked_tree, diagnostic_exit_code, CheckDiagnostic, CheckResult};
use super::expression::text;

#[derive(Debug, Serialize)]
pub struct GraphSource { pub file: Option<String>, pub hash: Option<String> }

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GraphResult {
    pub schema_version: u8,
    pub kind: &'static str,
    pub source: GraphSource,
    pub ok: bool,
    pub graph: Option<ComponentGraph>,
    pub diagnostics: Vec<CheckDiagnostic>,
}

#[derive(Debug, Serialize)]
pub struct ComponentGraph {
    pub hash: String,
    pub nodes: Vec<GraphNode>,
    pub edges: Vec<GraphEdge>,
}

#[derive(Debug, Serialize)]
pub struct GraphNode {
    pub id: String,
    pub name: String,
    pub range: SourceRange,
    #[serde(flatten)]
    pub data: GraphNodeData,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum GraphNodeData {
    Declaration {
        declaration_kind: &'static str,
        scope: SourceRange,
        parameters: Vec<String>,
        renderable: bool,
        import_source: Option<String>,
    },
    Reference,
    RenderCall { target_range: SourceRange, optional: bool, argument_count: Option<usize> },
    ComponentUse { implicit_children: bool },
}

impl GraphNodeData {
    fn rank(&self) -> u8 {
        match self {
            Self::Declaration { .. } => 0,
            Self::Reference => 1,
            Self::RenderCall { .. } => 2,
            Self::ComponentUse { .. } => 3,
        }
    }
}

#[derive(Debug, PartialEq, Eq, PartialOrd, Ord, Serialize)]
pub struct GraphEdge { pub kind: &'static str, pub from: String, pub to: String }

impl GraphResult {
    fn from_check(checked: CheckResult, hash: Option<String>) -> Self {
        Self { schema_version: 1, kind: "graph", source: GraphSource { file: checked.source.file, hash },
            ok: checked.ok, graph: None, diagnostics: checked.diagnostics }
    }

    pub fn read_error(file: &str, message: impl Into<String>) -> Self {
        Self::from_check(CheckResult::read_error(file, message), None)
    }

    pub fn exit_code(&self) -> u8 { diagnostic_exit_code(self.ok, &self.diagnostics) }
}

type RangeKey = (usize, usize, usize, usize);
type SymbolKey = (String, &'static str, RangeKey);

fn range_key(range: &SourceRange) -> RangeKey {
    (range.start.line, range.start.character, range.end.line, range.end.character)
}

fn symbol_key(name: &str, kind: &'static str, range: &SourceRange) -> SymbolKey {
    (name.into(), kind, range_key(range))
}

fn source_hash(source: &str) -> String { format!("sha256:{:x}", Sha256::digest(source.as_bytes())) }

// Preserve authored static specifier text between its delimiters. No import is read.
fn import_sources(node: Node, source: &str, map: &SourceMap, output: &mut BTreeMap<(String, RangeKey), String>) {
    if node.kind() == "import_statement" {
        if let Some(module) = node.child_by_field_name("source") {
            let raw = text(module, source);
            let value = raw.strip_prefix('\'').and_then(|value| value.strip_suffix('\''))
                .or_else(|| raw.strip_prefix('"').and_then(|value| value.strip_suffix('"'))).unwrap_or(raw);
            for name in import_binding_nodes(node) {
                output.insert((text(name, source).into(), range_key(&map.range(name.byte_range()))), value.into());
            }
        }
    }
    for child in node.named_children(&mut node.walk()) { import_sources(child, source, map, output); }
}

struct PendingNode { node: GraphNode, link: Option<(&'static str, SymbolKey)> }

fn project(root: Node, source: &str, source_hash: &str) -> ComponentGraph {
    let facts = source_facts(root, source);
    let mut imports = BTreeMap::new();
    import_sources(root, source, &SourceMap::new(source), &mut imports);
    let reference_targets: BTreeMap<_, _> = facts.references.iter().map(|reference|
        ((reference.name.clone(), range_key(&reference.range)), symbol_key(&reference.name, reference.kind, &reference.definition))).collect();
    let component_targets: BTreeMap<_, _> = facts.imports.iter().map(|import|
        (import.name.clone(), symbol_key(&import.name, "component", &import.range))).collect();
    let mut pending = Vec::new();
    for symbol in &facts.symbols {
        pending.push(PendingNode { node: GraphNode { id: String::new(), name: symbol.name.clone(), range: symbol.range.clone(),
            data: GraphNodeData::Declaration { declaration_kind: symbol.kind, scope: symbol.scope.clone(),
                parameters: symbol.parameters.clone(), renderable: symbol.renderable,
                import_source: imports.get(&(symbol.name.clone(), range_key(&symbol.range))).cloned() } }, link: None });
    }
    for reference in &facts.references {
        pending.push(PendingNode { node: GraphNode { id: String::new(), name: reference.name.clone(),
            range: reference.range.clone(), data: GraphNodeData::Reference },
            link: Some(("references", symbol_key(&reference.name, reference.kind, &reference.definition))) });
    }
    for render in &facts.renders {
        pending.push(PendingNode { node: GraphNode { id: String::new(), name: render.name.clone(), range: render.range.clone(),
            data: GraphNodeData::RenderCall { target_range: render.target_range.clone(), optional: render.optional, argument_count: render.argument_count } },
            link: reference_targets.get(&(render.name.clone(), range_key(&render.target_range))).cloned().map(|target| ("renderTarget", target)) });
    }
    for component in &facts.components {
        pending.push(PendingNode { node: GraphNode { id: String::new(), name: component.name.clone(), range: component.range.clone(),
            data: GraphNodeData::ComponentUse { implicit_children: component.implicit_children } },
            link: component_targets.get(&component.name).cloned().map(|target| ("componentImport", target)) });
    }
    pending.sort_by(|a, b| (range_key(&a.node.range), a.node.data.rank(), &a.node.name)
        .cmp(&(range_key(&b.node.range), b.node.data.rank(), &b.node.name)));
    let mut declarations = BTreeMap::new();
    for (index, pending) in pending.iter_mut().enumerate() {
        pending.node.id = format!("n{index}");
        if let GraphNodeData::Declaration { declaration_kind, .. } = &pending.node.data {
            declarations.insert(symbol_key(&pending.node.name, declaration_kind, &pending.node.range), pending.node.id.clone());
        }
    }
    let mut edges: Vec<_> = pending.iter().filter_map(|pending| {
        let (kind, target) = pending.link.as_ref()?;
        declarations.get(target).map(|to| GraphEdge { kind, from: pending.node.id.clone(), to: to.clone() })
    }).collect();
    edges.sort();
    edges.dedup();
    let nodes: Vec<_> = pending.into_iter().map(|pending| pending.node).collect();
    #[derive(Serialize)]
    struct Facts<'a> { nodes: &'a [GraphNode], edges: &'a [GraphEdge] }
    let serialized = serde_json::to_vec(&Facts { nodes: &nodes, edges: &edges }).expect("source facts are serializable");
    let mut hash = Sha256::new();
    hash.update(b"mate.component-graph.v1\0");
    hash.update(source_hash.as_bytes());
    hash.update(b"\0");
    hash.update(serialized);
    ComponentGraph { hash: format!("sha256:{:x}", hash.finalize()), nodes, edges }
}

pub fn graph_mate(source: &str, file: Option<&str>) -> GraphResult {
    let (checked, tree) = checked_tree(source, file);
    let hash = source_hash(source);
    let mut result = GraphResult::from_check(checked, Some(hash.clone()));
    if let Some(tree) = tree { result.graph = Some(project(tree.root_node(), source, &hash)); }
    result
}

#[cfg(any(target_arch = "wasm32", test))]
pub(crate) fn graph_request_json(request: &str) -> GraphResult {
    #[derive(serde::Deserialize)]
    struct Request { source: String, file: Option<String> }
    match serde_json::from_str::<Request>(request) {
        Ok(request) => graph_mate(&request.source, request.file.as_deref()),
        Err(_) => GraphResult::from_check(CheckResult::failure(None, super::diagnostics::DiagnosticCode::InputRequest,
            "invalid graph request: expected a source string and optional file string", None), None),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn graph_transport_preserves_source_and_rejects_malformed_requests_without_fabricating_hashes() {
        for source in ["<p />", "<p>👋\0</p>", ""] {
            let request = serde_json::json!({ "source": source, "file": "café.mate" }).to_string();
            assert_eq!(serde_json::to_value(graph_request_json(&request)).unwrap(),
                serde_json::to_value(graph_mate(source, Some("café.mate"))).unwrap());
        }
        for request in ["not json", "{}", r#"{"source":null}"#, r#"{"source":"<p />","file":true}"#] {
            let report = graph_request_json(request);
            assert_eq!(report.exit_code(), 2);
            assert!(report.graph.is_none());
            assert!(report.source.hash.is_none());
            assert_eq!(report.diagnostics[0].code, "MATE_INPUT_REQUEST");
        }
    }
}
