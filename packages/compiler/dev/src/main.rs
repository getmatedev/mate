use std::fs;
use std::path::Path;
use std::process::ExitCode;
use clap::Parser;
#[derive(Parser)]
#[command(name = "mate", about = "Compiler for .mate files to Web Components")]
struct Args {
    /// Input .mate file
    input: String,

    /// Output file (manifest defaults to stdout; compilation to a sibling .js file)
    #[arg(short, long)]
    output: Option<String>,

    /// Emit component metadata as JSON instead of compiling JavaScript
    #[arg(long)]
    manifest: bool,

    /// Check one source file without generating or writing JavaScript
    #[arg(long, conflicts_with_all = ["manifest", "output"])]
    check: bool,

    /// Print a structured check report on stdout
    #[arg(long, requires = "check")]
    json: bool,
}

fn main() -> anyhow::Result<ExitCode> {
    let args = Args::parse();

    if args.check {
        let result = match fs::read_to_string(&args.input) {
            Ok(source) => mate::check_mate(&source, Some(&args.input)),
            Err(error) => mate::CheckResult::read_error(&args.input, format!("could not read source: {error}")),
        };
        if args.json {
            println!("{}", serde_json::to_string_pretty(&result)?);
        } else if result.ok {
            println!("{}: OK", args.input);
        } else {
            for diagnostic in &result.diagnostics {
                let location = diagnostic.range.as_ref().map(|range|
                    format!(":{}:{}", range.start.line + 1, range.start.character + 1)).unwrap_or_default();
                eprintln!("{}{location}: {} [{}]: {}", args.input, diagnostic.severity, diagnostic.code, diagnostic.message);
            }
        }
        return Ok(ExitCode::from(result.exit_code()));
    }

    let input_path = Path::new(&args.input);
    
    // If the input file does not exist, return an error
    if !input_path.exists() {
        eprintln!("Error: The input file {} does not exist.", args.input);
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

    let source_code = fs::read_to_string(&args.input)?;
    if args.manifest {
        let manifest = mate::manifest_mate(&source_code, &component_name, Some(&args.input))?;
        let json = serde_json::to_string_pretty(&manifest)?;
        match &args.output {
            Some(output) => fs::write(output, format!("{json}\n"))?,
            None => println!("{json}"),
        }
        return Ok(ExitCode::SUCCESS);
    }

    println!("📄 Input file: {}", args.input);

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
