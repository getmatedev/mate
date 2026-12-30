use mate::try_compile_mate;

#[test]
fn canonical_starter_compiles_without_changing_its_sources() {
    let app = include_str!("../../../mate/templates/default/src/app.mate");
    let counter = include_str!("../../../mate/templates/default/src/counter.mate");
    let output = try_compile_mate(app, "app").unwrap();
    assert!(output.contains("<main class=\"app\">"));
    assert!(output.contains("<m-counter></m-counter>"));
    assert!(try_compile_mate(counter, "counter").unwrap().contains("${this.count}"));
}

#[test]
fn asi_before_root_attributes_keeps_the_tag_boundary() {
    let roots = [
        "<main class=\"app\">Ready</main>",
        "<main class=\"app\"></main>",
        "<main class=\"app\"><p>Ready</p></main>",
        "<main class=\"app\"><div class=\"mesh\"></div></main>",
        "<main class='app'><p>Ready</p></main>",
        "<main class = \"app\" title = 'a > b / c'><p>Ready</p></main>",
        "<main id=\"root\" class=\"app\"><p>Ready</p></main>",
        "<main class=\"app\" hidden><p>Ready</p></main>",
        "<input value=\"a > b / c\"/>",
    ];
    for prefix in ["import { Counter } from './counter.mate'", "let count = 0", "const label = 'Ready'"] {
        for root in roots {
            let source = format!("{prefix}\n\n{root}");
            assert!(try_compile_mate(&source, "asi-root").is_ok(), "{source}");
        }
    }
}

#[test]
fn scanner_still_rejects_malformed_templates_and_keeps_comparison_continuation() {
    assert!(try_compile_mate("let count = 0\n<main class=\"broken></main>", "bad-root").is_err());
    let output = try_compile_mate("let less = 1\n < 2\n<main class=\"app\">{less}</main>", "comparison").unwrap();
    assert!(output.contains("1\n < 2"));
    assert!(output.contains("${this.less}"));
}
