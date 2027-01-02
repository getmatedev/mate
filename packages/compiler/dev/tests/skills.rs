use mate::{check_mate, skill_catalog, skill_guide};
use serde_json::{json, Value};
use std::{fs, path::Path};

#[path = "../src/skills_bundle.rs"]
mod skills_bundle;

#[test]
fn extraction_is_exact_and_normalizes_platform_line_endings() {
    let source = "# Document\r\n\r\n## First\r\nBody 👋\r\n\r\n## Second\r\nEnd\r\n";
    assert_eq!(skills_bundle::extract_section(source, "## First", "## Second").unwrap(), "## First\nBody 👋");
    for (text, start, end) in [(source, "## Missing", "## Second"),
        (source, "## Second", "## First"), ("## First\n## First\n## Second", "## First", "## Second"),
        ("## First\n## Second\n## Second", "## First", "## Second")] {
        assert!(skills_bundle::extract_section(text, start, end).is_err());
    }
}

#[test]
fn bundle_metadata_is_explicit_and_sources_are_allowlisted() {
    let config = json!([{ "id": "example", "title": "Example", "description": "Example guidance",
        "sources": [{ "path": "vault/docs/example.md", "start": "## Rules", "end": "## Evidence" }] }]);
    let bundle = skills_bundle::build_bundle(&config, "1.2.3-beta.1", false,
        |_| Ok("## Rules\nUse checked facts.\n## Evidence\n".into())).unwrap();
    assert_eq!(bundle["version"], "1.2.3-beta.1");
    assert_eq!(bundle["development"], false);
    assert_eq!(bundle["skills"][0]["content"], "## Rules\nUse checked facts.\n");
    let development = skills_bundle::build_bundle(&config, "0.9.0-beta.5", true,
        |_| Ok("## Rules\nCurrent source\n## Evidence\n".into())).unwrap();
    assert_eq!(development["development"], true);
    for path in ["/secrets.md", "../outside.md", "vault/docs/../outside.md", "vault\\docs\\example.md"] {
        let mut invalid = config.clone();
        invalid[0]["sources"][0]["path"] = json!(path);
        assert!(skills_bundle::build_bundle(&invalid, "1.2.3", false, |_| panic!("invalid source must not be read")).is_err());
    }
    assert!(skills_bundle::build_bundle(&config, "", false, |_| unreachable!()).is_err());
    let duplicate = json!([config[0].clone(), config[0].clone()]);
    assert!(skills_bundle::build_bundle(&duplicate, "1.2.3", false,
        |_| Ok("## Rules\nText\n## Evidence".into())).is_err());
}

#[test]
fn embedded_catalog_and_guides_match_the_canonical_source_sections() {
    let catalog = skill_catalog();
    assert_eq!(catalog.schema_version, 1);
    assert!(!catalog.version.is_empty());
    assert_eq!(catalog.skills.iter().map(|skill| skill.id.as_str()).collect::<Vec<_>>(), ["language", "diagnostics", "graph"]);
    assert_eq!(serde_json::to_value(&catalog).unwrap(), serde_json::to_value(skill_catalog()).unwrap());
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..");
    for summary in catalog.skills {
        let guide = skill_guide(&summary.id).unwrap();
        assert_eq!(guide.version, catalog.version);
        assert_eq!(guide.development, catalog.development);
        assert_eq!(guide.schema_version, 1);
        assert_eq!(guide.skill.title, summary.title);
        assert_eq!(guide.skill.description, summary.description);
        let sections: Vec<_> = guide.skill.sources.iter().map(|section| {
            let source = fs::read_to_string(root.join(&section.path)).unwrap();
            skills_bundle::extract_section(&source, &section.start, &section.end).unwrap()
        }).collect();
        assert_eq!(guide.skill.content, format!("{}\n", sections.join("\n\n")));
        assert!(!guide.skill.content.contains('\r'));
        assert_eq!(serde_json::to_value(&guide).unwrap(), serde_json::to_value(skill_guide(&summary.id).unwrap()).unwrap());
    }
    for id in ["", "Language", "unknown", "../language", "language\0graph"] { assert!(skill_guide(id).is_none()); }
    let mut changed = skill_guide("graph").unwrap();
    changed.skill.content.clear();
    assert!(!skill_guide("graph").unwrap().skill.content.is_empty());
}

