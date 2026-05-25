use tree_sitter::Node;
use crate::traits::js_visitor::JavaScriptVisitor;
use std::collections::HashSet;

fn format_with_optional_space(kind: &str) -> String {
  let mut result = String::from(kind);
  if kind.chars().count() >= 3 {
      result.push(' ');
  }
  result
}

pub struct JavaScriptASTVisitor {
  properties: String,
  constructor: String,
  functions: String,
  connected_callback: String,
  updated: String,
  reactive_variables: HashSet<String>,
  imports_code: String,
}

impl JavaScriptASTVisitor {
  pub fn new() -> Self {
    Self {
      properties: String::new(),
      constructor: String::new(),
      functions: String::new(),
      connected_callback: String::new(),
      updated: String::new(),
      reactive_variables: HashSet::new(),
      imports_code: String::new(),
    }
  }

  fn collect_dependencies(&self, node: Node, source_code: &str) -> HashSet<String> {
    let mut deps = HashSet::new();
    let mut cursor = node.walk();

    fn visit_recursive<'a>(
        visitor: &JavaScriptASTVisitor,
        node: Node<'a>,
        source_code: &str,
        deps: &mut HashSet<String>,
        cursor: &mut tree_sitter::TreeCursor<'a>,
    ) {
        if node.kind() == "identifier" {
            if let Ok(name) = node.utf8_text(source_code.as_bytes()) {
                if visitor.reactive_variables.contains(name) {
                    deps.insert(name.to_string());
                }
            }
        }

        if cursor.goto_first_child() {
            loop {
                let child = cursor.node();
                visit_recursive(visitor, child, source_code, deps, cursor);
                if !cursor.goto_next_sibling() {
                    break;
                }
            }
            cursor.goto_parent();
        }
    }

    visit_recursive(self, node, source_code, &mut deps, &mut cursor);
    deps
}

}

impl JavaScriptVisitor for JavaScriptASTVisitor {
  fn get_properties(&self) -> &str {
    &self.properties.as_str()
  }

  fn get_reactive_variables(&self) -> &HashSet<String> {
    &self.reactive_variables
  }

  fn get_constructor(&self) -> &str {
    &self.constructor.as_str()
  }

  fn get_functions(&self) -> &str {
    &self.functions.as_str()
  }

  fn get_connected_callback(&self) -> &str {
    &self.connected_callback.as_str()
  }

  fn get_updated(&self) -> &str {
    &self.updated.as_str()
  }

  fn get_imports_code(&self) -> &str {
    &self.imports_code.as_str()
  }

  fn visit_lexical_declaration(&mut self, node: Node, _source_code: &str) {
    if let Some(parent) = node.parent() {
      let parent_kind = parent.kind();

      if parent_kind == "javascript_block" {
        self.constructor.push_str("this.");
      }
    }
  }

  fn visit_variable_declarator(&mut self, node: Node, source_code: &str) {
    if let (Some(name_node), Some(value_node)) = (node.child_by_field_name("name"), node.child_by_field_name("value")) {
      let variable_name =  name_node.utf8_text(source_code.as_bytes()).unwrap();
      let variable_value = value_node.utf8_text(source_code.as_bytes()).unwrap();

      if value_node.kind() == "await_expression" {
        let function_name = format!("get{}", variable_name);
        self.constructor.push_str(&format!("{} = {}\n", variable_name, "null"));
        self.functions.push_str(&format!("async {}() {{\n", function_name));
        self.functions.push_str(&format!("this.{} = ", variable_name));

        self.visit_await_expression(value_node, source_code);
        let deps = self.collect_dependencies(value_node, source_code);

        for dep in deps {
            self.updated.push_str(&format!("if (changedProperties.has('{}')) {{\n", dep));
            self.updated.push_str(&format!("this.{}();\n", function_name));
            self.updated.push_str("}\n");
        }

        self.functions.push_str("\n}\n");
        self.connected_callback.push_str(&format!("this.{}()\n", function_name));
      } else {
        self.constructor.push_str(&format!("{} = {}\n", variable_name, variable_value));
      }

      if let Some(parent) = node.parent() {
        let parent_kind = parent.kind();

        if parent_kind == "lexical_declaration" {
          if let Some(kind) = parent.child_by_field_name("kind") {

            if kind.kind() == "let" {
              let value_type = match variable_value {
                _ if variable_value.parse::<f64>().is_ok() => "Number",
                _ if variable_value.starts_with('"') && variable_value.ends_with('"') => "String",
                _ if variable_value.starts_with('[') && variable_value.ends_with(']') => "Array",
                "null" => "Null",
                "undefined" => "Undefined",
                _ => "Object",
              };

              self.reactive_variables.insert(variable_name.to_string());
              self.properties.push_str(&format!("{}: {{ type: {}, attribute: false }},\n", variable_name, value_type));
            }
          }
        }
      }
    }
  }

