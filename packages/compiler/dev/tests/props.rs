use mate::{compile_mate, try_compile_mate};

#[test]
fn props_are_public_reactive_properties_not_destructuring_assignments() {
    let output = compile_mate(
        "let { label, count = 0, disabled = false } = props()\n<p>{label}: {count} {disabled}</p>",
        "props-child",
    );
    assert!(output.contains("label: { attribute: false"), "{output}");
    assert!(output.contains("get count()"), "{output}");
    assert!(output.contains("${this.label}"), "{output}");
    assert!(output.contains("${this.count}"), "{output}");
    assert!(!output.contains("props()"), "{output}");
    assert!(!output.contains("this.{"), "{output}");
}

#[test]
fn imported_components_use_property_bindings_for_every_input_kind() {
    let output = compile_mate(
        r#"import { Counter as Child } from './counter.mate'
let count = 1
let data = { count: 1 }
<main><Child label="Clicks" count={count + 1} data={data} disabled onChange={() => count++} data-testid="child" /></main>"#,
        "props-parent",
    );
    assert!(output.contains("import './counter.mate';"), "{output}");
    assert!(output.contains("<m-counter .label="), "{output}");
    assert!(output.contains(".count=${this.count + 1}"), "{output}");
    assert!(output.contains(".data=${this.data}"), "{output}");
    assert!(output.contains(".disabled=${true}"), "{output}");
    assert!(output.contains(".onChange=${() => this.count++}"), "{output}");
    assert!(output.contains("data-testid=\"child\""), "{output}");
    assert!(output.contains("</m-counter>"), "{output}");
    assert!(!output.contains("<Child"), "{output}");
}

