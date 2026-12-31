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
  await waitForDiagnostics(bad.uri, items => items.some(item => /unknown/.test(item.message)));
  const edit = new vscode.WorkspaceEdit();
  edit.replace(bad.uri, new vscode.Range(bad.positionAt(0), bad.positionAt(bad.getText().length)), '<main>Valid</main>');
  await vscode.workspace.applyEdit(edit);
  await waitForDiagnostics(bad.uri, items => items.length === 0);
  console.log('Mate Extension Host: completion, local/imported definitions, unsaved contract changes, hover and live diagnostics passed');
}

module.exports = { run };
