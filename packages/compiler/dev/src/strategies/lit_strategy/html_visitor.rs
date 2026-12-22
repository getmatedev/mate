use tree_sitter::Node;
use crate::traits::html_visitor::HtmlVisitor;
use std::collections::HashSet;

pub struct HtmlASTVisitor {
  html: String,
  reactive_variables: HashSet<String>
}

impl HtmlASTVisitor {
  pub fn new() -> Self {
    Self {
      html: String::new(),
      reactive_variables: HashSet::new(),
    }
  }

  fn get_node_text<'a>(&self, node: Node, source_code: &'a str) -> &'a str {
    node.utf8_text(source_code.as_bytes()).unwrap_or("")
  }

  fn parent_kind(&self, node: Node) -> &str {
    if let Some(parent) = node.parent() {
        return parent.kind();
    } else {
        return "";
    }
  }
}

impl HtmlVisitor for HtmlASTVisitor {
    fn get_html(&self) -> &str {
      &self.html.as_str()
    }

    fn set_reactive_variables(&mut self, reactive_variables: HashSet<String>) {
      self.reactive_variables = reactive_variables;
    }

    fn visit_element(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
          match child.kind() {
            "element" => {
              self.visit_element(child, source_code);
            },
            "start_tag" => {
              self.visit_start_tag(child, source_code);
            },
            "end_tag" => {
              self.visit_end_tag(child, source_code);
            },
            "self_closing_tag" => {
              self.visit_self_closing_tag(child, source_code);
            },
            "text" => {
              self.visit_text(child, source_code);
            },
            "mustache_statement" => {
              self.visit_mustache_statement(child, source_code);
            },
            "mustache_block_for_of" => {
              self.visit_mustache_block_for_of(child, source_code);
            },
            "mustache_block_if" => {
              self.visit_mustache_block_if(child, source_code);
            },
            _ => {
              self.html.push_str(self.get_node_text(child, source_code));
            }
          }
      }
    }

    fn visit_attribute(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
          match child.kind() {
            "attribute_name" => {
              self.html.push_str(" ");
              let name = self.get_node_text(child, source_code);

              if name.starts_with("on") {
                self.html.push_str(&format!("@{}", &name[2..]));
              } else {
                self.visit_attribute_name(child, source_code);
              }
            },
            "mustache_statement" => {
              self.visit_mustache_statement(child, source_code);
            },
            "quoted_attribute_value" => {
              self.visit_quoted_attribute_value(child, source_code);
            },
            _ => {
              self.html.push_str(self.get_node_text(child, source_code));
            }
          }
      }
    }

    fn visit_attribute_name(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_start_tag(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "tag_name" => {
            self.visit_tag_name(child, source_code);
          },
          "attribute" => {
            self.visit_attribute(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_tag_name(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_self_closing_tag(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "tag_name" => {
            self.visit_tag_name(child, source_code);
          },
          "attribute" => {
            self.visit_attribute(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_text(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_end_tag(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "tag_name" => {
            self.visit_tag_name(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_statement(&mut self, node: Node, source_code: &str) {
      self.html.push_str("$");

      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "mustache_javascript_expression" => {
            self.visit_mustache_javascript_expression(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        } 
      }
    }

    fn visit_identifier(&mut self, node: Node, source_code: &str) {
      let identifier = self.get_node_text(node, source_code);
      
      if self.reactive_variables.contains(identifier) {
        self.html.push_str(&format!("this.{}", identifier));
      }
      else {
        self.html.push_str(identifier);
      }
    }

    fn visit_update_expression(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
          match child.kind() {
            "identifier" => {
              self.visit_identifier(child, source_code);
            },
            "update_expression_operator" => {
              self.visit_update_expression_operator(child, source_code);
            },
            _ => {
              self.html.push_str(self.get_node_text(child, source_code));
            }
          }
        }
    }

    fn visit_update_expression_operator(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_quoted_attribute_value(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_mustache_block_if(&mut self, node: Node, source_code: &str) {
      let mut exist_block_else = false;
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "mustache_block_if_start" => {
            self.visit_mustache_block_if_start(child, source_code);
          },
          "element" => {
            self.visit_element(child, source_code);
          },
          "mustache_block_else" => {
            self.html.push_str("`");
            self.visit_mustache_block_else(child, source_code);
            self.html.push_str("html`");
            exist_block_else = true;
          },
          "mustache_block_if_end" => {
            if exist_block_else {
              self.html.push_str("`");
            } else {
              self.html.push_str("` : null");
            }
            
            self.visit_mustache_block_if_end(child, source_code);
          },
          "mustache_block_else_if" => {
            self.html.push_str("`");
            self.visit_mustache_block_else_if(child, source_code);
            self.html.push_str("html`");
          },
          "mustache_block_if" => {
            self.visit_mustache_block_if(child, source_code);
          },
          "mustache_block_for_of" => {
            self.visit_mustache_block_for_of(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_block_if_start(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "mustache_if_open_block" => {
            self.visit_mustache_if_open_block(child, source_code);
          },
          "mustache_javascript_expression" => {
            self.visit_mustache_javascript_expression(child, source_code);
          },
          "mustache_close_block" => {
            self.html.push_str(" ?");
            self.visit_mustache_close_block(child, source_code);
            self.html.push_str("html`");
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_if_open_block(&mut self, node: Node, source_code: &str) {
      self.html.push_str("${");
    }

    fn visit_mustache_close_block(&mut self, node: Node, source_code: &str) {
      self.html.push_str(" ");
    }

    fn visit_mustache_block_if_end(&mut self, node: Node, source_code: &str) {
      self.html.push_str("}");
    }

    fn visit_mustache_block_else(&mut self, node: Node, source_code: &str) {
      self.html.push_str(" : ");
    }
    
    fn visit_unary_expression(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "identifier" => {
            self.visit_identifier(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_javascript_expression(&mut self, node: Node, source_code: &str) {
      let parent_kind = self.parent_kind(node);

      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "identifier" => {
            self.visit_identifier(child, source_code);
          },
          "update_expression" => {
            self.html.push_str("() => ");
            self.visit_update_expression(child, source_code);
          },
          "unary_expression" => {
            if self.parent_kind(node) == "mustache_statement" {
              self.html.push_str("() => ");

              for child in child.children(&mut child.walk()) {
                 match child.kind() {
                   "identifier" => {
                     self.visit_identifier(child, source_code);
                     self.html.push_str(" = ");
                   },
                   _ => {}
                 }
               }
            }

            self.visit_unary_expression(child, source_code);
          },
          "member_expression" => {
            self.visit_member_expression(child, source_code);
          },
          "arrow_function" => {
            self.visit_arrow_function(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_member_expression(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "identifier" => {
            self.visit_identifier(child, source_code);
          },
          "property_identifier" => {
            self.visit_property_identifier(child, source_code);
          },
          "member_expression" => {
            self.visit_member_expression(child, source_code);
          },
          "optional_chain" => {
            self.visit_optional_chain(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_property_identifier(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_arrow_function(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "formal_parameters" => {
            self.visit_formal_parameters(child, source_code);
          },
          "assignment_expression" => {
            self.visit_assignment_expression(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_formal_parameters(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "assignment_expression" => {
            self.visit_assignment_expression(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }
  
    fn visit_assignment_expression(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "identifier" => {
            self.visit_identifier(child, source_code);
          },
          "string" => {
            self.visit_string(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_string(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "string_fragment" => {
            self.visit_string_fragment(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_string_fragment(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_optional_chain(&mut self, node: Node, source_code: &str) {
      self.html.push_str(self.get_node_text(node, source_code));
    }

    fn visit_mustache_block_else_if(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "mustache_else_if_open_block" => {
            self.visit_mustache_else_if_open_block(child, source_code);
          },
          "mustache_javascript_expression" => {
            self.visit_mustache_javascript_expression(child, source_code);
          },
          "mustache_close_block" => {
            self.html.push_str(" ? ");
            self.visit_mustache_close_block(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_else_if_open_block(&mut self, node: Node, source_code: &str) {
      self.html.push_str(" : ");
    }

    fn visit_mustache_block_for_of(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "mustache_block_for_of_start" => {
            self.visit_mustache_block_for_of_start(child, source_code);
          },
          "element" => {
            self.visit_element(child, source_code);
          },
          "mustache_statement" => {
            self.visit_mustache_statement(child, source_code);
          },
          "mustache_block_if" => {
            self.visit_mustache_block_if(child, source_code);
          },
          "mustache_block_for_of" => {
            self.visit_mustache_block_for_of(child, source_code);
          },
          "mustache_block_for_of_end" => {
            self.visit_mustache_block_for_of_end(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_block_for_of_start(&mut self, node: Node, source_code: &str) {
      let mut variable = String::new();
      let mut iterable_raw = String::new();

      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "mustache_javascript_variable" => {
            if let Some(identifier) = child.child_by_field_name("variable") {
              variable = self.get_node_text(identifier, source_code).to_string();
            }
          },
          "mustache_javascript_iterable" => {
            if let Some(identifier) = child.child_by_field_name("iterable") {
              iterable_raw = self.get_node_text(identifier, source_code).to_string();
            }
          },
          _ => {}
        }
      }

      let iterable = if self.reactive_variables.contains(&iterable_raw) {
        format!("this.{}", iterable_raw)
      } else {
        iterable_raw
      };

      self.html.push_str(&format!("${{{}.map(({}) => html`", iterable, variable));
    }

    fn visit_mustache_javascript_variable(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "identifier" => {
            self.html.push_str(self.get_node_text(child, source_code));
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_javascript_iterable(&mut self, node: Node, source_code: &str) {
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "identifier" => {
            self.visit_identifier(child, source_code);
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_mustache_block_for_of_end(&mut self, node: Node, source_code: &str) {
      self.html.push_str("`)}");
    }
  }

pub struct HtmlWalker {
  visitor: Box<dyn HtmlVisitor>,
}

impl HtmlWalker {
  pub fn new(visitor: Box<dyn HtmlVisitor>) -> Self {
    Self { visitor }
  }

  pub fn get_visitor(&self) -> &dyn HtmlVisitor {
    &*self.visitor
  }

  pub fn set_reactive_variables(&mut self, reactive_variables: HashSet<String>) {
    self.visitor.set_reactive_variables(reactive_variables);
  }
  
  pub fn walk(&mut self, node: Node, source_code: &str) {
    match node.kind() {
      "start_tag" => self.visitor.visit_start_tag(node, source_code),
      "element" => self.visitor.visit_element(node, source_code),
      "text" => self.visitor.visit_text(node, source_code),
      "end_tag" => self.visitor.visit_end_tag(node, source_code),
      "mustache_block_if" => self.visitor.visit_mustache_block_if(node, source_code),
      "mustache_block_for_of" => self.visitor.visit_mustache_block_for_of(node, source_code),
      "mustache_statement" => self.visitor.visit_mustache_statement(node, source_code),
      _ => {
        for i in 0..node.child_count() {
          if let Some(child) = node.child(i) {
            self.walk(child, source_code);
          }
        }
      }
    }
  }
}

#[cfg(test)]
mod tests {
  use crate::compile_mate;

  #[test]
  fn nested_counter_interpolation_is_lowered_once() {
    let source = r#"let count = 0
<section class="counter">
  <p class="counter-value">Clicks: <strong>{count}</strong></p>
  <button onclick={count++}>Increment</button>
</section>"#;
    let output = compile_mate(source, "nested-counter");
    assert!(output.contains("<strong>${this.count}</strong>"));
    assert!(output.contains("@click=${() => this.count++}"));
    assert_eq!(output.matches("<strong>").count(), 1);
    assert!(!output.contains("<strong>{count}</strong>"));
  }

  #[test]
  fn nested_conditionals_and_event_bindings_are_lowered() {
    let source = r#"let visible = true
let count = 0
<main><section>{#if visible}<div><button onclick={count++}>{count}</button></div>{/if}</section></main>"#;
    let output = compile_mate(source, "nested-condition");
    assert!(output.contains("this.visible"));
    assert!(output.contains("${this.count}"));
    assert!(output.contains("@click=${() => this.count++}"));
    assert!(!output.contains("{#if visible}"));
    assert_eq!(output.matches("<button").count(), 1);
  }
}
