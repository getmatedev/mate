use tree_sitter::Node;
use std::collections::HashSet;

pub trait JavaScriptVisitor {
  fn get_properties(&self) -> &str;
  fn get_reactive_variables(&self) -> &HashSet<String>;
  fn get_constructor(&self) -> &str;
  fn get_functions(&self) -> &str;
  fn get_connected_callback(&self) -> &str;
  fn get_updated(&self) -> &str;
  fn get_imports_code(&self) -> &str;
  fn visit_lexical_declaration(&mut self, node: Node, source_code: &str);
  fn visit_variable_declarator(&mut self, node: Node, source_code: &str);
  fn visit_await_expression(&mut self, node: Node, source_code: &str);
  fn visit_call_expression(&mut self, node: Node, source_code: &str);
  fn visit_member_expression(&mut self, node: Node, source_code: &str);
  fn visit_template_string(&mut self, node: Node, source_code: &str);
  fn visit_string_fragment(&mut self, node: Node, source_code: &str);
  fn visit_string(&mut self, node: Node, source_code: &str);
  fn visit_template_substitution(&mut self, node: Node, source_code: &str);
  fn visit_identifier(&mut self, node: Node, source_code: &str);
  fn visit_arguments(&mut self, node: Node, source_code: &str);
  fn visit_arrow_function(&mut self, node: Node, source_code: &str);
  fn visit_property_identifier(&mut self, node: Node, source_code: &str);
  fn visit_import_statement(&mut self, node: Node, source_code: &str);
  fn visit_import_clause(&mut self, node: Node, source_code: &str);
}
