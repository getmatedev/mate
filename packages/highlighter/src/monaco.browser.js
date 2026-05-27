import { clearMonacoCaptureHighlights, highlightMonacoWithCaptures } from './monaco.js';

const subscriptionsByEditor = new WeakMap();

export async function highlightInMonaco(monaco, editor) {
  const previousSubscription = subscriptionsByEditor.get(editor);
  if (previousSubscription) {
    previousSubscription.dispose();
  }

  await highlightMonacoWithCaptures(monaco, editor);

  const changeSubscription = editor.onDidChangeModelContent(async () => {
    await highlightMonacoWithCaptures(monaco, editor);
  });

  const disposeSubscription = editor.onDidDispose(() => {
    changeSubscription.dispose();
    disposeSubscription.dispose();
    subscriptionsByEditor.delete(editor);
    clearMonacoCaptureHighlights(editor);
  });

  const subscription = {
    dispose() {
      changeSubscription.dispose();
      disposeSubscription.dispose();
      subscriptionsByEditor.delete(editor);
      clearMonacoCaptureHighlights(editor);
    }
  };

  subscriptionsByEditor.set(editor, subscription);
  return subscription;
}