#[test]
fn language_examples_pass_real_source_checks_and_all_diagnostic_codes_are_documented() {
    let language = skill_guide("language").unwrap();
    let examples = regex::Regex::new(r"(?s)```mate\n(.*?)\n```").unwrap();
    let mut checked = 0;
    for capture in examples.captures_iter(&language.skill.content) {
        let result = check_mate(&capture[1], None);
        assert!(result.ok, "{}\n{}", &capture[1], serde_json::to_string_pretty(&result).unwrap());
        let compiled = mate::try_compile_mate(&capture[1], &format!("skill-example-{checked}"));
        assert!(compiled.is_ok(), "{}\n{compiled:?}", &capture[1]);
        checked += 1;
    }
    assert!(checked >= 5, "language guidance must retain executable examples");
    let diagnostics = skill_guide("diagnostics").unwrap();
    let codes = regex::Regex::new(r#"\"(MATE_[A-Z0-9_]+)\""#).unwrap();
    for capture in codes.captures_iter(include_str!("../src/strategies/lit_strategy/diagnostics.rs")) {
        assert!(diagnostics.skill.content.contains(&capture[1]), "undocumented code: {}", &capture[1]);
    }
    let graph: Value = serde_json::to_value(skill_guide("graph").unwrap()).unwrap();
    assert!(graph["skill"]["content"].as_str().unwrap().contains("renderTarget"));
    assert!(graph["skill"]["content"].as_str().unwrap().contains("cross-file resolution"));
}

struct TestDirectory(std::path::PathBuf);
// A concurrently spawned child can briefly inherit the writable descriptor used
// while copying a fixture executable, producing ETXTBSY on Linux. Keep these
// process/fixture operations serial while the pure guidance tests stay parallel.
static CLI_FIXTURES: std::sync::Mutex<()> = std::sync::Mutex::new(());
impl TestDirectory {
    fn new() -> Self {
        use std::sync::atomic::{AtomicUsize, Ordering};
        static NEXT: AtomicUsize = AtomicUsize::new(0);
        let nonce = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos();
        let path = std::env::temp_dir().join(format!("mate-skills-{}-{nonce}-{}", std::process::id(), NEXT.fetch_add(1, Ordering::Relaxed)));
        fs::create_dir(&path).unwrap();
        Self(path)
    }
}
impl Drop for TestDirectory { fn drop(&mut self) { let _ = fs::remove_dir_all(&self.0); } }

#[test]
fn guidance_cli_is_standalone_offline_and_keeps_its_compiled_identity() {
    use std::process::Command;
    let _guard = CLI_FIXTURES.lock().unwrap();
    let directory = TestDirectory::new();
    let binary = directory.0.join(if cfg!(windows) { "standalone.exe" } else { "standalone" });
    fs::copy(env!("CARGO_BIN_EXE_matec"), &binary).unwrap();
    let config = directory.0.join("mate.config.mjs");
    fs::write(&config, "throw new Error('must not read config')").unwrap();
    let invoke = |args: &[&str]| Command::new(&binary).args(args).current_dir(&directory.0)
        .env("MATE_RELEASE_VERSION", "99.99.99").env("HTTPS_PROXY", "http://127.0.0.1:1").output().unwrap();
    let catalog = invoke(&["--skills", "--json"]);
    assert_eq!(catalog.status.code(), Some(0));
    assert!(catalog.stderr.is_empty());
    assert_eq!(serde_json::from_slice::<Value>(&catalog.stdout).unwrap(), serde_json::to_value(skill_catalog()).unwrap());
    let text = invoke(&["--skills"]);
    assert_eq!(text.status.code(), Some(0));
    assert!(text.stderr.is_empty());
    let text = String::from_utf8(text.stdout).unwrap();
    assert!(text.contains(&skill_catalog().version));
    for id in ["language", "diagnostics", "graph"] {
        assert!(text.contains(id));
        let json = invoke(&["--skill", id, "--json"]);
        assert_eq!(json.status.code(), Some(0));
        assert!(json.stderr.is_empty());
        let expected = skill_guide(id).unwrap();
        assert_eq!(serde_json::from_slice::<Value>(&json.stdout).unwrap(), serde_json::to_value(&expected).unwrap());
        let markdown = invoke(&["--skill", id]);
        assert_eq!(markdown.status.code(), Some(0));
        assert!(markdown.stderr.is_empty());
        let markdown = String::from_utf8(markdown.stdout).unwrap();
        assert!(markdown.contains(&expected.version));
        assert!(markdown.ends_with(&expected.skill.content));
        assert_eq!(markdown.contains("development build"), expected.development);
    }
    assert_eq!(fs::read_to_string(config).unwrap(), "throw new Error('must not read config')");
    assert_eq!(fs::read_dir(&directory.0).unwrap().count(), 2);
}

#[test]
fn guidance_rejects_unknown_ids_and_mixed_operations_without_writes() {
    use std::process::Command;
    let _guard = CLI_FIXTURES.lock().unwrap();
    let directory = TestDirectory::new();
    fs::write(directory.0.join("app.mate"), "<p />").unwrap();
    fs::write(directory.0.join("kept.js"), "keep output").unwrap();
    for flags in [vec![], vec!["--json"], vec!["--skill"], vec!["--skill", ""],
        vec!["--skill", "Language"], vec!["--skill", "../language"], vec!["--skill", "unknown", "--json"],
        vec!["--skills", "app.mate"], vec!["--skill", "graph", "app.mate"],
        vec!["--skills", "--skill", "graph"], vec!["--skills", "--check"], vec!["--skills", "--graph"],
        vec!["--skill", "language", "--manifest"], vec!["--skills", "--output", "kept.js"],
        vec!["--skills", "--exclude", "src"], vec!["--skill", "graph", "--check"]] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).args(&flags).current_dir(&directory.0).output().unwrap();
        assert_eq!(result.status.code(), Some(2), "{flags:?}");
        assert!(result.stdout.is_empty(), "{flags:?}");
        assert!(!result.stderr.is_empty(), "{flags:?}");
    }
    for flag in ["--check", "--graph"] {
        let result = Command::new(env!("CARGO_BIN_EXE_matec")).args(["app.mate", flag, "--json"]).current_dir(&directory.0).output().unwrap();
        assert_eq!(result.status.code(), Some(0));
        assert!(result.stderr.is_empty());
        assert_eq!(serde_json::from_slice::<Value>(&result.stdout).unwrap()["ok"], true);
    }
    assert_eq!(fs::read_to_string(directory.0.join("kept.js")).unwrap(), "keep output");
    assert_eq!(fs::read_to_string(directory.0.join("app.mate")).unwrap(), "<p />");
    assert!(!directory.0.join("app.js").exists());
}
