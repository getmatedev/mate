'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');

let pending;
function loadCompiler() {
  pending ??= import(pathToFileURL(path.join(__dirname, 'runtime/index.js')).href)
    .then(async ({ Matec }) => {
      const runtime = await Matec();
      if (typeof runtime.analyze !== 'function' || typeof runtime.check !== 'function') {
        throw new Error('The bundled Mate compiler must expose source analysis and checking.');
      }
      return {
        analyze(source) {
          const analysis = runtime.analyze(source);
          if (analysis.schemaVersion !== 1) throw new Error('Unsupported Mate source-analysis schema.');
          return analysis;
        },
        check(source, file) {
          const report = runtime.check(source, file);
          if (report.schemaVersion !== 1) throw new Error('Unsupported Mate check schema.');
          return report;
        },
      };
    }).catch(error => {
      pending = undefined;
      throw error;
    });
  return pending;
}

module.exports = { loadCompiler };
