use tree_sitter::Node;
use crate::traits::html_visitor::HtmlVisitor;
use std::collections::{HashMap, HashSet};
use super::expression::rewrite_named;
use super::model::{ComponentModel, is_host_attribute};
use super::snippets::{content_nodes, has_content};

pub struct HtmlASTVisitor {
  html: String,
  reactive_variables: HashSet<String>,
  component_tags: HashMap<String, String>,
  runtime_bindings: HashMap<String, String>,
  snippet_context: bool,
  template_tag: &'static str,
}

impl HtmlASTVisitor {
  pub fn new(model: &ComponentModel) -> Self {
    Self {
      html: String::new(),
      reactive_variables: model.bindings.clone(),
      component_tags: model.component_tags.clone(),
      runtime_bindings: model.runtime_bindings.clone(),
      snippet_context: false,
      template_tag: if model.uses_snippets { "__mateHtml" } else { "html" },
    }
  }

  fn get_node_text<'a>(&self, node: Node, source_code: &'a str) -> &'a str {
    node.utf8_text(source_code.as_bytes()).unwrap_or("")
  }

  pub fn snippet_body(model: &ComponentModel, node: Node, source: &str, parameters: &[String]) -> String {
    let mut visitor = Self::new(model);
    visitor.snippet_context = true;
    for parameter in parameters { visitor.reactive_variables.remove(parameter); }
    for child in content_nodes(node) { visitor.visit_content(child, source); }
    visitor.html
  }

  fn expression(&self, node: Node, source: &str) -> String {
    rewrite_named(node, source, &self.reactive_variables, &self.runtime_bindings)
  }

  fn visit_content(&mut self, node: Node, source: &str) {
    match node.kind() {
      "html_block" | "element" => self.visit_element(node, source),
      "start_tag" => self.visit_start_tag(node, source),
      "end_tag" => self.visit_end_tag(node, source),
      "self_closing_tag" => self.visit_self_closing_tag(node, source),
      "text" => self.visit_text(node, source),
      "mustache_statement" => self.visit_mustache_statement(node, source),
      "mustache_block_if" => self.visit_mustache_block_if(node, source),
      "mustache_block_for_of" => self.visit_mustache_block_for_of(node, source),
      "snippet_render" => self.visit_snippet_render(node, source),
      "comment" | "mustache_comment" => {},
      _ => self.html.push_str(self.get_node_text(node, source)),
    }
  }

  fn visit_snippet_render(&mut self, node: Node, source: &str) {
    let call = node.child_by_field_name("call").unwrap();
    let function = call.child_by_field_name("function").unwrap();
    let arguments = call.child_by_field_name("arguments").unwrap();
    let args = arguments.named_children(&mut arguments.walk()).filter(|arg| arg.kind() != "comment")
      .map(|arg| self.expression(arg, source)).collect::<Vec<_>>().join(", ");
    let receiver = if self.snippet_context { "__mateConsumer" } else { "this" };
    let position = node.start_position();
    let location = serde_json::to_string(&format!("Mate {}:{}: @render {}", position.row + 1, position.column + 1, self.get_node_text(function, source))).unwrap();
    self.html.push_str(&format!("${{__mateSnippetRuntime.invoke({receiver}, {}, () => [{args}], {}, {location})}}",
      self.expression(function, source), call.child_by_field_name("optional_chain").is_some()));
  }

  fn start_tag_with_content(&mut self, node: Node, source: &str, content: Option<&str>) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "tag_name" => self.visit_tag_name(child, source),
        "attribute" => self.visit_attribute(child, source),
        ">" if content.is_some() => self.html.push_str(&format!(
          " .__mateChildren=${{__mateSnippetRuntime.create(this, 0, (__mateConsumer) => {}`{}`)}}>",
          self.template_tag, content.unwrap())),
        _ => self.html.push_str(self.get_node_text(child, source)),
      }
    }
  }

  fn is_component_tag(&self, node: Node, source: &str) -> bool {
    node.child_by_field_name("tag_name")
      .is_some_and(|name| self.component_tags.contains_key(self.get_node_text(name, source)))
  }

  fn is_event_expression(&self, node: Node, source: &str) -> bool {
    let Some(attribute) = node.parent().and_then(|parent| parent.parent()) else { return false; };
    attribute.kind() == "attribute"
      && !attribute.parent().is_some_and(|tag| self.is_component_tag(tag, source))
      && attribute.child_by_field_name("attribute_name").is_some_and(|name| self.get_node_text(name, source).starts_with("on"))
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
      let start = node.named_children(&mut node.walk()).find(|child| child.kind() == "start_tag");
      if let Some(start) = start.filter(|start| self.is_component_tag(*start, source_code) && has_content(node, source_code)) {
        let mut child = Self {
          html: String::new(), reactive_variables: self.reactive_variables.clone(),
          component_tags: self.component_tags.clone(), runtime_bindings: self.runtime_bindings.clone(),
          snippet_context: true, template_tag: self.template_tag,
        };
        for content in content_nodes(node) { child.visit_content(content, source_code); }
        self.start_tag_with_content(start, source_code, Some(&child.html));
        if let Some(end) = node.named_children(&mut node.walk()).find(|child| child.kind() == "end_tag") {
          self.visit_end_tag(end, source_code);
        }
        return;
      }
      for child in node.children(&mut node.walk()) {
          self.visit_content(child, source_code);
      }
    }

    fn visit_attribute(&mut self, node: Node, source_code: &str) {
      let component = node.parent().is_some_and(|tag| self.is_component_tag(tag, source_code));
      let name = node.child_by_field_name("attribute_name").map(|name| self.get_node_text(name, source_code)).unwrap_or("");
      if component && !is_host_attribute(name) {
        let name = if name == "children" { "__mateChildren" } else { name };
        self.html.push_str(&format!(" .{name}="));
        if let Some(value) = node.child_by_field_name("mustache_statement") {
          self.visit_mustache_statement(value, source_code);
        } else if let Some(value) = node.child_by_field_name("quoted_attribute_value") {
          // Let the HTML parser decode entities while Lit commits a string property.
          let raw = self.get_node_text(value, source_code);
          let escaped = raw[..raw.len() - 1].replace('\\', "\\\\").replace('`', "\\`").replace("${", "\\${");
          self.html.push_str(&format!("{escaped}${{''}}{}", &raw[raw.len() - 1..]));
        } else if let Some(value) = node.child_by_field_name("attribute_value") {
          let escaped = self.get_node_text(value, source_code).replace('\\', "\\\\").replace('`', "\\`").replace("${", "\\${");
          self.html.push_str(&format!("\"{escaped}${{''}}\""));
        } else {
          self.html.push_str("${true}");
        }
        return;
      }
      for child in node.children(&mut node.walk()) {
          match child.kind() {
            "attribute_name" => {
              self.html.push_str(" ");
              let name = self.get_node_text(child, source_code);

              if name.starts_with("on") && !component {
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
      self.start_tag_with_content(node, source_code, None);
    }

    fn visit_tag_name(&mut self, node: Node, source_code: &str) {
      let name = self.get_node_text(node, source_code);
      self.html.push_str(self.component_tags.get(name).map(String::as_str).unwrap_or(name));
    }

    fn visit_self_closing_tag(&mut self, node: Node, source_code: &str) {
      let component = self.is_component_tag(node, source_code);
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "tag_name" => {
            self.visit_tag_name(child, source_code);
          },
          "attribute" => {
            self.visit_attribute(child, source_code);
          },
          "/>" if component => {
            let name = self.get_node_text(node.child_by_field_name("tag_name").unwrap(), source_code);
            self.html.push_str(&format!("></{}>", self.component_tags[name]));
          },
          _ => {
            self.html.push_str(self.get_node_text(child, source_code));
          }
        }
      }
    }

    fn visit_text(&mut self, node: Node, source_code: &str) {
      self.html.push_str(&self.get_node_text(node, source_code).replace('\\', "\\\\").replace('`', "\\`"));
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

    fn visit_quoted_attribute_value(&mut self, node: Node, source_code: &str) {
      self.html.push_str(&self.get_node_text(node, source_code).replace('\\', "\\\\").replace('`', "\\`").replace("${", "\\${"));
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
          "mustache_statement" => {
            self.visit_mustache_statement(child, source_code);
          },
          "mustache_block_else" => {
            self.html.push_str("`");
            self.visit_mustache_block_else(child, source_code);
            self.html.push_str(&format!("{}`", self.template_tag));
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
            self.html.push_str(&format!("{}`", self.template_tag));
          },
          "mustache_block_if" => {
            self.visit_mustache_block_if(child, source_code);
          },
          "mustache_block_for_of" => {
            self.visit_mustache_block_for_of(child, source_code);
          },
          _ => {
            self.visit_content(child, source_code);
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
            self.html.push_str(&format!("{}`", self.template_tag));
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
    
    fn visit_mustache_javascript_expression(&mut self, node: Node, source_code: &str) {
      let Some(expression) = node.named_children(&mut node.walk()).find(|child| child.kind() != "comment") else { return; };
      let event = self.is_event_expression(node, source_code);
      if event && self.snippet_context { self.html.push_str("__mateSnippetRuntime.bind(this, "); }
      if event {
        match expression.kind() {
          "update_expression" | "assignment_expression" | "augmented_assignment_expression" | "call_expression" => self.html.push_str("() => "),
          "unary_expression" => {
            if let Some(argument) = expression.child_by_field_name("argument") {
              if argument.kind() == "identifier" {
                self.html.push_str(&format!("() => {} = ", self.expression(argument, source_code)));
              }
            }
          }
          _ => {}
        }
      }
      self.html.push_str(&self.expression(expression, source_code));
      if event && self.snippet_context { self.html.push(')'); }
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
            self.visit_content(child, source_code);
          }
        }
      }
    }

    fn visit_mustache_else_if_open_block(&mut self, node: Node, source_code: &str) {
      self.html.push_str(" : ");
    }

    fn visit_mustache_block_for_of(&mut self, node: Node, source_code: &str) {
      let outer_bindings = self.reactive_variables.clone();
      for child in node.children(&mut node.walk()) {
        match child.kind() {
          "mustache_block_for_of_start" => {
            self.visit_mustache_block_for_of_start(child, source_code);
            for variable in child.named_children(&mut child.walk()) {
              if variable.kind() == "mustache_javascript_variable" {
                self.reactive_variables.remove(self.get_node_text(variable, source_code).trim());
              }
            }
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
            self.visit_content(child, source_code);
          }
        }
      }
      self.reactive_variables = outer_bindings;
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
        format!("this.{}", self.runtime_bindings.get(&iterable_raw).unwrap_or(&iterable_raw))
      } else {
        iterable_raw
      };

      self.html.push_str(&format!("${{{}.map(({}) => {}`", iterable, variable, self.template_tag));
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
      "self_closing_tag" => self.visitor.visit_self_closing_tag(node, source_code),
      "html_block" | "element" => self.visitor.visit_element(node, source_code),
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
