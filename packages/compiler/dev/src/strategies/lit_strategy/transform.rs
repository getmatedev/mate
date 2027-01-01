use crate::compiler::compiler::Compiler;
use super::strategy::{LitComponentStrategy, resolve_shadow_mode};
use super::model::{ComponentModel, Diagnostic, component_tag};
use super::analysis::parse_source;

pub fn transform(source_code: &str, component_name: &str) -> Result<String, Diagnostic> {
  let tree = parse_source(source_code);

  let model = ComponentModel::analyze(tree.root_node(), source_code)?;
  let shadow_mode = resolve_shadow_mode(tree.root_node(), source_code)?;
  let mut compiler = Compiler::new(Box::new(LitComponentStrategy::new(model, shadow_mode)));

  Ok(compiler.compile(tree.root_node(), source_code, &component_tag(component_name)))
}
