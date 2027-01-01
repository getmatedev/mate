import { createPreviewNameFactory } from './preview-name.js';

export function compileForPreview(compiler, source, nextPreviewName) {
  const currentName = 'custom-component';
  const previewName = nextPreviewName();
  const compile = name => compiler.compile(source, name).replace("from 'lit'", "from 'https://esm.sh/lit'");
  return {
    current: { componentName: currentName, webComponentCode: compile(currentName) },
    timestamped: { componentName: previewName, webComponentCode: compile(previewName) },
  };
}

// Async initialization stays at the edge; revision ownership protects every result.
export function createCompilerState({ loadCompiler, onChange, nextPreviewName = createPreviewNameFactory() }) {
  let compilerPromise;
  let revision = 0;
  let disposed = false;
  const empty = () => ({ manifest: null, json: '', error: null, codes: null, previewError: null, diagnostics: [] });

  const getCompiler = () => {
    if (!compilerPromise) {
      compilerPromise = Promise.resolve().then(loadCompiler).catch(error => {
        compilerPromise = null;
        throw error;
      });
    }
    return compilerPromise;
  };

  return {
    async update(source, { preview = true } = {}) {
      if (disposed) return;
      const current = ++revision;
      onChange({ status: 'pending', ...empty() });
      let state;
      try {
        const compiler = await getCompiler();
        if (disposed || current !== revision) return;
        const report = compiler.check(source);
        if (report.schemaVersion !== 1) throw new Error(`Unsupported check schema: ${report.schemaVersion}`);
        if (!report.ok) {
          state = { status: 'invalid', ...empty(), diagnostics: report.diagnostics,
            error: report.diagnostics.map(item => item.message).join('\n') };
        } else {
          const manifest = compiler.manifest(source, 'custom-component');
          if (manifest.schemaVersion !== 1) throw new Error(`Unsupported manifest schema: ${manifest.schemaVersion}`);
          state = { status: 'ready', ...empty(), manifest, json: JSON.stringify(manifest, null, 2), diagnostics: report.diagnostics };
          if (preview) {
            try { state.codes = compileForPreview(compiler, source, nextPreviewName); }
            catch (error) { state.previewError = error.message ?? String(error); }
          }
        }
      } catch (error) {
        state = { status: 'invalid', ...empty(), error: error.message ?? String(error) };
      }
      if (!disposed && current === revision) onChange(state);
    },
    dispose() { disposed = true; revision++; },
  };
}
