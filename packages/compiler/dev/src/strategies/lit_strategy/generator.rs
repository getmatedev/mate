pub struct LitGenerator;

fn to_pascal_case(s: &str) -> String {
  s.split('-')
      .map(|word| {
          let mut c = word.chars();
          match c.next() {
              None => String::new(),
              Some(f) => f.to_uppercase().collect::<String>() + c.as_str(),
          }
      })
      .collect()
}

pub struct LitGeneratorOptions<'a> {
  pub component_name: &'a str,
  pub properties: &'a str,
  pub constructor: &'a str,
  pub functions: &'a str,
  pub html_code: &'a str,
  pub connected_callback: &'a str,
  pub updated: &'a str,
  pub imports_code: &'a str,
  pub shadow_mode: &'a str,
  pub snippet_getters: &'a str,
  pub uses_snippets: bool,
}

impl LitGenerator {
  pub fn generate_code(options: LitGeneratorOptions) -> String {
    let class_name = to_pascal_case(options.component_name);
    let component_name = options.component_name;
    let constructor_code = options.constructor;
    let properties_code = options.properties;
    let functions_code = format!("{}{}", options.snippet_getters, options.functions);
    let html_code = options.html_code;
    let connected_callback = options.connected_callback;
    let updated = if options.uses_snippets {
      format!("{}\n       __mateSnippetRuntime.changed(this, changedProperties);", options.updated)
    } else { options.updated.to_string() };
    let imports_code = options.imports_code;
    let shadow_mode = options.shadow_mode;
    let (lit_imports, base_class, runtime, render_code) = if options.uses_snippets {
      ("html as __mateHtml, LitElement as __mateLitElement", "__mateLitElement",
       include_str!("snippet_runtime.js").replace("\r\n", "\n"),
       format!("__mateSnippetRuntime.begin(this);\n        try {{\n            return __mateHtml`\n                {html_code}\n            `;\n        }} finally {{\n            __mateSnippetRuntime.end(this);\n        }}"))
    } else {
      ("html, LitElement", "LitElement", String::new(), format!("return html`\n            {html_code}\n        `;"))
    };
    let shadow_root_code = match shadow_mode {
      "open" => "    static shadowRootOptions = { mode: 'open' };",
      "closed" => "    static shadowRootOptions = { mode: 'closed' };",
      _ => "    createRenderRoot() {\n        return this;\n    }",
    };

    format!(
"import {{ {lit_imports} }} from 'lit';
{imports_code}
{runtime}class {class_name} extends {base_class} {{
{shadow_root_code}

    static get properties() {{
        return {{
            {properties_code}
        }};
    }}

    constructor() {{
        super();
        {constructor_code}
    }}

    connectedCallback() {{
        super.connectedCallback();
        {connected_callback}
    }}

    updated(changedProperties) {{
       {updated}
    }}

    {functions_code}

    render() {{
        {render_code}
    }}
}}

customElements.define('{component_name}', {class_name});
          ",
          class_name = class_name,
          component_name = component_name,
          properties_code = properties_code,
          constructor_code = constructor_code,
          functions_code = functions_code,
          connected_callback = connected_callback,
          updated = updated,
          imports_code = imports_code,
          shadow_root_code = shadow_root_code,
        )
  }
}
