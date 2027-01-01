'use strict';

const { loadCompiler } = require('./load-compiler.cjs');
const service = require('./language-service.cjs');

async function activate(context) {
  const vscode = require('vscode');
  const { analyze, check } = await loadCompiler();
  const collection = vscode.languages.createDiagnosticCollection('mate');
  const output = vscode.window.createOutputChannel('Mate Language');
  const cache = new Map();
  const timers = new Map();
  let revision = 0;
  let disposed = false;

  function inspect(uri, source) {
    const key = uri.toString();
    const previous = cache.get(key);
    if (previous?.source === source) return previous.result;
    const result = { check: check(source, key), analysis: analyze(source) };
    cache.delete(key);
    cache.set(key, { source, result });
    if (cache.size > 64) cache.delete(cache.keys().next().value);
    return result;
  }

  async function contextFor(document) {
    const source = document.getText();
    const result = inspect(document.uri, source);
    const { analysis } = result;
    const imported = Object.create(null);
    if (document.uri.scheme !== 'untitled') {
      await Promise.all(analysis.imports.map(async item => {
        if (!item.source.startsWith('.')) return;
        const uri = vscode.Uri.joinPath(document.uri, '..', item.source);
        const open = vscode.workspace.textDocuments.find(doc => doc.uri.toString() === uri.toString());
        let text;
        try {
          text = open ? open.getText() : Buffer.from(await vscode.workspace.fs.readFile(uri)).toString('utf8');
        } catch {
          // An unavailable import does not establish a component contract.
          return;
        }
        imported[item.name] = { uri, ...inspect(uri, text) };
      }));
    }
    return { source, ...result, imported };
  }

  const range = value => new vscode.Range(value.start.line, value.start.character, value.end.line, value.end.character);
  const selector = { language: 'mate' };
  const completion = vscode.languages.registerCompletionItemProvider(selector, {
    async provideCompletionItems(document, position, token) {
      const version = document.version;
      const data = await contextFor(document);
      if (disposed || token.isCancellationRequested || document.version !== version) return;
      return service.completions(data.source, position, data.analysis, data.imported).map(value => {
        const item = new vscode.CompletionItem(value.label, value.kind === 'snippet' ? vscode.CompletionItemKind.Function
          : value.kind === 'prop' ? vscode.CompletionItemKind.Property : vscode.CompletionItemKind.Variable);
        item.detail = value.detail;
        item.range = range(value.range);
        item.insertText = new vscode.SnippetString(value.insertText);
        item.sortText = `${value.kind === 'snippet' ? '0' : '1'}${value.label}`;
        return item;
      });
    },
  }, ' ', '{', '@');

  const definitions = vscode.languages.registerDefinitionProvider(selector, {
    async provideDefinition(document, position, token) {
      const version = document.version;
      const data = await contextFor(document);
      if (disposed || token.isCancellationRequested || document.version !== version) return;
      const target = service.definition(position, data.analysis, data.imported);
      if (target) return new vscode.Location(target.uri || document.uri, range(target.range));
    },
  });

  const hovers = vscode.languages.registerHoverProvider(selector, {
    async provideHover(document, position, token) {
      const version = document.version;
      const data = await contextFor(document);
      if (disposed || token.isCancellationRequested || document.version !== version) return;
      const value = service.hover(position, data.analysis, data.imported);
      if (value) return new vscode.Hover(new vscode.MarkdownString().appendCodeblock(value.text, 'mate'));
    },
  });

  function schedule() {
    const generation = ++revision;
    // Every open file may depend on an edited import. Clear only our owned results
    // immediately, before debounced analysis can publish the new revision.
    collection.clear();
    for (const document of vscode.workspace.textDocuments) {
      if (document.languageId !== 'mate') continue;
      const key = document.uri.toString();
      clearTimeout(timers.get(key));
      timers.set(key, setTimeout(async () => {
        timers.delete(key);
        const version = document.version;
        try {
          const data = await contextFor(document);
          if (disposed || generation !== revision || version !== document.version || document.isClosed) return;
          collection.set(document.uri, service.diagnostics(data.analysis, data.imported, data.check).map(item => {
            const value = service.diagnosticPresentation(item);
            const diagnostic = new vscode.Diagnostic(range(value.range), value.message,
              value.severity === 'warning' ? vscode.DiagnosticSeverity.Warning : vscode.DiagnosticSeverity.Error);
            diagnostic.source = 'Mate';
            diagnostic.code = value.code;
            return diagnostic;
          }));
        } catch (error) {
          if (!disposed && generation === revision && !document.isClosed) {
            output.appendLine(`Analysis failed for ${document.uri}: ${error.message}`);
          }
        }
      }, 150));
    }
  }

  const watcher = vscode.workspace.createFileSystemWatcher('**/*.mate');
  context.subscriptions.push(collection, output, completion, definitions, hovers, watcher,
    watcher.onDidChange(schedule), watcher.onDidCreate(schedule), watcher.onDidDelete(schedule),
    vscode.workspace.onDidOpenTextDocument(document => { if (document.languageId === 'mate') schedule(); }),
    vscode.workspace.onDidSaveTextDocument(document => { if (document.languageId === 'mate') schedule(); }),
    vscode.workspace.onDidChangeTextDocument(event => { if (event.document.languageId === 'mate') schedule(); }),
    vscode.workspace.onDidCloseTextDocument(document => {
      if (document.languageId !== 'mate') return;
      const key = document.uri.toString();
      clearTimeout(timers.get(key));
      timers.delete(key);
      cache.delete(key);
      collection.delete(document.uri);
      schedule();
    }),
    { dispose() {
      disposed = true;
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      cache.clear();
    } });
  schedule();
  return { analyze, check };
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
