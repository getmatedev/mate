mod skills_bundle;

fn main() {
    use std::{env, fs, path::PathBuf};
    let manifest = PathBuf::from(env::var("CARGO_MANIFEST_DIR").unwrap());
    let root = manifest.join("../../..");
    let docs_root = fs::canonicalize(root.join("vault/docs")).expect("canonical documentation directory");
    let package_path = manifest.join("../package.json");
    println!("cargo:rerun-if-env-changed=MATE_RELEASE_VERSION");
    println!("cargo:rerun-if-changed={}", package_path.display());
    println!("cargo:rerun-if-changed=src/skills.json");
    println!("cargo:rerun-if-changed=src/skills_bundle.rs");
    let package: serde_json::Value = serde_json::from_str(&fs::read_to_string(package_path).unwrap()).unwrap();
    let release = env::var("MATE_RELEASE_VERSION").ok();
    let version = release.as_deref().unwrap_or_else(|| package["version"].as_str().expect("compiler package version"));
    let config = serde_json::from_str(include_str!("skills.json")).expect("guidance source catalog");
    let bundle = skills_bundle::build_bundle(&config, version, release.is_none(), |path| {
        let source_path = root.join(path);
        println!("cargo:rerun-if-changed={}", source_path.display());
        let canonical = fs::canonicalize(&source_path).map_err(|error| error.to_string())?;
        if !canonical.starts_with(&docs_root) { return Err(format!("guidance source escapes vault/docs: {path}")); }
        fs::read_to_string(canonical).map_err(|error| format!("{path}: {error}"))
    }).expect("valid canonical guidance bundle");
    fs::write(PathBuf::from(env::var("OUT_DIR").unwrap()).join("mate-skills.json"), serde_json::to_vec(&bundle).unwrap()).unwrap();
}
