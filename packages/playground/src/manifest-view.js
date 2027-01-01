export function createManifestView(container) {
  const doc = container.ownerDocument;
  const element = (tag, text, className) => {
    const node = doc.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const heading = element('h2', 'Component manifest');
  const status = element('p', 'Waiting for source metadata.', 'manifest-status');
  status.setAttribute('role', 'status');
  const copy = element('button', 'Copy JSON', 'manifest-copy');
  copy.type = 'button';
  copy.disabled = true;
  const header = element('div', undefined, 'manifest-header');
  header.append(heading, copy);
  const feedback = element('p', '', 'manifest-copy-feedback');
  feedback.setAttribute('role', 'status');
  const facts = element('div', undefined, 'manifest-facts');
  const jsonLabel = element('label', 'Schema 1 JSON', 'manifest-json-label');
  const json = element('textarea', undefined, 'manifest-json');
  json.id = 'manifest-json';
  json.readOnly = true;
  json.spellcheck = false;
  json.setAttribute('aria-label', 'Manifest JSON');
  jsonLabel.htmlFor = json.id;
  container.replaceChildren(header, status, feedback, facts, jsonLabel, json);
  let current;

  const section = (title, rows, emptyText) => {
    const block = element('section', undefined, 'manifest-section');
    block.appendChild(element('h3', title));
    if (!rows.length) block.appendChild(element('p', emptyText, 'manifest-muted'));
    else {
      const list = element('dl');
      for (const [name, detail] of rows) {
        list.append(element('dt', name), element('dd', detail));
      }
      block.appendChild(list);
    }
    facts.appendChild(block);
  };

  copy.addEventListener('click', async () => {
    const selected = current;
    if (selected?.status !== 'ready') return;
    try {
      const clipboard = doc.defaultView.navigator.clipboard;
      if (!clipboard?.writeText) throw new Error('Clipboard unavailable');
      await clipboard.writeText(selected.json);
      if (current === selected) feedback.textContent = 'JSON copied.';
    } catch {
      if (current === selected) {
        json.focus();
        json.select();
        feedback.textContent = 'Clipboard unavailable. JSON selected; copy it manually.';
      }
    }
  });

  return state => {
    current = state;
    container.dataset.state = state.status;
    container.setAttribute('aria-busy', String(state.status === 'pending'));
    copy.disabled = state.status !== 'ready';
    json.value = state.json;
    json.hidden = jsonLabel.hidden = state.status !== 'ready';
    feedback.textContent = '';
    facts.replaceChildren();
    if (state.status !== 'ready') {
      status.textContent = state.status === 'pending'
        ? 'Updating metadata for the current source…'
        : `Metadata unavailable. ${state.error}`;
      return;
    }
    const value = state.manifest;
    status.textContent = 'Metadata matches the current source. Inferred hints are not enforced types; unknown does not mean false.';
    section('Component', [
      ['Tag', value.component.tagName],
      ['Shadow', `${value.component.shadow} (${value.component.shadowOrigin})`],
      ['Emitted events', value.publicApi.emittedEvents === null ? 'Unknown — no declared contract' : JSON.stringify(value.publicApi.emittedEvents)],
    ]);
    section(`Public props (${value.publicApi.props.length})`, value.publicApi.props.map(prop => [prop.name, [
      'Read-only',
      `required: ${prop.required === null ? 'unknown' : prop.required}`,
      prop.default ? `default: ${prop.default.expression} · ${prop.default.typeHint.kind} (${prop.default.typeHint.confidence})` : 'no default declared',
      prop.renderable.value === true ? 'renderable: yes (inferred)' : 'renderable: unknown',
    ].join(' · ')]), 'No declared public props.');
    section(`Private state (${value.state.length})`, value.state.map(item => [item.name,
      `${item.kind} · ${item.reactive ? 'reactive' : 'non-reactive'}${item.initializer ? ` · initializer: ${item.initializer.expression}` : ''}`]), 'No simple private state declarations.');
    section(`Local snippets (${value.snippets.length})`, value.snippets.map(item => [`${item.name}(${item.parameters.join(', ')})`, 'Local — not a public input']), 'No local snippets.');
    section('Static dependencies', [
      ...value.dependencies.components.map(item => [item.source, `Component · ${item.bindings.join(', ') || 'side effect'}`]),
      ...value.dependencies.modules.map(item => [item.source, `Module · ${item.bindings.join(', ') || 'side effect'}`]),
    ], 'No static imports. Imports are not resolved or executed.');
    section('Template', [
      ['Root', value.template.rootTag ?? 'Unknown'],
      ['Handled DOM events', value.template.eventHandlers.map(item => `${item.element}: ${item.event}`).join(', ') || 'None declared'],
      ['Render calls', String(value.template.renders.length)],
    ]);
    section(`Diagnostics (${value.diagnostics.length})`, value.diagnostics.map(item => [
      `${item.severity}: ${item.code}`, item.message,
    ]), 'No manifest diagnostics.');
  };
}
