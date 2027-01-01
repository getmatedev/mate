import { highlightInMonaco } from '@getmate/highlighter/monaco-browser';
import { Matec } from '@getmate/mate';
import themeDark from  '@getmate/highlighter/theme?inline';
import css from './style.css?inline';
import { createCompilerState } from './compiler-state.js';
import { createManifestView } from './manifest-view.js';
import { createDiagnosticsView } from './diagnostics-view.js';
import { theme } from './theme.js';
import { TreeSitter } from './treeSitter.js';
import { TreeSitterCaptures } from './treeSitterCaptures.js';

const cleanups = new WeakMap();
const views = new Set(['focus', 'debug', 'codegen', 'manifest']);

const DEFAULT_SNIPPET = `let count = 0

<div>
  <h1>Welcome to the Mate Playground!</h1>
  <p>You have clicked the button {count} times.</p>
  <button onclick={count++}>Click</button>
</div>
`;

export const createPlayground = async(playgroundId, snippet, options = {}) => {
  const files = import.meta.glob('./*.mate', {
    query: '?raw',
    import: 'default',
  })
  let component = null;

  if (files['./component.tmp.mate']) {
    component = await files['./component.tmp.mate']()
  }

  const code = snippet || component || DEFAULT_SNIPPET;
  const playground = document.getElementById(playgroundId);
  if (!playground) {
    console.error(`Playground with id ${playgroundId} not found`);
    return;
  }

  cleanups.get(playground)?.();
  let disposed = false;
  let controller;
  const editors = [];
  const subscriptions = [];
  let view = views.has(options?.view) ? options.view : 'focus';

  playground.innerHTML = '';
  playground.style.height = '100vh';

  const iframe = document.createElement('iframe');
  iframe.title = 'Mate Playground';
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';
  playground.appendChild(iframe);
  cleanups.set(playground, () => {
    disposed = true;
    controller?.dispose();
    subscriptions.forEach(subscription => subscription.dispose());
    editors.forEach(editor => {
      const model = editor.getModel();
      editor.dispose();
      model?.dispose();
    });
    iframe.remove();
  });

  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

  const html = `
    <!DOCTYPE html>
    <html lang="en" style="height:100%">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Playground</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/editor/editor.main.css" />
      <script>
        window.require = {
          paths: {
            vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs'
          }
        };
      </script>
      <script src="https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs/loader.js"></script>
      <style>
        ${css}
        ${themeDark}
      </style>
    </head>
    <body>
      <div id="app" data-view="focus">
        <div id="toolbar" role="group" aria-label="Playground view">
          <button type="button" data-view-target="focus" class="view-button active">Focus</button>
          <button type="button" data-view-target="debug" class="view-button">Debug</button>
          <button type="button" data-view-target="codegen" class="view-button">Codegen</button>
          <button type="button" data-view-target="manifest" class="view-button">Manifest</button>
        </div>
        <p id="source-status" role="status" hidden></p>
        <section id="diagnostics" aria-label="Source diagnostics" hidden></section>
        <div id="workspace">
          <section id="editor-container">
            <div id="mate-editor"></div>
            <div id="web-component-editor"></div>
          </section>
          <section id="right-container">       
            <div id="captures"></div>
            <div id="grammar"></div>
            <div id="sandbox"></div>
            <section id="manifest" aria-label="Component manifest" hidden></section>
          </section>
        </div>
      </div>
    </body>
    </html>
  `

  const createMonacoEditor = (monaco, container, language, value) => (options) => {
    const monacoConfig = {
      value: value,
      language,
      theme: 'theme',
      automaticLayout: true,
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      tabSize: 2,
      guides: {
        indentation: false
      },
      minimap: { enabled: false },
      ...options,
    }
    
    return monaco.editor.create(container, monacoConfig);
  }

  const registerMateLanguage = async (monaco, iframeWin) => {
    monaco.editor.defineTheme('theme', theme);
    monaco.languages.register({ id: 'mate' });
  }

  let previewScript;
  const refreshSandbox = (doc, sandboxContainer, componentName, webComponentCode) => {
    previewScript?.remove();
    const script = doc.createElement('script');
    script.type = 'module';
    script.textContent = webComponentCode;
    previewScript = script;
    doc.body.appendChild(script);
    sandboxContainer.innerHTML = '';
    sandboxContainer.appendChild(doc.createElement(componentName));
  }

  let initializationStarted = false;
  const onload = () => {
    if (initializationStarted || disposed) return;
    initializationStarted = true;
    const iframeWin = iframe.contentWindow;

    const checkRequireReady = () => {
      if (disposed || !iframe.isConnected) return;
      if (iframeWin.require) {
        iframeWin.require(['vs/editor/editor.main'], async () => {
          if (disposed || !iframe.isConnected) return;
          const monaco = iframeWin.monaco;
          await registerMateLanguage(monaco, iframeWin);
          if (disposed || !iframe.isConnected) return;
          
          const mateEditorContainer = iframeDoc.getElementById('mate-editor');
          const webComponentEditorContainer = iframeDoc.getElementById('web-component-editor');
          const grammarContainer = iframeDoc.getElementById('grammar');
          const sandboxContainer = iframeDoc.getElementById('sandbox');
          const capturesContainer = iframeDoc.getElementById('captures');
          const appContainer = iframeDoc.getElementById('app');
          const viewButtons = iframeDoc.querySelectorAll('[data-view-target]');
          const manifestContainer = iframeDoc.getElementById('manifest');
          const sourceStatus = iframeDoc.getElementById('source-status');
          const renderManifest = createManifestView(manifestContainer);
          const mateEditor = createMonacoEditor(monaco, mateEditorContainer, 'mate', code)();
          const webComponentEditor = createMonacoEditor(monaco, webComponentEditorContainer, 'javascript', '')({ readOnly: true, ariaLabel: 'Generated JavaScript' });
          editors.push(mateEditor, webComponentEditor);
          const renderDiagnostics = createDiagnosticsView(iframeDoc.getElementById('diagnostics'), monaco, mateEditor);
          let treeSitter;
          const treeSitterCaptures = TreeSitterCaptures(capturesContainer);
          let editRevision = 0;
          let analysisRevision = -1;
          let analysisQueue = Promise.resolve();

          controller = createCompilerState({
            loadCompiler: Matec,
            onChange: state => {
              if (disposed || !iframe.isConnected) return;
              renderManifest(state);
              renderDiagnostics(state.diagnostics);
              sourceStatus.hidden = state.status === 'ready' && !state.previewError;
              sourceStatus.textContent = state.status === 'pending' ? 'Updating current source…'
                : state.diagnostics.length ? 'Source check failed. Select a located diagnostic to jump to its source.'
                : (state.error || state.previewError || '');
              if (state.status !== 'ready' || !state.codes) {
                sandboxContainer.replaceChildren();
                previewScript?.remove();
                webComponentEditor.setValue('');
              } else {
                webComponentEditor.setValue(state.codes.current.webComponentCode);
                refreshSandbox(iframeDoc, sandboxContainer, state.codes.timestamped.componentName, state.codes.timestamped.webComponentCode);
              }
            },
          });

          const updateAnalysis = (source, revision) => {
            analysisQueue = analysisQueue.then(async () => {
              if (disposed || revision !== editRevision || !treeSitter) return;
              await treeSitter.loadCode(source);
              if (disposed || revision !== editRevision) return;
              await treeSitterCaptures.loadCode(source);
              if (!disposed && revision === editRevision) analysisRevision = revision;
            }).catch(error => {
              if (!disposed && revision === editRevision) grammarContainer.textContent = `Analysis unavailable: ${error.message}`;
            });
          };
          const updateSource = () => {
            const source = mateEditor.getValue();
            const revision = ++editRevision;
            controller.update(source, { preview: view !== 'manifest' });
            updateAnalysis(source, revision);
          };

          const applyView = (nextView) => {
            const previewChanged = (view === 'manifest') !== (nextView === 'manifest');
            view = nextView;
            appContainer.dataset.view = nextView;
            manifestContainer.hidden = nextView !== 'manifest';
            sandboxContainer.hidden = nextView === 'manifest';
            viewButtons.forEach((button) => {
              const isActive = button.dataset.viewTarget === nextView;
              button.classList.toggle('active', isActive);
              button.setAttribute('aria-pressed', String(isActive));
            });
            mateEditor.layout();
            webComponentEditor.layout();
            if (previewChanged) updateSource();
            else if (nextView === 'debug') updateAnalysis(mateEditor.getValue(), editRevision);
          };

          viewButtons.forEach((button) => {
            button.addEventListener('click', () => {
              applyView(button.dataset.viewTarget);
            });
          });
          
          subscriptions.push(mateEditor.onDidChangeModelContent(updateSource));
          applyView(view);
          updateSource();
          highlightInMonaco(monaco, mateEditor);
          treeSitter = await TreeSitter(grammarContainer);
          if (disposed || !iframe.isConnected) return;
          updateAnalysis(mateEditor.getValue(), editRevision);

          treeSitter.onSelectNode(({ startRow, startColumn, endRow, endColumn }) => {
            mateEditor.setSelection(new monaco.Selection(
              startRow + 1, startColumn + 1,
              endRow + 1, endColumn + 1
            ));
            mateEditor.focus();
          });

          function offsetToPosition(code, offset) {
            const lines = code.slice(0, offset).split('\n');
            const lineNumber = lines.length;
            const column = lines[lines.length - 1].length + 1;
            return { lineNumber, column };
          }

          treeSitterCaptures.onSelectNode(({ start, end, line, column }) => {
            const code = mateEditor.getValue();
            const startPos = offsetToPosition(code, start);
            const endPos = offsetToPosition(code, end);

            mateEditor.setSelection({
              startLineNumber: startPos.lineNumber,
              startColumn: startPos.column,
              endLineNumber: endPos.lineNumber,
              endColumn: endPos.column
            });
          });

          subscriptions.push(mateEditor.onDidChangeCursorPosition(() => {
            if (view !== 'debug' || analysisRevision !== editRevision) return;
            const pos = mateEditor.getPosition();
            treeSitter.highlightNodeAtPosition(pos.lineNumber - 1, pos.column - 1);
            treeSitterCaptures.highlightNodeAtPosition(pos.lineNumber - 1, pos.column - 1);
          }));
        });
      } else {
        setTimeout(checkRequireReady, 100);
      }
    };

    checkRequireReady();  
  }

  iframe.onload = onload;
  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();
};
