import * as monaco from 'monaco-editor';
import { Matec } from '@getmate/mate';
import { createPreviewNameFactory } from './preview-name.js';

const nextPreviewName = createPreviewNameFactory();

export const updateLayout = (monacoEditor, editor) => {
  const lineHeight = monacoEditor.getOptions().get(monaco.editor.EditorOption.lineHeight);
  const lineCount = monacoEditor.getModel().getLineCount();
  const contentHeight = lineHeight * lineCount + 12;

  editor.style.height = `${contentHeight}px`;
  monacoEditor.layout();
};

export const compileCode = async (mateCode) => {
  const { compile } = await Matec();
  const componentName = 'custom-component'
  const componentNameTimestamp = nextPreviewName();
  const parsedCodeTimestamp = compile(mateCode, componentNameTimestamp);
  const parsedCode = compile(mateCode, componentName);

  return {
    current: {
      componentName,
      webComponentCode: parsedCode.replace(
        `from 'lit'`,
        `from 'https://esm.sh/lit'`
      ),
    },
    timestamped: {
      componentName: componentNameTimestamp,
      webComponentCode: parsedCodeTimestamp.replace(
        `from 'lit'`,
        `from 'https://esm.sh/lit'`
      ),
    }
  }
}

export const showPreview = async (monacoEditor, doc, sandbox) => {
  const { compile } = await Matec();
  const componentName = nextPreviewName();
  const code = monacoEditor.getValue();
  const parsedCode = compile(code, componentName);

  const script = doc.createElement('script');
  script.type = 'module';
  script.textContent = parsedCode.replace(
    `from 'lit'`,
    `from 'https://esm.sh/lit'`
  );

  doc.body.appendChild(script);

  sandbox.innerHTML = '';
  sandbox.appendChild(doc.createElement(componentName));
};
