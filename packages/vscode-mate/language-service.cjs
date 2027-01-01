'use strict';

const compare = (a, b) => a.line - b.line || a.character - b.character;
const contains = (range, point, end = true) => compare(range.start, point) <= 0 && (end ? compare(point, range.end) <= 0 : compare(point, range.end) < 0);
const zero = { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } };
const hostAttributes = new Set(['class', 'style', 'id', 'slot', 'part', 'role', 'title']);
const isHostAttribute = name => hostAttributes.has(name) || name.startsWith('aria-') || name.startsWith('data-');

function offsetAt(source, point) {
  let offset = 0;
  for (let line = 0; line < point.line; line++) {
    const next = source.indexOf('\n', offset);
    if (next < 0) return source.length;
    offset = next + 1;
  }
  return Math.min(source.length, offset + point.character);
}

function visibleSymbols(analysis, point) {
  const visible = new Map();
  for (const symbol of analysis.symbols) {
    if (!contains(symbol.scope, point)) continue;
    const previous = visible.get(symbol.name);
    if (!previous || (compare(symbol.scope.start, previous.scope.start) >= 0 && compare(symbol.scope.end, previous.scope.end) <= 0)) {
      visible.set(symbol.name, symbol);
    }
  }
  return [...visible.values()];
}

function signature(symbol) {
  if (symbol.kind === 'snippet') return `{#snippet ${symbol.name}(${symbol.parameters.join(', ')})}`;
  return `${symbol.kind} ${symbol.name}${symbol.renderable ? ' (used as a snippet)' : ''}${symbol.kind === 'parameter' ? ' (read-only)' : ''}`;
}

function completionRange(position, prefix) {
  return { start: { line: position.line, character: position.character - prefix.length }, end: position };
}

function completions(source, position, analysis, imported) {
  if (analysis.excludedRanges.some(range => contains(range, position))) return [];
  const prefix = source.slice(0, offsetAt(source, position));
  const render = prefix.match(/\{@render\s+([\p{ID_Continue}$]*)$/u);
  const value = prefix.match(/=\s*\{([\p{ID_Continue}$]*)$/u);
  const tag = prefix.match(/<([A-Z][\w$]*)\b([^<>]*)$/s);
  const component = analysis.components.find(component => contains(component.range, position))?.name
    || (tag && analysis.imports.some(item => item.name === tag[1]) ? tag[1] : undefined);
  if (render || (value && component)) {
    const typed = (render || value)[1];
    return visibleSymbols(analysis, position)
      .filter(symbol => symbol.kind !== 'component' && symbol.name.startsWith(typed))
      .map(symbol => ({
        label: symbol.name,
        kind: symbol.kind,
        detail: signature(symbol),
        range: completionRange(position, typed),
        insertText: render && symbol.kind === 'snippet'
          ? `${symbol.name}(${symbol.parameters.map((name, index) => `\${${index + 1}:${name}}`).join(', ')})`
          : symbol.name,
      }));
  }
  if (component && tag) {
    const typed = tag[2].match(/(?:^|\s)([\p{ID_Continue}$]*)$/u)?.[1];
    const target = imported[component];
    if (typed === undefined || !target) return [];
    const call = analysis.components.find(item => item.name === component && contains(item.range, position));
    const supplied = new Set((call?.attributes || []).filter(item => !contains(item.range, position)).map(item => item.name));
    return target.analysis.symbols.filter(symbol => symbol.kind === 'prop' && symbol.name.startsWith(typed)
      && !supplied.has(symbol.name) && !(symbol.name === 'children' && call?.implicitChildren))
      .map(symbol => ({ label: symbol.name, kind: 'prop', detail: signature(symbol),
        range: completionRange(position, typed), insertText: `${symbol.name}={\${1}}` }));
  }
  return [];
}

function localTarget(position, analysis) {
  const reference = analysis.references.find(item => contains(item.range, position));
  if (reference) {
    const symbol = analysis.symbols.find(symbol => compare(symbol.range.start, reference.definition.start) === 0
      && compare(symbol.range.end, reference.definition.end) === 0);
    return { range: reference.definition, symbol };
  }
  const symbol = analysis.symbols.find(item => contains(item.range, position));
  return symbol ? { range: symbol.range, symbol } : undefined;
}

function externalProp(position, analysis, imported) {
  for (const component of analysis.components) {
    const attribute = component.attributes.find(item => contains(item.range, position));
    const target = imported[component.name];
    if (!attribute || !target) continue;
    const symbol = target.analysis.symbols.find(item => item.kind === 'prop' && item.name === attribute.name);
    if (symbol) return { uri: target.uri, range: symbol.range, symbol };
  }
}

function definition(position, analysis, imported) {
  const local = localTarget(position, analysis);
  if (local?.symbol?.kind === 'component') {
    const target = imported[local.symbol.name];
    if (target) return { uri: target.uri, range: zero };
  }
  if (local) return { range: local.range };
  const external = externalProp(position, analysis, imported);
  if (external) return { uri: external.uri, range: external.range };
  for (const item of analysis.imports) {
    if (contains(item.sourceRange, position) && imported[item.name]) return { uri: imported[item.name].uri, range: zero };
  }
}

function hover(position, analysis, imported) {
  const local = localTarget(position, analysis);
  if (local?.symbol) return { text: signature(local.symbol) };
  const external = externalProp(position, analysis, imported);
  if (external) return { text: signature(external.symbol) };
}

function diagnostics(analysis, imported, report) {
  const result = [...report.diagnostics];
  for (const component of analysis.components) {
    const target = imported[component.name];
    if (!target || target.analysis.diagnostics.length || target.check?.ok === false) continue;
    const props = new Set(target.analysis.symbols.filter(symbol => symbol.kind === 'prop').map(symbol => symbol.name));
    for (const attribute of component.attributes) {
      const value = visibleSymbols(analysis, attribute.range.start).find(symbol => symbol.name === attribute.valueName);
      if (value?.kind !== 'snippet') continue;
      if (isHostAttribute(attribute.name)) {
        result.push({ range: attribute.range, severity: 'warning', message: `'${attribute.name}' is a host attribute; pass the snippet through a renderable prop.` });
      } else if (!props.has(attribute.name)) {
        result.push({ range: attribute.range, severity: 'warning', message: `Unknown renderable input '${attribute.name}' on ${component.name}.` });
      }
    }
    if (component.implicitChildren && !props.has('children')) {
      result.push({ range: component.range, severity: 'warning', message: `${component.name} does not declare a children prop for its nested content.` });
    }
  }
  return result;
}

// VSCode requires a range even for document-level operational diagnostics.
function diagnosticPresentation(diagnostic) {
  return diagnostic.range ? diagnostic : {
    ...diagnostic, range: zero, message: `${diagnostic.message} (no source location)`,
  };
}

module.exports = { completions, definition, hover, diagnostics, diagnosticPresentation };
