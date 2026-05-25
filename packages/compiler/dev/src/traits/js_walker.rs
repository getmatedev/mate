use tree_sitter::Node;

pub trait JavaScriptWalker {
    fn walk(&mut self, node: Node, source_code: &str);
}
