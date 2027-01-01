'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, readFileSync, existsSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');

async function main() {
  const root = path.resolve(__dirname, '..');
  const metadata = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  const archive = path.join(root, `${metadata.name}-${metadata.version}.vsix`);
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-vsix-check-'));
  try {
    execFileSync('unzip', ['-q', archive, '-d', directory]);
    const extension = path.join(directory, 'extension');
    for (const excluded of ['node_modules', 'test', 'scripts', '.vscode-test']) {
      assert.equal(existsSync(path.join(extension, excluded)), false, `${excluded} must not ship`);
    }
    const packed = JSON.parse(readFileSync(path.join(extension, 'package.json'), 'utf8'));
    assert.equal(packed.engines.vscode, metadata.engines.vscode);
    assert.equal(packed.main, './extension.js');
    assert.equal(typeof require(path.join(extension, packed.main)).activate, 'function');
    const { loadCompiler } = require(path.join(extension, 'load-compiler.cjs'));
    const compiler = await loadCompiler();
    assert.equal(await loadCompiler(), compiler, 'one bundled compiler instance');
    const source = 'let { value } = props()\n<button data-label="👋" onclick={value++}>{value}</button>';
    const report = compiler.check(source);
    assert.equal(report.schemaVersion, 1);
    assert.equal(report.ok, false);
    assert.equal(report.diagnostics[0].code, 'MATE_PROP_READONLY');
    assert.deepEqual(report.diagnostics[0].range, { start: { line: 1, character: 33 }, end: { line: 1, character: 38 } });
    assert.equal(compiler.check('<p />').ok, true, 'bundled checker recovers');
    assert.equal(compiler.analyze('<p />').schemaVersion, 1);
    console.log(`VSIX isolated analysis/check passed: ${archive}`);
    console.log(`SHA-256: ${createHash('sha256').update(readFileSync(archive)).digest('hex')}`);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
