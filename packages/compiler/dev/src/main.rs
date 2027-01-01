use std::fs;
use std::path::Path;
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
}

fn main() -> anyhow::Result<()> {
    let args = Args::parse();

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
        return Ok(());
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

    Ok(())
}
