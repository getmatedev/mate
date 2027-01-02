use std::fs;
use std::path::Path;
use std::process::ExitCode;
use clap::{CommandFactory, Parser};
#[derive(Parser)]
#[command(name = "mate", about = "Compiler for .mate files to Web Components")]
#[command(group(clap::ArgGroup::new("inspection").args(["check", "graph", "repair_plan", "skills", "skill"])))]
struct Args {
    /// Input .mate file (or a directory with --check)
    #[arg(required_unless_present_any = ["skills", "skill"], conflicts_with_all = ["skills", "skill"])]
    input: Option<String>,

    /// Output file (manifest defaults to stdout; compilation to a sibling .js file)
    #[arg(short, long)]
    output: Option<String>,

    /// Emit component metadata as JSON instead of compiling JavaScript
    #[arg(long)]
    manifest: bool,

    /// Check a source file or directory without generating or writing JavaScript
    #[arg(long, conflicts_with_all = ["manifest", "output"])]
    check: bool,

    /// Inspect one source file as a read-only component binding graph (JSON)
    #[arg(long, conflicts_with_all = ["manifest", "output", "exclude"])]
    graph: bool,

    /// Explain read-only repair decisions for the first source diagnostic (JSON)
    #[arg(long, conflicts_with_all = ["manifest", "output", "exclude"])]
    repair_plan: bool,

    /// List offline guidance bundled with this compiler version
    #[arg(long, conflicts_with_all = ["input", "manifest", "output", "exclude"])]
    skills: bool,

    /// Read one bundled guide: language, diagnostics, or graph
    #[arg(long, value_name = "ID", conflicts_with_all = ["input", "manifest", "output", "exclude"])]
    skill: Option<String>,

    /// Print a structured check, graph, repair plan, or guidance report on stdout
    #[arg(long, requires = "inspection")]
    json: bool,

    /// Additional root-relative path to skip in directory checks (repeatable; / separators)
    #[arg(long, requires = "check", value_name = "PATH")]
    exclude: Vec<String>,
}

fn print_file_errors(result: &mate::CheckResult, input: &str) {
    for diagnostic in &result.diagnostics {
        let location = diagnostic.range.as_ref().map(|range|
            format!(":{}:{}", range.start.line + 1, range.start.character + 1)).unwrap_or_default();
        eprintln!("{input}{location}: {} [{}]: {}", diagnostic.severity, diagnostic.code, diagnostic.message);
    }
}

