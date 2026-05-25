use tree_sitter_web;
use std::fs;
use std::path::Path;
use tree_sitter::Node;
use std::ffi::c_char;
use std::ffi::{CStr, CString};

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

#[no_mangle]
pub extern "C" fn parse_component(component_name: *const c_char, source_code: *const c_char) -> *mut c_char {
    if component_name.is_null() || source_code.is_null() {
        return std::ptr::null_mut(); // Retornar un puntero nulo si los datos de entrada no son válidos
    }
    
    let mut parser: tree_sitter::Parser = tree_sitter::Parser::new();
    let language: tree_sitter_language::LanguageFn = tree_sitter_web::LANGUAGE;

    parser
        .set_language(&language.into())
        .expect("Error al cargar el lenguaje para el parser");

    // Convertir el puntero source_code a una cadena de Rust
    let source_code_str = unsafe {
        CStr::from_ptr(source_code).to_str().expect("Error al convertir source_code a str")
    };

    // Parsear el código fuente del componente
    let tree = match parser.parse(source_code_str, None) {
        Some(tree) => tree,
        None => {
            eprintln!("Error al parsear el código fuente");
            return std::ptr::null_mut();
        }
    };

    let root_node = tree.root_node();

    let component_name_str = unsafe {
        CStr::from_ptr(component_name).to_str().expect("Error al convertir component_name a str")
    };

    // Generar el código de LitElement desde el AST
    let cadena_rust = generate_lit_component(root_node, source_code_str.as_bytes(), component_name_str.to_string());

    // Convertir el resultado a CString y devolver el puntero
    let c_result = CString::new(cadena_rust).expect("Error al crear CString");

    c_result.into_raw()
}


fn generate_lit_component(node: Node, source_code: &[u8], component_name: String) -> String {
    let mut constructor_block: String = String::new();
    let mut properties_block: String = String::new();
    let mut functions_block: String = String::new();
    let mut html_block: String = String::new();
    let class_name = to_pascal_case(&component_name);
    let mut properties_names: Vec<String> = Vec::new();

    traverse_ast(node, source_code, &mut html_block, &mut properties_block, &mut constructor_block, &mut functions_block, &mut properties_names);

    return format!(
        "import {{ html, LitElement }} from 'lit';
        
        class {} extends LitElement {{
            static get properties() {{
                return {{
                    {}
                }};
            }}

            constructor() {{
                super();
                {}
            }}

            {}

            render() {{
                return html`
                    {}
                `;
            }}
        }}

        customElements.define('{}', {})
        "
    , class_name, properties_block, constructor_block, functions_block, html_block, component_name, class_name);
}

/// Recorre recursivamente todos los hijos de un nodo, buscando un nodo del tipo especificado.
/// Devuelve el valor del nodo hijo si se encuentra, de lo contrario, devuelve `None`.
/// Recorre recursivamente todos los hijos de un nodo, buscando nodos del tipo especificado.
/// Devuelve un vector con los valores de todos los nodos encontrados.
fn find_all_child_values_by_kind_deep<'a>(
    node: &tree_sitter::Node<'a>,
    source_code: &'a [u8],
    kind_to_find: &str,
) -> Vec<String> {
    let mut results = Vec::new();

    // Verifica si el nodo actual es del tipo que estamos buscando
    if node.kind() == kind_to_find {
        if let Ok(value) = node.utf8_text(source_code) {
            results.push(value.to_string());
        }
    }

    // Recorre recursivamente los hijos del nodo
    let mut cursor = node.walk();
    if cursor.goto_first_child() {
        loop {
            let child = cursor.node();
            // Llama recursivamente a la función en el nodo hijo y agrega los resultados
            results.extend(find_all_child_values_by_kind_deep(&child, source_code, kind_to_find));

            // Avanza al siguiente hermano
            if !cursor.goto_next_sibling() {
                break;
            }
        }
    }

    results
}


