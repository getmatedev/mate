use tree_sitter::Node;
use crate::traits::strategy::CodeGenerationStrategy;

pub struct Compiler {
  strategy: Box<dyn CodeGenerationStrategy>,
}

impl Compiler {
  pub fn new(strategy: Box<dyn CodeGenerationStrategy>) -> Self {
    Self { strategy }
  }

  pub fn compile(&mut self, node: Node, source_code: &str, component_name: &str) -> String {
    self.strategy.generate_code(node, source_code, component_name)
  }
}
