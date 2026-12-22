import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createReleaseInventory } from './release-policy';

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

const version = process.argv[2];
if (!version) fail('Missing version argument');

const rawRoot = path.resolve('.release-assets/raw');
const rawTreeSitterRoot = path.resolve('.release-assets/raw-tree-sitter');
const publishRoot = path.resolve('.release-assets/publish');

rmSync(publishRoot, { recursive: true, force: true });
mkdirSync(publishRoot, { recursive: true });

if (!statSync(rawRoot, { throwIfNoEntry: false })) {
  fail(`Raw assets directory not found: ${rawRoot}`);
}

const targets = readdirSync(rawRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

if (!targets.length) fail('No target assets found under .release-assets/raw');

const checksums: string[] = [];

for (const target of targets) {
  const ext = target.startsWith('win32-') ? 'zip' : 'tar.gz';
  const fileName = `matec-v${version}-${target}.${ext}`;
  const outputPath = path.join(publishRoot, fileName);

  if (ext === 'tar.gz') {
    const tar = spawnSync('tar', ['-czf', outputPath, '-C', rawRoot, target], { stdio: 'inherit' });
    if (tar.status !== 0) fail(`Failed to create tar.gz for ${target}`);
  } else {
    const zip = spawnSync('zip', ['-r', outputPath, target], { cwd: rawRoot, stdio: 'inherit' });
    if (zip.status !== 0) fail(`Failed to create zip for ${target}`);
  }

  const hash = createHash('sha256').update(readFileSync(outputPath)).digest('hex');
  checksums.push(`${hash}  ${fileName}`);
  console.log(`[release] Prepared ${fileName}`);
}

if (statSync(rawTreeSitterRoot, { throwIfNoEntry: false })) {
  const treeSitterTargets = readdirSync(rawTreeSitterRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  for (const target of treeSitterTargets) {
    const ext = target.startsWith('win32-') ? 'zip' : 'tar.gz';
    const fileName = `tree-sitter-mate-v${version}-${target}.${ext}`;
    const outputPath = path.join(publishRoot, fileName);

    if (ext === 'tar.gz') {
      const tar = spawnSync('tar', ['-czf', outputPath, '-C', rawTreeSitterRoot, target], { stdio: 'inherit' });
      if (tar.status !== 0) fail(`Failed to create tree-sitter tar.gz for ${target}`);
    } else {
      const zip = spawnSync('zip', ['-r', outputPath, target], { cwd: rawTreeSitterRoot, stdio: 'inherit' });
      if (zip.status !== 0) fail(`Failed to create tree-sitter zip for ${target}`);
    }

    const hash = createHash('sha256').update(readFileSync(outputPath)).digest('hex');
    checksums.push(`${hash}  ${fileName}`);
    console.log(`[release] Prepared ${fileName}`);
  }
}

writeFileSync(path.join(publishRoot, 'checksums.txt'), `${checksums.join('\n')}\n`, 'utf8');
console.log('[release] Wrote checksums.txt');

const template = JSON.parse(readFileSync('packages/mate/templates/default/source.json', 'utf8'));
const inventory = createReleaseInventory(version, targets, template);
for (const asset of inventory.assets) {
  if (!statSync(path.join(publishRoot, asset.file), { throwIfNoEntry: false })?.isFile()) {
    fail(`Inventory artifact is missing: ${asset.file}`);
  }
}
writeFileSync(path.join(publishRoot, 'release-inventory.json'), `${JSON.stringify(inventory, null, 2)}\n`, 'utf8');
