use crate::compiler::compiler::Compiler;
use super::strategy::{LitComponentStrategy, resolve_shadow_mode};
use super::model::{ComponentModel, Diagnostic, component_tag};

pub fn transform(source_code: &str, component_name: &str) -> Result<String, Diagnostic> {
  let mut parser: tree_sitter::Parser = tree_sitter::Parser::new();
  let language: tree_sitter_language::LanguageFn = tree_sitter_mate::LANGUAGE;
  parser.set_language(&language.into()).expect("Error setting HTML language");

  let tree = parser.parse(source_code, None).expect("Failed to parse");

  let model = ComponentModel::analyze(tree.root_node(), source_code)?;
  let shadow_mode = resolve_shadow_mode(tree.root_node(), source_code)?;
  let mut compiler = Compiler::new(Box::new(LitComponentStrategy::new(model, shadow_mode)));

  Ok(compiler.compile(tree.root_node(), source_code, &component_tag(component_name)))
}