fn main() -> anyhow::Result<ExitCode> {
    let args = Args::parse();

    if args.skills {
        let catalog = mate::skill_catalog();
        if args.json {
            println!("{}", serde_json::to_string_pretty(&catalog)?);
        } else {
            println!("Mate {}{}\n", catalog.version, if catalog.development { " (development build)" } else { "" });
            for skill in catalog.skills { println!("{} — {}\n  {}", skill.id, skill.title, skill.description); }
            println!("\nRead a guide with --skill <id>; add --json for structured output.");
        }
        return Ok(ExitCode::SUCCESS);
    }
    if let Some(id) = args.skill.as_deref() {
        let Some(guide) = mate::skill_guide(id) else {
            Args::command().error(clap::error::ErrorKind::InvalidValue,
                format!("unknown skill {id:?}; choose language, diagnostics, or graph")).exit();
        };
        if args.json {
            println!("{}", serde_json::to_string_pretty(&guide)?);
        } else {
            println!("# {}\n\nMate {}{}\n", guide.skill.title, guide.version,
                if guide.development { " (development build)" } else { "" });
            print!("{}", guide.skill.content);
        }
        return Ok(ExitCode::SUCCESS);
    }
    let input = args.input.as_deref().expect("file operations require an input");

    if args.repair_plan {
        let result = match fs::read_to_string(input) {
            Ok(source) => mate::repair_plan_mate(&source, Some(input)),
            Err(error) => mate::RepairPlanResult::read_error(input, format!("could not read source: {error}")),
        };
        println!("{}", serde_json::to_string_pretty(&result)?);
        return Ok(ExitCode::from(result.exit_code()));
    }

    if args.graph {
        let result = match fs::read_to_string(input) {
            Ok(source) => mate::graph_mate(&source, Some(input)),
            Err(error) => mate::GraphResult::read_error(input, format!("could not read source: {error}")),
        };
        println!("{}", serde_json::to_string_pretty(&result)?);
        return Ok(ExitCode::from(result.exit_code()));
    }

    if args.check {
        if Path::new(input).is_dir() {
            let result = mate::check_project(input, &args.exclude);
            if args.json {
                println!("{}", serde_json::to_string_pretty(&result)?);
            } else {
                let count = result.files.len();
                let label = if count == 1 { "file" } else { "files" };
                if result.ok {
                    println!("{input}: OK ({count} {label} checked)");
                } else {
                    for file in &result.files {
                        let path = Path::new(input).join(file.source.file.as_deref().unwrap_or("."));
                        print_file_errors(file, &path.display().to_string());
                    }
                    for item in &result.diagnostics {
                        let path = if item.path == "." { input.to_string() }
                            else { Path::new(input).join(&item.path).display().to_string() };
                        eprintln!("{path}: {} [{}]: {}", item.diagnostic.severity, item.diagnostic.code, item.diagnostic.message);
                    }
                    let failed = result.files.iter().filter(|file| !file.ok).count();
                    eprintln!("{input}: checked {count} {label}; failed files: {failed}; project errors: {}", result.diagnostics.len());
                }
            }
            return Ok(ExitCode::from(result.exit_code()));
        }
        if !args.exclude.is_empty() {
            Args::command().error(clap::error::ErrorKind::ArgumentConflict,
                "--exclude requires a directory input with --check").exit();
        }
        let result = match fs::read_to_string(input) {
            Ok(source) => mate::check_mate(&source, Some(input)),
            Err(error) => mate::CheckResult::read_error(input, format!("could not read source: {error}")),
        };
        if args.json {
            println!("{}", serde_json::to_string_pretty(&result)?);
        } else if result.ok {
            println!("{input}: OK");
        } else {
            print_file_errors(&result, input);
        }
        return Ok(ExitCode::from(result.exit_code()));
    }

    let input_path = Path::new(input);
    
    // If the input file does not exist, return an error
    if !input_path.exists() {
        eprintln!("Error: The input file {input} does not exist.");
        std::process::exit(1);
    }

    // Extract base name without extension
    let input_stem = input_path.file_stem()
        .expect("Error obtaining the file name")
        .to_str()
        .unwrap();

    // Convert the name to kebab-case for Web Components
    let kebab_case_name = input_stem.replace("_", "-").to_lowercase();
    let component_name = format!("{}", kebab_case_name);

    let source_code = fs::read_to_string(input)?;
    if args.manifest {
        let manifest = mate::manifest_mate(&source_code, &component_name, Some(input))?;
        let json = serde_json::to_string_pretty(&manifest)?;
        match &args.output {
            Some(output) => fs::write(output, format!("{json}\n"))?,
            None => println!("{json}"),
        }
        return Ok(ExitCode::SUCCESS);
    }

    println!("📄 Input file: {input}");

    // Determine the output file
    let output_file = match &args.output {
        Some(o) => o.clone(), // If the user specified it, use that
        None => {
            // Otherwise, use the same directory with `.js` extension
            let mut output_path = input_path.to_path_buf();
            output_path.set_extension("js");
            output_path.to_str().unwrap().to_string()
        }
    };

    // Generate the Web Component code
    let result = mate::try_compile_mate(&source_code, &component_name)?;
    
    
    // Save the output file
    fs::write(&output_file, result)?;

    println!("✅ Web Component generated: {}", output_file);
    println!("📛 Web Component name: <{}></{}>", component_name, component_name);

    Ok(ExitCode::SUCCESS)
}
