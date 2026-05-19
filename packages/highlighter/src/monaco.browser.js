import { highlightMonacoWithCaptures } from './monaco.js';

export async function highlightInMonaco(monaco, editor) {
  const code = editor.getValue();
  await highlightMonacoWithCaptures(monaco, editor);

  editor.onDidChangeModelContent(async () => {
    await highlightMonacoWithCaptures(monaco, editor);
  });
}
