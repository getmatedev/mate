use tree_sitter::Node;
use std::collections::HashSet;

pub trait HtmlVisitor {
  fn get_html(&self) -> &str;
  fn set_reactive_variables(&mut self, reactive_variables: HashSet<String>);
  fn visit_element(&mut self, node: Node, source_code: &str);
  fn visit_attribute(&mut self, node: Node, source_code: &str);
  fn visit_start_tag(&mut self, node: Node, source_code: &str);
  fn visit_end_tag(&mut self, node: Node, source_code: &str);
  fn visit_text(&mut self, node: Node, source_code: &str);
  fn visit_self_closing_tag(&mut self, node: Node, source_code: &str);
  fn visit_mustache_statement(&mut self, node: Node, source_code: &str);
  fn visit_quoted_attribute_value(&mut self, node: Node, source_code: &str);
  fn visit_mustache_javascript_expression(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_if(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_if_start(&mut self, node: Node, source_code: &str);
  fn visit_mustache_if_open_block(&mut self, node: Node, source_code: &str);
  fn visit_mustache_close_block(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_if_end(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_else(&mut self, node: Node, source_code: &str);
  fn visit_tag_name(&mut self, node: Node, source_code: &str);
  fn visit_attribute_name(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_else_if(&mut self, node: Node, source_code: &str);
  fn visit_mustache_else_if_open_block(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_for_of(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_for_of_start(&mut self, node: Node, source_code: &str);
  fn visit_mustache_block_for_of_end(&mut self, node: Node, source_code: &str);
}
