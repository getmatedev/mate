use tree_sitter::Node;
use crate::traits::strategy::CodeGenerationStrategy;
use super::generator::LitGenerator;
use super::generator::LitGeneratorOptions;
use super::html_visitor::HtmlASTVisitor;
use super::html_visitor::HtmlWalker;
use super::js_visitor::JavaScriptASTVisitor;
use super::js_visitor::JavaScriptWalker;
use super::model::ComponentModel;

fn resolve_shadow_mode(source_code: &str) -> &'static str {
  let mut selected_mode = "none";

  for segment in source_code.split("mate:shadow=").skip(1) {
    let mode = segment
      .chars()
      .skip_while(|ch| ch.is_whitespace())
      .take_while(|ch| ch.is_ascii_alphabetic())
      .collect::<String>()
      .to_ascii_lowercase();

    match mode.as_str() {
      "open" => selected_mode = "open",
      "closed" => selected_mode = "closed",
      "none" => selected_mode = "none",
      _ => {}
    }
  }

  selected_mode
}

#[cfg(test)]
mod tests {
  use super::resolve_shadow_mode;

  #[test]
  fn component_override_wins_over_project_mode() {
    let source = "<!-- mate:shadow=open -->\n<p>Hello</p>\n<!-- mate:shadow=none -->";
    assert_eq!(resolve_shadow_mode(source), "none");
  }

  #[test]
  fn component_closed_overrides_project_none() {
    let source = "<!-- mate:shadow=none -->\n<section>Hi</section>\n<!-- mate:shadow=closed -->";
    assert_eq!(resolve_shadow_mode(source), "closed");
  }

  #[test]
  fn default_is_none_when_no_mode_is_declared() {
    let source = "<div>No directives</div>";
    assert_eq!(resolve_shadow_mode(source), "none");
  }
}

pub struct LitComponentStrategy {
  js_walker: JavaScriptWalker,
  html_walker: HtmlWalker,
}

impl LitComponentStrategy {
  pub fn new(model: ComponentModel) -> Self {
    Self {
      html_walker: HtmlWalker::new(Box::new(HtmlASTVisitor::new(model.component_tags.clone()))),
      js_walker: JavaScriptWalker::new(Box::new(JavaScriptASTVisitor::new(model))),
    }
  }
}

impl CodeGenerationStrategy for LitComponentStrategy {
    fn visit_tree_javascript(&mut self, node: Node, source_code: &str) {
      match node.kind() {
          "javascript_block" => self.js_walker.walk(node, source_code),
          _ => {
            for i in 0..node.child_count() {
                if let Some(child) = node.child(i) {
                    self.visit_tree_javascript(child, source_code);
                }
            }
        }          
      }
    }
    

    fn visit_tree_html(&mut self, node: Node, source_code: &str) {
      match node.kind() {
          "html_block" => {
            let reactive_variables = self.js_walker.get_visitor().get_reactive_variables().clone();
            self.html_walker.set_reactive_variables(reactive_variables);
            self.html_walker.walk(node, source_code)
          },
          _ => {
              for i in 0..node.child_count() {
                  if let Some(child) = node.child(i) {
                      self.visit_tree_html(child, source_code);
                  }
              }
          }
      }
    }

    fn generate_code(&mut self, node: Node, source_code: &str, component_name: &str) -> String {
        self.visit_tree_javascript(node, source_code);
        self.visit_tree_html(node, source_code);

        let options = LitGeneratorOptions {
          component_name: component_name,
          properties: self.js_walker.get_visitor().get_properties(),
          constructor: self.js_walker.get_visitor().get_constructor(),
          functions: self.js_walker.get_visitor().get_functions(),
          html_code: self.html_walker.get_visitor().get_html(),
          connected_callback: self.js_walker.get_visitor().get_connected_callback(),
          updated: self.js_walker.get_visitor().get_updated(),
          imports_code: self.js_walker.get_visitor().get_imports_code(),
          shadow_mode: resolve_shadow_mode(source_code),
        };

        LitGenerator::generate_code(options)
    }
}
