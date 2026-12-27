import { highlightInMonaco } from '@getmate/highlighter/monaco-browser';
import { getCaptures } from '@getmate/highlighter/browser';
import themeDark from  '@getmate/highlighter/theme?inline';
import css from './style.css?inline';
import { updateLayout, showPreview, compileCode } from './editor.js';
import * as language from './language';
import { theme } from './theme.js';
import { TreeSitter } from './treeSitter.js';
import { TreeSitterCaptures } from './treeSitterCaptures.js';

const DEFAULT_SNIPPET = `let count = 0

<div>
  <h1>Welcome to the Mate Playground!</h1>
  <p>You have clicked the button {count} times.</p>
  <button onclick={count++}>Click</button>
</div>
`;

export const createPlayground = async(playgroundId, snippet) => {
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

  playground.innerHTML = '';
  playground.style.height = '100vh';

  const iframe = document.createElement('iframe');
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';
  playground.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

  const html = `
    <!DOCTYPE html>
    <html style="height:100%">
    <head>
      <meta charset="UTF-8" />
      <title>Playground</title>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/monaco-editor@latest/min/vs/editor/editor.main.css" />
      <script>
        window.require = {
          paths: {
            vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@latest/min/vs'
          }
        };
      </script>
      <script src="https://cdn.jsdelivr.net/npm/monaco-editor@latest/min/vs/loader.js"></script>
      <style>
        ${css}
        ${themeDark}
      </style>
    </head>
    <body>
      <div id="app" data-view="focus">
        <div id="toolbar">
          <button type="button" data-view-target="focus" class="view-button active">Focus</button>
          <button type="button" data-view-target="debug" class="view-button">Debug</button>
          <button type="button" data-view-target="codegen" class="view-button">Codegen</button>
        </div>
        <div id="workspace">
          <section id="editor-container">
            <div id="mate-editor"></div>
            <div id="web-component-editor"></div>
          </section>
          <section id="right-container">       
            <div id="captures"></div>
            <div id="grammar"></div>
            <div id="sandbox"></div>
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

  const refreshSandbox = (doc, sandboxContainer, componentName, webComponentCode) => {
    const script = doc.createElement('script');
    script.type = 'module';
    script.textContent = webComponentCode;
    doc.body.appendChild(script);
    sandboxContainer.innerHTML = '';
    sandboxContainer.appendChild(doc.createElement(componentName));
  }

  const onload = () => {
    const iframeWin = iframe.contentWindow;

    const checkRequireReady = () => {
      if (iframeWin.require) {
        iframeWin.require(['vs/editor/editor.main'], async () => {
          const monaco = iframeWin.monaco;
          await registerMateLanguage(monaco, iframeWin);
          
          const mateEditorContainer = iframeDoc.getElementById('mate-editor');
          const webComponentEditorContainer = iframeDoc.getElementById('web-component-editor');
          const grammarContainer = iframeDoc.getElementById('grammar');
          const sandboxContainer = iframeDoc.getElementById('sandbox');
          const capturesContainer = iframeDoc.getElementById('captures');
          const appContainer = iframeDoc.getElementById('app');
          const viewButtons = iframeDoc.querySelectorAll('[data-view-target]');

          const applyView = (view) => {
            appContainer.dataset.view = view;
            viewButtons.forEach((button) => {
              const isActive = button.dataset.viewTarget === view;
              button.classList.toggle('active', isActive);
            });
            mateEditor.layout();
            webComponentEditor.layout();
          };

          viewButtons.forEach((button) => {
            button.addEventListener('click', () => {
              applyView(button.dataset.viewTarget);
            });
          });
          
          const webComponentCodes = await compileCode(code)
          
          const mateEditor = createMonacoEditor(monaco, mateEditorContainer, 'mate', code)();
          const webComponentEditor = createMonacoEditor(monaco, webComponentEditorContainer, 'javascript', webComponentCodes.current.webComponentCode)({ readOnly: true });
          const treeSitter = await TreeSitter(grammarContainer);
          const treeSitterCaptures = TreeSitterCaptures(capturesContainer);

          highlightInMonaco(monaco, mateEditor);
          await treeSitter.loadCode(code);
          await treeSitterCaptures.loadCode(code);
          refreshSandbox(iframeDoc, sandboxContainer, webComponentCodes.timestamped.componentName, webComponentCodes.timestamped.webComponentCode);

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

          mateEditor.onDidChangeCursorPosition(() => {
            const pos = mateEditor.getPosition();
            treeSitter.highlightNodeAtPosition(pos.lineNumber - 1, pos.column - 1);
            treeSitterCaptures.highlightNodeAtPosition(pos.lineNumber - 1, pos.column - 1);
          });
          

          let editRevision = 0;
          mateEditor.onDidChangeModelContent(async () => {
            const revision = ++editRevision;
            const code = mateEditor.getValue();
            await treeSitter.loadCode(code);
            if (revision !== editRevision) return;
            await treeSitterCaptures.loadCode(code);
            if (revision !== editRevision) return;
            const webComponentCodes = await compileCode(code)
            if (revision !== editRevision) return;

            webComponentEditor.setValue(webComponentCodes.current.webComponentCode);
            refreshSandbox(iframeDoc, sandboxContainer, webComponentCodes.timestamped.componentName, webComponentCodes.timestamped.webComponentCode);
          });

          applyView('focus');
        });
      } else {
        setTimeout(checkRequireReady, 100);
      }
    };

    checkRequireReady();  
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();
  iframe.onload = onload
};
