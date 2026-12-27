import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fileDigest, snapshotDifferences, withMateDependency } from './template-source.js';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.join(packageRoot, 'templates/default');
const sourceIndex = process.argv.indexOf('--source');
if (sourceIndex !== -1 && (!process.argv[sourceIndex + 1] || process.argv[sourceIndex + 1].startsWith('--'))) {
  throw new Error('--source requires a templates repository path');
}
const sourceRoot = sourceIndex === -1 ? null : path.resolve(process.argv[sourceIndex + 1] ?? '');
const checkOnly = process.argv.includes('--check');

function git(args) {
  const result = spawnSync('git', args, { cwd: sourceRoot, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || 'Cannot read canonical template repository');
  return result.stdout;
}

function collectFiles(directory, prefix = '') {
  const files = {};
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const name = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (name === 'source.json') continue;
    if (entry.isDirectory()) Object.assign(files, collectFiles(path.join(directory, entry.name), name));
    else if (entry.isFile()) files[name] = readFileSync(path.join(directory, entry.name));
    else throw new Error(`Unsupported template entry: ${name}`);
  }
  return files;
}

function snapshot(files) {
  return Object.fromEntries(Object.keys(files).sort().map((name) => [name, fileDigest(name, files[name])]));
}

let source;
let sourceFiles;
if (sourceRoot) {
  if (git(['status', '--porcelain', '--', 'templates/default']).trim()) {
    throw new Error('Commit canonical template changes before recording their provenance');
  }
  const revision = git(['rev-parse', 'HEAD']).trim();
  sourceFiles = {};
  for (const record of git(['ls-files', '--stage', '-z', '--', 'templates/default']).split('\0').filter(Boolean)) {
    const match = record.match(/^(100644|100755) [a-f0-9]+ 0\t(templates\/default\/(.+))$/s);
    if (!match) throw new Error('Canonical starter must contain regular tracked files');
    const [, , relative, name] = match;
    if (name === 'source.json') throw new Error('source.json is reserved for CLI provenance');
    sourceFiles[name] = readFileSync(path.join(sourceRoot, relative));
  }
  if (!sourceFiles.LICENSE || !sourceFiles['template.json']) throw new Error('Canonical starter requires LICENSE and template.json');
  const manifest = JSON.parse(sourceFiles['template.json'].toString());
  source = {
    schemaVersion: 1,
    repository: 'getmatedev/templates',
    revision,
    version: manifest.version,
    mateVersionRange: manifest.mateVersionRange,
    files: snapshot(sourceFiles),
  };
}

if (checkOnly) {
  const recorded = JSON.parse(readFileSync(path.join(destination, 'source.json'), 'utf8'));
  if (recorded.schemaVersion !== 1 || recorded.repository !== 'getmatedev/templates' || !recorded.files) {
    throw new Error('Invalid canonical starter provenance');
  }
  if (source && (source.revision !== recorded.revision || source.version !== recorded.version)) {
    throw new Error('Canonical checkout does not match the recorded starter revision/version');
  }
  if (source && snapshotDifferences(source.files, recorded.files).length) {
    throw new Error('Recorded starter digests do not match the canonical revision');
  }
  const differences = snapshotDifferences(source?.files ?? recorded.files, snapshot(collectFiles(destination)));
  if (differences.length) throw new Error(`Bundled starter drift: ${differences.join(', ')}`);
  console.log(`[mate] Starter ${recorded.version} matches ${recorded.repository}@${recorded.revision}`);
} else {
  if (!sourceRoot || !sourceFiles) throw new Error('Usage: node scripts/sync-template-source.js --source <templates-repository> [--check]');
  const { version } = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
  rmSync(destination, { recursive: true, force: true });
  for (const [name, contents] of Object.entries(sourceFiles)) {
    const output = path.join(destination, name);
    mkdirSync(path.dirname(output), { recursive: true });
    const value = name === 'package.json'
      ? `${JSON.stringify(withMateDependency(JSON.parse(contents.toString()), version), null, 2)}\n`
      : contents;
    writeFileSync(output, value);
  }
  writeFileSync(path.join(destination, 'source.json'), `${JSON.stringify(source, null, 2)}\n`);
  console.log(`[mate] Synced canonical starter ${source.version} from ${source.revision}`);
}
