use tree_sitter::Node;
use crate::traits::strategy::CodeGenerationStrategy;
use super::generator::LitGenerator;
use super::generator::LitGeneratorOptions;
use super::html_visitor::HtmlASTVisitor;
use super::html_visitor::HtmlWalker;
use super::js_visitor::JavaScriptASTVisitor;
use super::js_visitor::JavaScriptWalker;
use super::model::ComponentModel;
use super::diagnostics::{DiagnosticCode as Code, ValidationDiagnostic};

pub fn resolve_shadow_mode(root: Node, source_code: &str) -> Result<&'static str, ValidationDiagnostic> {
  let mut selected_mode = "none";

  for directive in root.named_children(&mut root.walk()) {
    if directive.kind() != "shadow_directive" {
      continue;
    }
    let text = directive.utf8_text(source_code.as_bytes()).unwrap();
    let mode = text.trim_start_matches("<!--").trim_end_matches("-->")
      .trim().trim_start_matches("mate:shadow=").trim().to_ascii_lowercase();

    match mode.as_str() {
      "open" => selected_mode = "open",
      "closed" => selected_mode = "closed",
      "none" => selected_mode = "none",
      _ => return Err(ValidationDiagnostic::at(directive, Code::ShadowMode,
        format!("unsupported shadow mode '{mode}'; expected none, open or closed"))
        .with_repair(super::diagnostics::RepairContext::ShadowMode { actual: mode })),
    }
  }

  Ok(selected_mode)
}

pub struct LitComponentStrategy {
  js_walker: JavaScriptWalker,
  html_walker: HtmlWalker,
  shadow_mode: &'static str,
  model: ComponentModel,
}

impl LitComponentStrategy {
  pub fn new(model: ComponentModel, shadow_mode: &'static str) -> Self {
    Self {
      html_walker: HtmlWalker::new(Box::new(HtmlASTVisitor::new(&model))),
      js_walker: JavaScriptWalker::new(Box::new(JavaScriptASTVisitor::new(model.clone()))),
      shadow_mode,
      model,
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
          "snippet_declaration" => {},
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

        let mut snippet_getters = String::new();
        if self.model.uses_snippets {
            snippet_getters.push_str("__mateRefreshSnippets() { __mateSnippetRuntime.invalidate(this); }\n");
        }
        for snippet in &self.model.snippets {
            let declaration = node.descendant_for_byte_range(snippet.source.start, snippet.source.end).unwrap();
            let body = HtmlASTVisitor::snippet_body(&self.model, declaration, source_code, &snippet.parameters);
            let parameters = if snippet.parameters.is_empty() { String::new() } else { format!(", {}", snippet.parameters.join(", ")) };
            let key = serde_json::to_string(&snippet.name).unwrap();
            let arity_method = format!("__mateSnippetArity_{}", snippet.name);
            let body_method = format!("__mateSnippetBody_{}", snippet.name);
            snippet_getters.push_str(&format!(
                "get {}() {{ return __mateSnippetRuntime.named(this, {key}, () => this.{arity_method}(), (...__mateArgs) => this.{body_method}(...__mateArgs)); }}\n\
                 {arity_method}() {{ return {}; }}\n\
                 {body_method}(__mateConsumer{parameters}) {{ return __mateHtml`{body}`; }}\n",
                self.model.runtime_name(&snippet.name), snippet.parameters.len()));
        }

        let options = LitGeneratorOptions {
          component_name: component_name,
          properties: self.js_walker.get_visitor().get_properties(),
          constructor: self.js_walker.get_visitor().get_constructor(),
          functions: self.js_walker.get_visitor().get_functions(),
          html_code: self.html_walker.get_visitor().get_html(),
          connected_callback: self.js_walker.get_visitor().get_connected_callback(),
          updated: self.js_walker.get_visitor().get_updated(),
          imports_code: self.js_walker.get_visitor().get_imports_code(),
          shadow_mode: self.shadow_mode,
          snippet_getters: &snippet_getters,
          uses_snippets: self.model.uses_snippets,
        };

        LitGenerator::generate_code(options)
    }
}
