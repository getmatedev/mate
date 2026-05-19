use tree_sitter::Node;

pub trait CodeGenerationStrategy {
  fn visit_tree_javascript(&mut self, node: Node, source_code: &str);
  fn visit_tree_html(&mut self, node: Node, source_code: &str);
  fn generate_code(&mut self, node: Node, source_code: &str, component_name: &str) -> String;
}
