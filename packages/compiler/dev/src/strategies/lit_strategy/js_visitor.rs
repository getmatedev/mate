use tree_sitter::Node;
use crate::traits::js_visitor::JavaScriptVisitor;
use std::collections::HashSet;
use super::expression::{references, rewrite_named, text};
use super::model::{ComponentModel, is_props_call};

pub struct JavaScriptASTVisitor {
  properties: String,
  constructor: String,
  functions: String,
  connected_callback: String,
  updated: String,
  reactive_variables: HashSet<String>,
  imports_code: String,
  model: ComponentModel,
}

impl JavaScriptASTVisitor {
  pub fn new(model: ComponentModel) -> Self {
    Self {
      properties: String::new(),
      constructor: String::new(),
      functions: String::new(),
      connected_callback: String::new(),
      updated: String::new(),
      reactive_variables: model.bindings.clone(),
      imports_code: String::new(),
      model,
    }
  }

  fn collect_dependencies(&self, node: Node, source_code: &str) -> HashSet<String> {
    references(node, source_code, &self.model.bindings)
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

  fn visit_variable_declarator(&mut self, node: Node, source_code: &str) {
    if !node.parent().and_then(|parent| parent.parent())
      .is_some_and(|parent| parent.kind() == "javascript_block") { return; }
    if node.child_by_field_name("value").is_some_and(|value| is_props_call(value, source_code)) {
      self.constructor.push_str("this.__mateDefaults = Object.create(null);\n");
      for prop in &self.model.props {
        let name = &prop.name;
        let runtime_name = self.model.runtime_name(name);
        self.properties.push_str(&format!("{runtime_name}: {{ attribute: false, noAccessor: true }},\n"));
        if let Some(range) = &prop.default {
          let value = node.descendant_for_byte_range(range.start, range.end).unwrap();
          let default = rewrite_named(value, source_code, &self.model.bindings, &self.model.runtime_bindings);
          self.constructor.push_str(&format!("this.__mateDefaults.{name} = {default};\nthis.{runtime_name} = this.__mateDefaults.{name};\n"));
        }
        self.functions.push_str(&format!(
          "get {runtime_name}() {{ return this.__mateProps?.{name}; }}\n\
           set {runtime_name}(value) {{\n\
             const previous = this.{runtime_name};\n\
             this.__mateProps ??= Object.create(null);\n\
             this.__mateProps.{name} = value === undefined ? this.__mateDefaults?.{name} : value;\n\
             this.requestUpdate('{runtime_name}', previous);\n\
           }}\n"
        ));
      }
      return;
    }
    if let (Some(name_node), Some(value_node)) = (node.child_by_field_name("name"), node.child_by_field_name("value")) {
      let source_name = name_node.utf8_text(source_code.as_bytes()).unwrap();
      let variable_name = self.model.runtime_name(source_name).to_string();
      let variable_value = value_node.utf8_text(source_code.as_bytes()).unwrap();
      self.constructor.push_str("this.");

      if value_node.kind() == "await_expression" {
        let function_name = if variable_name.starts_with("__mate") { format!("__mateGet_{source_name}") } else { format!("get{variable_name}") };
        self.constructor.push_str(&format!("{} = {}\n", variable_name, "null"));
        self.functions.push_str(&format!("async {}() {{\n", function_name));
        self.functions.push_str(&format!("this.{} = ", variable_name));

        self.visit_await_expression(value_node, source_code);
        let mut deps: Vec<_> = self.collect_dependencies(value_node, source_code)
          .into_iter().filter(|dependency| dependency != source_name).collect();
        deps.sort();

        for dep in deps {
            let dep = self.model.runtime_name(&dep);
            self.updated.push_str(&format!("if (changedProperties.has('{}')) {{\n", dep));
            self.updated.push_str(&format!("this.{}();\n", function_name));
            self.updated.push_str("}\n");
        }

        self.functions.push_str("\n}\n");
        self.connected_callback.push_str(&format!("this.{}()\n", function_name));
      } else {
        self.constructor.push_str(&format!("{} = {}\n", variable_name, rewrite_named(value_node, source_code, &self.model.bindings, &self.model.runtime_bindings)));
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
                "null" | "undefined" => "Object",
                _ => "Object",
              };

              self.reactive_variables.insert(source_name.to_string());
              self.properties.push_str(&format!("{}: {{ type: {}, attribute: false }},\n", variable_name, value_type));
            }
          }
        }
      }
    }
  }

  fn visit_await_expression(&mut self, node: Node, source_code: &str) {
    self.functions.push_str(&rewrite_named(node, source_code, &self.model.bindings, &self.model.runtime_bindings));
  }

  fn visit_import_statement(&mut self, node: Node, source_code: &str) {
    if let Some(source) = node.child_by_field_name("source") {
      let path = text(source, source_code);
      if path.trim_matches(['\'', '"']).ends_with(".mate") {
        self.imports_code.push_str(&format!("import {path};\n"));
        return;
      }
    }
    let import_code = node.utf8_text(source_code.as_bytes()).unwrap();
    self.imports_code.push_str(format!("{};\n", import_code).as_str());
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
      "variable_declarator" => {
        self.visitor.visit_variable_declarator(node, source_code);
        return;
      },
      "import_statement" => self.visitor.visit_import_statement(node, source_code),
      _ => {}
    }

    let mut cursor = node.walk();

    for child in node.children(&mut cursor) {
      self.walk(child, source_code);
    }
  }
}
