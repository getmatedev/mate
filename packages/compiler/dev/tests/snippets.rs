use mate::try_compile_mate;

#[test]
fn snippet_declarations_reject_ambiguous_or_reserved_bindings() {
    for source in [
        "{#snippet row()}A{/snippet}{#snippet row()}B{/snippet}<p />",
        "let row = 1\n{#snippet row()}A{/snippet}<p />",
        "let { row } = props()\n{#snippet row()}A{/snippet}<p />",
        "import { row } from './helpers.js'\n{#snippet row()}A{/snippet}<p />",
        "{#snippet row(value, value)}A{/snippet}<p />",
        "{#snippet __mateRow()}A{/snippet}<p />",
        "{#snippet row(__mateConsumer)}A{/snippet}<p />",
        "{#snippet row(props)}A{/snippet}<p />",
    ] {
        let error = try_compile_mate(source, "invalid-snippets").expect_err(source);
        assert!(error.line > 0 && error.column > 0, "{source}: {error}");
    }
}

#[test]
fn snippet_parameters_must_be_valid_strict_mode_bindings() {
    for name in ["eval", "arguments", "await", "yield", "static", "implements"] {
        let source = format!("{{#snippet row({name})}}<p />{{/snippet}}<main />");
        assert!(try_compile_mate(&source, "strict-parameters").is_err(), "{source}");
    }
}

#[test]
fn render_invocations_validate_names_call_shapes_and_known_arity() {
    for (source, message) in [
        ("<p>{@render missing()}</p>", "unknown"),
        ("const row = 1\n<p>{@render row()}</p>", "snippet"),
        ("const row = () => 1\n<p>{@render row()}</p>", "snippet"),
        ("import Card from './card.mate'\n<p>{@render Card()}</p>", "snippet"),
        ("{#snippet row(value)}{value}{/snippet}<p>{@render row()}</p>", "argument"),
        ("{#snippet row(value)}{value}{/snippet}<p>{@render row(1, 2)}</p>", "argument"),
        ("{#snippet row()}A{/snippet}<p>{@render row`hello`}</p>", "argument"),
        ("{#snippet row()}A{/snippet}<p>{row()}</p>", "@render"),
        ("{#snippet row()}A{/snippet}<button onclick={() => row = 1}>A</button>", "read-only"),
    ] {
        let error = try_compile_mate(source, "invalid-render").expect_err(source);
        assert!(error.message.contains(message), "{source}: {error}");
    }
}

#[test]
fn snippet_parameters_are_readonly_inputs_with_lexical_shadowing() {
    for expression in [
        "value++", "value = 2", "value += 2", "() => value++",
        "() => value.name = 'new'", "() => delete value.name",
        "() => ({ value } = {})", "() => [value] = [2]",
    ] {
        let source = format!("{{#snippet row(value)}}<button onclick={{{expression}}}>A</button>{{/snippet}}<p />");
        let error = try_compile_mate(&source, "readonly-snippet").expect_err(&source);
        assert!(error.message.contains("snippet parameter") && error.message.contains("read-only"), "{error}");
    }
    for expression in [
        "value => value++",
        "() => { let value = 1; value++; }",
        "() => { for (let value of [1]) value++; }",
    ] {
        let source = format!("{{#snippet row(value)}}<button onclick={{{expression}}}>A</button>{{/snippet}}<p />");
        assert!(try_compile_mate(&source, "local-snippet").is_ok(), "{source}");
    }
    let source = "let { value } = props()\n{#snippet row(value)}<button onclick={value => value++}>A</button>{/snippet}<p />";
    assert!(try_compile_mate(source, "parameter-shadow").is_ok());
    let captured = "let { value } = props()\n{#snippet row()}<button onclick={value++}>A</button>{/snippet}<p />";
    assert!(try_compile_mate(captured, "captured-prop").unwrap_err().message.contains("prop 'value'"));
}

#[test]
fn implicit_children_cannot_compete_with_an_explicit_input() {
    let source = "import Card from './card.mate'\nlet { children } = props()\n<Card children={children}><p>Nested</p></Card>";
    let error = try_compile_mate(source, "ambiguous-children").unwrap_err();
    assert!(error.message.contains("children"), "{error}");
    let reserved = "import Card from './card.mate'\n<Card __mateChildren={1} />";
    assert!(try_compile_mate(reserved, "private-input").unwrap_err().message.contains("reserved"));
    for body in ["", "  \n  ", "{! comment }"] {
        let source = format!("import Card from './card.mate'\nlet {{ children }} = props()\n<Card children={{children}}>{body}</Card>");
        assert!(try_compile_mate(&source, "explicit-only").is_ok(), "{source}");
    }
}

#[test]
fn snippet_values_are_hoisted_and_can_be_selected_forwarded_or_used_as_defaults() {
    for source in [
        "let { row = local } = props()\n{#snippet local(value)}<p>{value}</p>{/snippet}<main>{@render row(1)}</main>",
        "let flag = true\nlet selected = flag ? first : second\n{#snippet first(value)}{value}{/snippet}{#snippet second(value)}{value}{/snippet}<p>{@render selected(1)}</p>",
        "let { children } = props()\n<p>{@render children?.()}</p>",
        "{#snippet rows(items)}<ul>{#for row of items}{@render row()}{/for}</ul>{/snippet}<p />",
    ] {
        assert!(try_compile_mate(source, "snippet-values").is_ok(), "{source}");
    }
}
