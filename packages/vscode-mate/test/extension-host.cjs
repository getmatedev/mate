'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const vscode = require('vscode');

function positionOf(document, text, offset = 0) {
  return document.positionAt(document.getText().lastIndexOf(text) + offset);
}

async function waitForDiagnostics(uri, predicate) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const diagnostics = vscode.languages.getDiagnostics(uri).filter(item => item.source === 'Mate');
    if (predicate(diagnostics)) return diagnostics;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error('Timed out waiting for Mate diagnostics');
}

async function run() {
  const extension = vscode.extensions.getExtension('getmate.vscode-mate');
  assert.ok(extension, 'development extension must be loaded');
  await extension.activate();
  const source = '{#snippet heading(name)}<h2>{name}</h2>{/snippet}\n<main>{@render he</main>';
  const incomplete = await vscode.workspace.openTextDocument({ language: 'mate', content: source });
  await vscode.window.showTextDocument(incomplete);
  const completed = await vscode.commands.executeCommand('vscode.executeCompletionItemProvider', incomplete.uri,
    positionOf(incomplete, 'he</main>', 2));
  assert.ok(completed.items.some(item => item.label === 'heading'), 'snippet completion');

  const complete = await vscode.workspace.openTextDocument({ language: 'mate',
    content: '{#snippet heading(name)}<h2>{name}</h2>{/snippet}\n<main>{@render heading(\'Ana\')}</main>' });
  const references = await vscode.commands.executeCommand('vscode.executeDefinitionProvider', complete.uri,
    positionOf(complete, 'heading(', 2));
  assert.ok(references.some(item => item.range.start.line === 0), 'local snippet definition');
  const hovers = await vscode.commands.executeCommand('vscode.executeHoverProvider', complete.uri,
    positionOf(complete, 'heading(', 2));
  assert.ok(hovers.some(item => item.contents.some(content => content.value.includes('heading(name)'))), 'snippet hover');

  const fixture = await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(__dirname, 'fixtures/app.mate')));
  const external = await vscode.commands.executeCommand('vscode.executeDefinitionProvider', fixture.uri,
    positionOf(fixture, 'heading={', 2));
  assert.ok(external.some(item => item.uri.path.endsWith('/card.mate') && item.range.start.line === 0), 'imported prop definition');

  const child = await vscode.workspace.openTextDocument(vscode.Uri.file(path.join(__dirname, 'fixtures/card.mate')));
  const original = child.getText();
  const changeContract = new vscode.WorkspaceEdit();
  changeContract.replace(child.uri, new vscode.Range(child.positionAt(0), child.positionAt(original.length)), original.replaceAll('heading', 'label'));
  await vscode.workspace.applyEdit(changeContract);
  await waitForDiagnostics(fixture.uri, items => items.some(item => /Unknown renderable input 'heading'/.test(item.message)));
  const inputs = await vscode.commands.executeCommand('vscode.executeCompletionItemProvider', fixture.uri,
    positionOf(fixture, '<Card ', 6));
  assert.ok(inputs.items.some(item => item.label === 'label'), 'unsaved imported contract completion');
  const restoreContract = new vscode.WorkspaceEdit();
  restoreContract.replace(child.uri, new vscode.Range(child.positionAt(0), child.positionAt(child.getText().length)), original);
  await vscode.workspace.applyEdit(restoreContract);
  await waitForDiagnostics(fixture.uri, items => items.length === 0);

  const bad = await vscode.workspace.openTextDocument({ language: 'mate', content: '<main>{@render missing()}</main>' });
  const initial = await waitForDiagnostics(bad.uri, items => items.some(item => /unknown/.test(item.message)));
  assert.equal(initial.length, 1, 'no analyzer/checker duplicate');
  assert.equal(initial[0].code, 'MATE_RENDER_UNKNOWN');
  const edit = new vscode.WorkspaceEdit();
  edit.replace(bad.uri, new vscode.Range(bad.positionAt(0), bad.positionAt(bad.getText().length)), '<main>Valid</main>');
  await vscode.workspace.applyEdit(edit);
  await waitForDiagnostics(bad.uri, items => items.length === 0);

  const unicodeSource = 'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>';
  const unicode = await vscode.workspace.openTextDocument({ language: 'mate', content: unicodeSource });
  const errors = await waitForDiagnostics(unicode.uri, items => items.some(item => item.code === 'MATE_PROP_READONLY'));
  assert.equal(errors.length, 1);
  assert.equal(unicode.getText(errors[0].range), 'value');
  assert.deepEqual([errors[0].range.start.line, errors[0].range.start.character, errors[0].range.end.character], [1, 33, 38]);
  assert.equal(errors[0].severity, vscode.DiagnosticSeverity.Error);

  // Keep another provider's diagnostics when invalidating our own collection.
  const other = vscode.languages.createDiagnosticCollection('mate-host-test');
  const foreign = new vscode.Diagnostic(new vscode.Range(0, 0, 0, 0), 'Other provider');
  foreign.source = 'Other';
  other.set(unicode.uri, [foreign]);
  let clearedOnChange = false;
  const listener = vscode.workspace.onDidChangeTextDocument(event => {
    if (event.document.uri.toString() === unicode.uri.toString()) {
      clearedOnChange = vscode.languages.getDiagnostics(unicode.uri).every(item => item.source !== 'Mate');
    }
  });
  try {
    for (const content of ['<main>{@render obsolete()}</main>', '<main>Recovered</main>']) {
      const change = new vscode.WorkspaceEdit();
      change.replace(unicode.uri, new vscode.Range(unicode.positionAt(0), unicode.positionAt(unicode.getText().length)), content);
      await vscode.workspace.applyEdit(change);
      assert.ok(clearedOnChange, 'diagnostics clear during the edit, before debounce');
    }
    await new Promise(resolve => setTimeout(resolve, 350));
    assert.deepEqual(vscode.languages.getDiagnostics(unicode.uri).map(item => item.source), ['Other']);
  } finally {
    listener.dispose();
    other.dispose();
  }

  const empty = await vscode.workspace.openTextDocument({ language: 'mate', content: '' });
  const missing = await waitForDiagnostics(empty.uri, items => items.some(item => item.code === 'MATE_SYNTAX_INVALID'));
  assert.ok(missing[0].range.isEmpty, 'missing-token range stays empty');
  console.log('Mate Extension Host: tolerant assistance, unsaved imports, coded UTF-16 diagnostics, immediate clearing and recovery passed');
}

module.exports = { run };
