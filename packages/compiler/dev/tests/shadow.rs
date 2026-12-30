use mate::try_compile_mate;

fn assert_mode(source: &str, expected: &str) {
    let output = try_compile_mate(source, "shadow-check").expect(source);
    if expected == "none" {
        assert!(output.contains("createRenderRoot()"), "{output}");
        assert!(!output.contains("static shadowRootOptions"), "{output}");
    } else {
        assert!(output.contains(&format!("static shadowRootOptions = {{ mode: '{expected}' }};")), "{output}");
        assert!(!output.contains("createRenderRoot()"), "{output}");
    }
}

#[test]
fn project_component_and_default_modes_compile_with_props() {
    let body = "let { label = 'Title' } = props()\n<section>{label}</section>";
    assert_mode(body, "none");
    for project in ["none", "open", "closed"] {
        let prefixed = format!("<!-- mate:shadow={project} -->\n{body}");
        assert_mode(&prefixed, project);
        for component in ["none", "open", "closed"] {
            assert_mode(&format!("<!-- mate:shadow={project} -->\n<!-- mate:shadow={component} -->\n{body}"), component);
            assert_mode(&format!("{prefixed}\n<!-- mate:shadow={component} -->"), component);
        }
    }
    assert_mode(&format!("<!--\n mate:shadow= OPEN \n-->\n{body}"), "open");
}

#[test]
fn directive_lookalikes_are_not_configuration() {
    for source in [
        "const note = 'mate:shadow=closed'\n<p>{note}</p>",
        "const note = '<!-- mate:shadow=closed -->'\n<p>{note}</p>",
        "const note = `<!-- mate:shadow=closed -->`\n<p>{note}</p>",
        "// <!-- mate:shadow=closed -->\n<p>Hello</p>",
        "/* <!-- mate:shadow=closed --> */\n<p>Hello</p>",
        "<p title=\"<!-- mate:shadow=closed -->\">Hello</p>",
        "<p>mate:shadow=closed</p>",
    ] {
        assert_mode(source, "none");
    }
    let source = "<!-- mate:shadow=open -->\nconst note = 'mate:shadow=closed'\n<p>{note}</p>";
    assert_mode(source, "open");
    let output = try_compile_mate(source, "shadow-text").unwrap();
    assert!(output.contains("'mate:shadow=closed'"));
    assert!(!output.contains("<!-- mate:shadow=open -->"));
}

#[test]
fn unsupported_modes_and_unrelated_syntax_errors_stay_diagnostic() {
    let error = try_compile_mate("<!-- mate:shadow=invalid -->\n<p>Hello</p>", "invalid-mode").unwrap_err();
    assert!(error.message.contains("shadow mode"), "{error}");
    assert_eq!((error.line, error.column), (1, 1));
    for source in [
        "<!-- ordinary HTML comment -->\n<p>Hello</p>",
        "<p>First</p>\n<p>Second</p>",
        "<!-- mate:shadow=open -->\n<p>{value + }</p>",
        "<section><!-- mate:shadow=open --><p>Hello</p></section>",
    ] {
        assert!(try_compile_mate(source, "invalid-source").is_err(), "{source}");
    }
}

#[test]
fn authored_directives_preserve_readonly_line_and_column() {
    let body = "let { count } = props()\r\n<button onclick={count++}>Count</button>";
    let prefix = "<!-- mate:shadow=open -->\r\n";
    let error = try_compile_mate(&format!("{prefix}{body}"), "readonly-shadow").unwrap_err();
    let original = try_compile_mate(body, "readonly-shadow").unwrap_err();
    assert!(error.message.contains("read-only"));
    assert_eq!((error.line, error.column), (original.line + 1, original.column));
    let inline = "<!-- mate:shadow=open -->let { count } = props()\n<button onclick={count++}>Count</button>";
    let error = try_compile_mate(inline, "readonly-inline").unwrap_err();
    assert_eq!((error.line, error.column), (original.line, original.column));
}

#[test]
fn native_cli_accepts_directives_and_preserves_output_after_a_real_error() {
    use std::{env, fs, process::Command, time::{SystemTime, UNIX_EPOCH}};
    let nonce = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
    let directory = env::temp_dir().join(format!("mate-shadow-{}-{nonce}", std::process::id()));
    fs::create_dir(&directory).unwrap();
    let input = directory.join("native-shadow.mate");
    let output = directory.join("native-shadow.js");
    let source = "<!-- mate:shadow=open -->\nlet { count = 0 } = props()\n<p>{count}</p>";
    fs::write(&input, source).unwrap();
    let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).output().unwrap();
    assert!(result.status.success(), "{}", String::from_utf8_lossy(&result.stderr));
    let compiled = fs::read_to_string(&output).unwrap();
    assert_eq!(compiled, try_compile_mate(source, "native-shadow").unwrap());
    fs::write(&input, "<!-- mate:shadow=open -->\nlet { count } = props()\n<button onclick={count++}>Bad</button>").unwrap();
    let failed = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).output().unwrap();
    assert!(!failed.status.success());
    assert!(String::from_utf8_lossy(&failed.stderr).contains("Mate 3:"));
    assert!(String::from_utf8_lossy(&failed.stderr).contains("read-only"));
    assert_eq!(fs::read_to_string(&output).unwrap(), compiled);
    fs::remove_dir_all(directory).unwrap();
}
