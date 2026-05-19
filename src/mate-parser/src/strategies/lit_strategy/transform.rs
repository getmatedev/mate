use crate::compiler::compiler::Compiler;
use super::strategy::LitComponentStrategy;

pub fn transform(source_code: &str, component_name: &str) -> String {
  let mut parser: tree_sitter::Parser = tree_sitter::Parser::new();
  let language: tree_sitter_language::LanguageFn = tree_sitter_mate::LANGUAGE;
  parser.set_language(&language.into()).expect("Error setting HTML language");

  let tree = parser.parse(source_code, None).expect("Failed to parse");

  let mut compiler = Compiler::new(Box::new(LitComponentStrategy::new()));

  return compiler.compile(tree.root_node(), source_code, component_name);
}