fn traverse_ast(node: Node, source_code: &[u8], output: &mut String, properties: &mut String, constructor: &mut String, functions: &mut String, properties_names: &mut Vec<String>) {
    if node.is_named() {
        // println!("Processing node kind: {}", node.kind());
        // println!("Node range: {} - {}", node.start_byte(), node.end_byte());

        // // Intentar imprimir el texto del nodo actual si es posible
        // match node.utf8_text(source_code) {
        //     Ok(text) => println!("Node text: {}", text),
        //     Err(_) => println!("Node does not have valid UTF-8 text"),
        // }

        match node.kind() {
            "program" | "client_block" | "html_block" => {
                let mut cursor = node.walk();
                if cursor.goto_first_child() {
                    loop {
                        traverse_ast(cursor.node(), source_code, output, properties, constructor, functions, properties_names);  // Procesar cada hijo
                        if !cursor.goto_next_sibling() {
                            break;
                        }
                    }
                }
            },
            "javascript_block" => {
                let mut cursor = node.walk();
                if cursor.goto_first_child() {
                    loop {
                        traverse_ast(cursor.node(), source_code, output, properties, constructor, functions, properties_names);  // Procesar cada hijo
                        if !cursor.goto_next_sibling() {
                            break;
                        }
                    }
                }
            },
            "lexical_declaration" => {
                let mut cursor = node.walk();

                if cursor.goto_first_child() {
                    loop {
                        traverse_ast(cursor.node(), source_code, output, properties, constructor, functions, properties_names);  // Procesar cada hijo
                        if !cursor.goto_next_sibling() {
                            break;
                        }
                    }
                }
            },
            "variable_declarator" => {
                if let (Some(name_node), Some(value_node)) = (node.child_by_field_name("name"), node.child_by_field_name("value")) {
                    let variable_name = name_node.utf8_text(source_code).unwrap();
                    let variable_value = value_node.utf8_text(source_code).unwrap();
                    properties_names.push(variable_name.to_string());

                    let value_type = match variable_value {
                        _ if variable_value.parse::<f64>().is_ok() => "Number",
                        _ if variable_value.starts_with('"') && variable_value.ends_with('"') => "String",
                        _ if variable_value.starts_with('[') && variable_value.ends_with(']') => "Array",
                        "null" => "Null",
                        "undefined" => "Undefined",
                        _ => "Object",
                    };

                    properties.push_str(&format!("{}: {{ type: {} }},\n", variable_name, value_type));
                    constructor.push_str(&format!("this.{} = {};\n", variable_name, variable_value));
                }
            },
            "function_declaration" => {
                let function_declaration = &node.utf8_text(source_code).unwrap();
                let mut cleaned = function_declaration.replace("function", "");

                for name in properties_names {
                    if cleaned.contains(name.as_str()) {
                        cleaned = cleaned.replace(name.as_str(), &format!("this.{}", name));
                    }
                }

                functions.push_str(&cleaned);
            },
            "start_tag" | "self_closing_tag" => {
                if let Some(tag_name_node) = node.child_by_field_name("tag_name") {
                    let tag_name = tag_name_node.utf8_text(source_code).unwrap();
                    output.push_str(&format!("<{}", tag_name));

                    if tag_name == "input" {
                        let values = find_all_child_values_by_kind_deep(&node, source_code, "attribute_value");
                        properties.push_str(&format!("{}: {{ type: {} }},\n", values[0], "String"));
                        constructor.push_str(&format!("this.{} = {};\n", values[0], "''"));

                        output.push_str(&format!(
                            r#" @input="${{(event) => this.{} = event.target.value}}""#,
                            values[0]
                        ));
                    }
                }

                for i in 0..node.child_count() {
                    let child  = node.child(i).unwrap();
                    traverse_ast(child, source_code, output, properties, constructor, functions, properties_names);
                }

                if node.kind() == "self_closing_tag" {
                    output.push_str("/>");
                } else {
                    output.push_str(">");
                }
            },
            "end_tag" => {
                let tag_name = node.utf8_text(source_code).unwrap();
                output.push_str(tag_name);
            },
            "element" => {
                let mut cursor = node.walk();

                for child in node.children(&mut cursor) {
                    traverse_ast(child, source_code, output, properties, constructor, functions, properties_names);
                }
            },
            "mustache_statement" => {
                let mut cursor = node.walk();
                println!("Mustache statement: {}", node.utf8_text(source_code).unwrap());

                for child in node.children(&mut cursor) {
                    traverse_ast(child, source_code, output, properties, constructor, functions, properties_names);
                }
            },
            "mustache_helper_invocation" => {
                let mustache_helper_invocation= node.utf8_text(source_code).unwrap();
                println!("Mustache helper invocation: {}", mustache_helper_invocation);
            },
            "mustache_identifier" => {
                let mustache_content = node.utf8_text(source_code).unwrap();
                output.push_str(&format!("${{this.{}}}", mustache_content));

                // ask for the parent node and check if the sibling has a space
                if let Some(parent) = node.parent() {
                    if let Some(next_sibling) = parent.next_sibling() {
                        let end_pos = parent.end_position();
                        let start_pos_new_sibling = next_sibling.start_position();
                    
                        if start_pos_new_sibling.column > end_pos.column || end_pos.row != start_pos_new_sibling.row {
                            output.push_str(" ");
                        }
                    }
                }
            },
           "mustache_block_statement" => {
                let mut cursor = node.walk();
                let mut inside_if_block = false;
                let mut inside_each_block = false;

                for child in node.children(&mut cursor) {
                    match child.kind() {
                        "mustache_block_statement_start" => {                            
                            if let Some(path_node) = child.child_by_field_name("path") {
                                let path = path_node.utf8_text(source_code).unwrap();
                                
                                if path == "if" {
                                    if let Some(argument_node) = child.child_by_field_name("argument") {
                                        let argument = argument_node.utf8_text(source_code).unwrap();
                                        output.push_str(&format!("${{this.{} ? html`", argument));
                                        inside_if_block = true;
                                    }
                                }
                                
                                if path == "each" {
                                    if let Some(argument_node) = child.child_by_field_name("argument") {
                                        let argument = argument_node.utf8_text(source_code).unwrap();
                                        output.push_str(&format!("${{this.{}.map((item) => html`", argument));
                                        inside_each_block = true;
                                    }
                                }
                            }
                        }

                        "element" => {
                            traverse_ast(child, source_code, output, properties, constructor, functions, properties_names);
                        }

                        "mustache_statement" => {
                            for child in child.children(&mut child.walk()) {
                                if child.kind() == "mustache_identifier" {
                                    let mustache_content = child.utf8_text(source_code).unwrap();

                                    if mustache_content == "else" && inside_if_block {
                                        output.push_str("` : html`");
                                    }
                                }
                            }
                        }

                        "mustache_block_statement_end" => {
                            if inside_if_block {
                                output.push_str("`} ");
                                inside_if_block = false;
                            }

                            if inside_each_block {
                                output.push_str("`)} ");
                            }
                        }

                        _ => {
                            traverse_ast(child, source_code, output, properties, constructor, functions, properties_names);
                        }
                    }
                }
            },
            "attribute" => {
                let mut cursor = node.walk();

                if let Some(attribute_name_node) = node.child_by_field_name("attribute_name") {
                    let attribute_name = attribute_name_node.utf8_text(source_code).unwrap();

                    if attribute_name.starts_with("on") {
                        output.push_str(&format!(" @{}=", attribute_name.replace("on", "")));
                    } else {
                        output.push_str(&format!(" {}", attribute_name));
                    }
                }

                if let Some(quoted_attribute_value_node) = node.child_by_field_name("quoted_attribute_value") {
                    let quoted_attribute_value = quoted_attribute_value_node.utf8_text(source_code).unwrap();
                    output.push_str(&format!("={}", quoted_attribute_value));
                }

                for child in node.children(&mut cursor) {
                    if child.kind() == "mustache_statement" {
                        let mut cursor = child.walk();

                        for child in child.children(&mut cursor) {
                            if child.kind() == "mustache_identifier" {
                                let mustache_content = child.utf8_text(source_code).unwrap();
                                output.push_str(&format!(r#""${{() => this.{}()}}""#, mustache_content));
                            }
    
                            if child.kind() == "mustache_helper_invocation" {
                                let mut mustache_helper_invocation = child.utf8_text(source_code).unwrap().to_string();
    
                                for name in &mut *properties_names {
                                    if mustache_helper_invocation.contains(name.as_str()) {
                                        mustache_helper_invocation = mustache_helper_invocation.replace(name.as_str(), &format!("this.{} = this.{}", name, name));
                                    }
                                }
    
                                output.push_str(&format!(r#""${{() => {}}}""#, &mustache_helper_invocation));
                            }
                        }
                    }
                }
            },
            // "attribute_name" => {
            //     let attribute_name = node.utf8_text(source_code).unwrap();

            //     if attribute_name.starts_with("on") {
            //         output.push_str(&format!(" @{}=", attribute_name.replace("on", "")));
            //     } else {
            //         output.push_str(&format!(" {}=", attribute_name));
            //     }
            // },

            // "tag_name" => {
            //     let tag_name = node.utf8_text(source_code).unwrap();

            //     if tag_name == "input" {
            //         if let Some(value) = find_child_value_by_kind(&node, source_code, "attribute_value") {
            //             println!("Found attribute_value: {}", value);
            //         } else {
            //             println!("attribute_value not found");
            //         }
            //     }
            // },

            "text" => {
                let text_content = node.utf8_text(source_code).unwrap();
                output.push_str(text_content);
            },
            _ => {
                println!("Skipping node: {}", node.kind());
            }
        }
    }
}


fn main() -> std::io::Result<()> {
    let components_dir = "./src/components";
    let output_dir = "./src/example/components";

    // Crear el directorio de salida si no existe
    fs::create_dir_all(output_dir)?;

    // Leer todos los archivos en el directorio de componentes
    for entry in fs::read_dir(components_dir)? {
        let entry = entry?;
        let path = entry.path();

        if path.is_file() {
            // Extraer el nombre del archivo (sin la extensión)
            if let Some(file_name) = path.file_stem() {
                let component_name = file_name.to_string_lossy().to_string();
                println!("Parsing component: {}", component_name);

                // Leer el contenido del archivo
                let content = fs::read_to_string(&path)?;

                // Convertir el nombre del componente y el contenido a punteros *const c_char
                let component_name_c = CString::new(component_name.clone()).expect("Error al crear CString");
                let content_c = CString::new(content).expect("Error al crear CString");

                // Parsear el contenido del componente
                let parsed_component = parse_component(component_name_c.as_ptr(), content_c.as_ptr());
                

                // Convertir el puntero *mut c_char de vuelta a un String de Rust
                let parsed_component2 = unsafe {
                    CStr::from_ptr(parsed_component).to_string_lossy().into_owned()
                };

                // Ruta de salida para el archivo generado
                let output_path = Path::new(output_dir).join(format!("{}.js", component_name));

                // Escribir el archivo generado
                fs::write(output_path, parsed_component2)?;

                // Liberar la memoria asociada con el puntero devuelto por parse_component
                
                    free_string(parsed_component);
                
            }
        }
    }

    Ok(())
}


#[no_mangle]
pub extern "C" fn suma(a: i32, b: i32) -> i32 {
    a + b
}

#[no_mangle]
pub extern "C" fn free_string(s: *mut c_char) {
    if !s.is_null() {
        unsafe {
            let _ = CString::from_raw(s); // Esto libera la memoria
        }
    }
}