#[test]
fn expression_references_respect_callback_and_loop_shadowing() {
    let output = compile_mate(
        r#"let { count, items } = props()
<main><p>{items.map(count => count + 1).join(',')}</p>{#for count of items}<p>{count}</p>{/for}<p>{count}</p></main>"#,
        "scoped-props",
    );
    assert!(output.contains("this.items.map(count => count + 1)"), "{output}");
    assert!(output.contains("this.items.map((count) => html`<p>${count}</p>"), "{output}");
    assert!(output.contains("<p>${this.count}</p>"), "{output}");
}

#[test]
fn native_attributes_and_event_mutations_keep_their_behavior() {
    let output = compile_mate(
        "let count = 0\n<button title={count} onclick={count++}>{count}</button>",
        "native-button",
    );
    assert!(output.contains("title=${this.count}"), "{output}");
    assert!(output.contains("@click=${() => this.count++}"), "{output}");
}

#[test]
fn unsupported_declarations_report_source_locations() {
    for declaration in [
        "const { count } = props()",
        "let count = props()",
        "let [count] = props()",
        "let {} = props()",
        "let { count } = props(1)",
        "let { count } = props?.()",
        "let { count } = props`input`",
        "let { count } = props(), other = 0",
        "let { count, count } = props()",
        "let { count: value } = props()",
        "let { nested: { count } } = props()",
        "let { count, ...rest } = props()",
        "let { render } = props()",
        "let { title } = props()",
        "let { __mateProps } = props()",
        "let { count } = props()\nlet count = 0",
        "let count = 0\nlet { count } = props()",
        "import { count } from './helpers.js'\nlet { count } = props()",
        "let { count } = props()\nlet { label } = props()",
        "let make = () => { let { count } = props(); return count; }",
        "let props = () => ({})",
        "let value = props",
        "let value = props() + 1",
        "let { first, second = first } = props()",
        "let { count = later } = props()\nconst later = 1",
        "let { count }: Props = props()",
    ] {
        let source = format!("{declaration}\n<p>Child</p>");
        let error = try_compile_mate(&source, "invalid-props").expect_err(&source);
        assert!(error.line > 0 && error.column > 0, "{source}: {error}");
        assert!(error.to_string().starts_with("Mate "));
    }
}

#[test]
fn assignments_to_props_are_diagnosed_in_templates_and_callbacks() {
    for expression in [
        "count++", "--count", "count = 2", "count += 2", "count ||= 2",
        "() => count++", "() => { count = 2; }", "() => data.value++",
        "() => data['value'] = 3", "() => delete data.value",
        "() => this.count = 2", "() => this['count']++",
        "() => ({ value: count } = data)", "() => [count] = [2]",
        "() => { for (count of [1, 2]) {} }",
        "!count",
    ] {
        let source = format!("let {{ count, data }} = props()\n<button onclick={{{expression}}}>Child</button>");
        let error = try_compile_mate(&source, "readonly-props").expect_err(&source);
        assert!(error.message.contains("read-only"), "{source}: {error}");
    }
    let error = try_compile_mate(
        "let { count } = props()\nconst handler = () => count++\n<p>{count}</p>", "script-write"
    ).unwrap_err();
    assert!(error.message.contains("read-only"));
}

#[test]
fn local_shadowing_does_not_write_or_read_component_props() {
    for expression in [
        "count => count++",
        "({ count }) => count++",
        "(count = 0) => count++",
        "() => { let count = 1; count++; return count; }",
        "() => { if (true) { var count = 1; } count++; }",
        "() => { for (let count of [1, 2]) { count++; } }",
        "() => { try {} catch (count) { count++; } }",
        "() => { switch (1) { case 1: let count = 0; count++; break; } }",
    ] {
        let source = format!("let {{ count }} = props()\n<button onclick={{{expression}}}>Child</button>");
        let output = try_compile_mate(&source, "shadowed-props").unwrap();
        assert!(!output.contains("this.count++"), "{output}");
    }
}

#[test]
fn props_work_in_nested_expressions_and_defaults_capture_earlier_bindings() {
    let output = compile_mate(
        r#"const base = 3
let { count = base + 1, values = [] } = props()
<p>{JSON.stringify({ count, result: values.map(value => value + count) })}</p>"#,
        "expression-props",
    );
    assert!(output.contains("this.__mateDefaults.count = this.base + 1"), "{output}");
    assert!(output.contains("{ count: this.count, result: this.values.map(value => value + this.count) }"), "{output}");
}

#[test]
fn async_state_uses_props_without_rewriting_shadowed_callback_parameters() {
    let output = compile_mate(
        "let { query } = props()\nlet data = await Promise.resolve(query).then(data => data)\n<p>{data}</p>",
        "async-props",
    );
    assert!(output.contains("await Promise.resolve(this.query).then(data => data)"), "{output}");
    assert!(output.contains("changedProperties.has('query')"), "{output}");
    assert!(!output.contains("changedProperties.has('data')"), "{output}");
}

#[test]
fn imported_tags_preserve_nested_children_and_static_text() {
    let output = compile_mate(
        r#"import Card from './card.mate'
<Card label="A &amp; B" class="panel"><Card label='nested'></Card><p>Text</p></Card>"#,
        "nested-imports",
    );
    assert!(output.contains("import './card.mate';"), "{output}");
    assert_eq!(output.matches("<m-card ").count(), 2, "{output}");
    assert_eq!(output.matches("</m-card>").count(), 2, "{output}");
    assert!(output.contains("class=\"panel\""), "{output}");
    assert!(output.contains("<p>Text</p>"), "{output}");
}

#[test]
fn self_closing_imported_component_can_be_the_root() {
    let output = compile_mate(
        "import { Child } from './child.mate'\nlet count = 1\n<Child count={count} />", "root-props"
    );
    assert!(output.contains("<m-child .count=${this.count}></m-child>"), "{output}");
}

#[test]
fn props_in_conditional_text_are_reactive() {
    let output = compile_mate(
        "let { count, label } = props()\n<p>{#if count}{label}{else}{count}{/if}</p>", "conditional-props"
    );
    assert!(output.contains("html`${this.label}`"), "{output}");
    assert!(output.contains("html`${this.count}`"), "{output}");
}

#[test]
fn native_cli_reports_errors_without_overwriting_existing_output() {
    use std::{env, fs, process::Command, time::{SystemTime, UNIX_EPOCH}};
    let nonce = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
    let directory = env::temp_dir().join(format!("mate-props-{}-{nonce}", std::process::id()));
    fs::create_dir(&directory).unwrap();
    let input = directory.join("native-props.mate");
    let output = directory.join("native-props.js");
    let source = "let { count = 7 } = props()\n<p>{count}</p>";
    fs::write(&input, source).unwrap();
    let result = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).output().unwrap();
    assert!(result.status.success(), "{}", String::from_utf8_lossy(&result.stderr));
    assert_eq!(fs::read_to_string(&output).unwrap(), compile_mate(source, "native-props"));
    fs::write(&input, "let { count } = props()\n<button onclick={count++}>Bad</button>").unwrap();
    let failed = Command::new(env!("CARGO_BIN_EXE_matec")).arg(&input).output().unwrap();
    assert!(!failed.status.success());
    assert!(String::from_utf8_lossy(&failed.stderr).contains("read-only"));
    assert_eq!(fs::read_to_string(&output).unwrap(), compile_mate(source, "native-props"));
    fs::remove_dir_all(directory).unwrap();
}
