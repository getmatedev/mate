'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');

let pending;
function loadAnalyzer() {
  pending ??= import(pathToFileURL(path.join(__dirname, 'runtime/index.js')).href)
    .then(async ({ Matec }) => {
      const runtime = await Matec();
      if (typeof runtime.analyze !== 'function') throw new Error('The bundled Mate compiler does not expose source analysis.');
      return source => {
        const analysis = runtime.analyze(source);
        if (analysis.schemaVersion !== 1) throw new Error('Unsupported Mate source-analysis schema.');
        return analysis;
      };
    });
  return pending;
}

module.exports = { loadAnalyzer };
