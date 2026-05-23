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
}

impl LitGenerator {
  pub fn generate_code(options: LitGeneratorOptions) -> String {
    let class_name = to_pascal_case(options.component_name);
    let component_name = options.component_name;
    let constructor_code = options.constructor;
    let properties_code = options.properties;
    let functions_code = options.functions;
    let html_code = options.html_code;
    let connected_callback = options.connected_callback;
    let updated = options.updated;
    let imports_code = options.imports_code;
    let shadow_mode = options.shadow_mode;
    let shadow_root_code = match shadow_mode {
      "open" => "    static shadowRootOptions = { mode: 'open' };",
      "closed" => "    static shadowRootOptions = { mode: 'closed' };",
      _ => "    createRenderRoot() {\n        return this;\n    }",
    };

    format!(
"import {{ html, LitElement }} from 'lit';
{imports_code}
class {class_name} extends LitElement {{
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
        return html`
            {html_code}
        `;
    }}
}}

customElements.define('{component_name}', {class_name});
          ",
          class_name = class_name,
          component_name = component_name,
          properties_code = properties_code,
          constructor_code = constructor_code,
          functions_code = functions_code,
          html_code = html_code,
          connected_callback = connected_callback,
          updated = updated,
          imports_code = imports_code,
          shadow_root_code = shadow_root_code,
        )
  }
}
