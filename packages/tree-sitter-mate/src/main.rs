use std::env;
use std::fs;
use std::path::PathBuf;

fn print_help() {
    println!(
        "tree-sitter-mate\n\nUsage:\n  tree-sitter-mate --version\n  tree-sitter-mate <file.mate>"
    );
}

fn parse_file(path: PathBuf) -> Result<(), String> {
    let source = fs::read_to_string(&path)
        .map_err(|err| format!("failed to read '{}': {}", path.display(), err))?;

    let mut parser = tree_sitter::Parser::new();
    parser
        .set_language(&tree_sitter_mate::LANGUAGE.into())
        .map_err(|err| format!("failed to load mate grammar: {}", err))?;

    let tree = parser
        .parse(&source, None)
        .ok_or_else(|| "parser returned no syntax tree".to_string())?;

    println!("{}", tree.root_node().to_sexp());
    Ok(())
}

fn main() {
    let mut args = env::args().skip(1);
    let command = args.next();

    match command.as_deref() {
        None | Some("--help") | Some("-h") => {
            print_help();
        }
        Some("--version") | Some("-v") | Some("version") => {
            println!("{}", env!("CARGO_PKG_VERSION"));
        }
        Some(file_arg) => {
            if let Err(err) = parse_file(PathBuf::from(file_arg)) {
                eprintln!("{}", err);
                std::process::exit(1);
            }
        }
    }
}