  fn visit_await_expression(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "call_expression" => self.visit_call_expression(child, source_code),
        _ => {
          self.functions.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }

  fn visit_call_expression(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "identifier" => self.visit_identifier(child, source_code),
        "arguments" => self.visit_arguments(child, source_code),
        "member_expression" => self.visit_member_expression(child, source_code),
        _ => {
          self.functions.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }

  fn visit_member_expression(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "call_expression" => self.visit_call_expression(child, source_code),
        "property_identifier" => self.visit_property_identifier(child, source_code),
        "identifier" => self.visit_identifier(child, source_code),
        _ => {
          self.functions.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }

  fn visit_template_string(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "string_fragment" => self.visit_string_fragment(child, source_code),
        "template_substitution" => self.visit_template_substitution(child, source_code),
        _ => {
          self.functions.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }

  fn visit_string_fragment(&mut self, node: Node, source_code: &str) {
    let string_fragment = node.utf8_text(source_code.as_bytes()).unwrap();
    self.functions.push_str(string_fragment);
  }

  fn visit_string(&mut self, node: Node, source_code: &str) {
    let string_value = node.utf8_text(source_code.as_bytes()).unwrap();
    self.functions.push_str(string_value);
  }

  fn visit_template_substitution(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "identifier" => self.visit_identifier(child, source_code),
        _ => {
          self.functions.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }

  fn visit_identifier(&mut self, node: Node, source_code: &str) {
    let identifier = node.utf8_text(source_code.as_bytes()).unwrap();

    if self.properties.contains(identifier) {
      self.functions.push_str(&format!("this.{}", identifier));
    } else {
      self.functions.push_str(identifier);
    }
  }

  fn visit_arguments(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "template_string" => self.visit_template_string(child, source_code),
        "arrow_function" => self.visit_arrow_function(child, source_code),
        "string" => self.visit_string(child, source_code),
        _ => {
          self.functions.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }

  fn visit_arrow_function(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        "identifier" => self.visit_identifier(child, source_code),
        "call_expression" => self.visit_call_expression(child, source_code),
        _ => {
          self.functions.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }

  fn visit_property_identifier(&mut self, node: Node, source_code: &str) {
    let property_identifier = node.utf8_text(source_code.as_bytes()).unwrap();
    self.functions.push_str(property_identifier);
  }

  fn visit_import_statement(&mut self, node: Node, source_code: &str) {
    let import_code = node.utf8_text(source_code.as_bytes()).unwrap();
    self.imports_code.push_str(format!("{};\n", import_code).as_str());
  }

  fn visit_import_clause(&mut self, node: Node, source_code: &str) {
    for child in node.children(&mut node.walk()) {
      match child.kind() {
        _ => {
          self.imports_code.push_str(&format_with_optional_space(child.kind()));
        }
      }
    }
  }
}
pub struct JavaScriptWalker {
  visitor: Box<dyn JavaScriptVisitor>,
}

impl JavaScriptWalker {
  pub fn new(visitor: Box<dyn JavaScriptVisitor>) -> Self {
    Self { visitor }
  }

  pub fn get_visitor(&self) -> &dyn JavaScriptVisitor {
    &*self.visitor
  }

  pub fn walk(&mut self, node: Node, source_code: &str) {
    match node.kind() {
      "lexical_declaration" => self.visitor.visit_lexical_declaration(node, source_code),
      "variable_declarator" => self.visitor.visit_variable_declarator(node, source_code),
      "import_statement" => self.visitor.visit_import_statement(node, source_code),
      _ => {}
    }

    let mut cursor = node.walk();

    for child in node.children(&mut cursor) {
      self.walk(child, source_code);
    }
  }
}
