//! Pure build-time projection of allowlisted canonical documentation sections.
use serde_json::{json, Value};
use std::collections::BTreeSet;

pub fn extract_section(source: &str, start: &str, end: &str) -> Result<String, String> {
    let normalized = source.replace("\r\n", "\n");
    let lines: Vec<_> = normalized.lines().collect();
    let positions = |marker: &str| -> Vec<usize> {
        lines.iter().enumerate().filter_map(|(index, line)|
            (*line == marker || (marker == "Related:" && line.starts_with("Related:"))).then_some(index)).collect()
    };
    let starts = positions(start);
    let ends = positions(end);
    if start.is_empty() || end.is_empty() || starts.len() != 1 || ends.len() != 1 || starts[0] >= ends[0] {
        return Err(format!("missing, ambiguous or reversed guidance boundaries: {start} -> {end}"));
    }
    Ok(lines[starts[0]..ends[0]].join("\n").trim_end().to_string())
}

fn field<'a>(value: &'a Value, name: &str) -> Result<&'a str, String> {
    value.get(name).and_then(Value::as_str).filter(|value| !value.trim().is_empty())
        .ok_or_else(|| format!("missing guidance field: {name}"))
}

pub fn build_bundle(
    config: &Value, version: &str, development: bool,
    mut read_source: impl FnMut(&str) -> Result<String, String>,
) -> Result<Value, String> {
    if version.is_empty() || !version.chars().all(|value| value.is_ascii_alphanumeric() || matches!(value, '.' | '-' | '+')) {
        return Err("guidance version must be nonempty ASCII without whitespace".into());
    }
    let definitions = config.as_array().filter(|items| !items.is_empty()).ok_or("missing guidance catalog")?;
    let mut ids = BTreeSet::new();
    let mut skills = Vec::new();
    for definition in definitions {
        let id = field(definition, "id")?;
        if !id.chars().all(|value| value.is_ascii_lowercase() || value == '-') || !ids.insert(id) {
            return Err(format!("invalid or duplicate guidance ID: {id}"));
        }
        let title = field(definition, "title")?;
        let description = field(definition, "description")?;
        let sources = definition.get("sources").and_then(Value::as_array).filter(|items| !items.is_empty()).ok_or("missing canonical guidance sources")?;
        let mut sections = Vec::new();
        for source in sources {
            let path = field(source, "path")?;
            if !path.starts_with("vault/docs/") || path.contains(['\\', ':'])
                || path.split('/').any(|part| part.is_empty() || part == "." || part == "..") {
                return Err(format!("guidance source must be a canonical vault/docs path: {path}"));
            }
            sections.push(extract_section(&read_source(path)?, field(source, "start")?, field(source, "end")?)
                .map_err(|error| format!("{path}: {error}"))?);
        }
        skills.push(json!({ "id": id, "title": title, "description": description,
            "sources": sources, "content": format!("{}\n", sections.join("\n\n")) }));
    }
    Ok(json!({ "schemaVersion": 1, "version": version, "development": development, "skills": skills }))
}
