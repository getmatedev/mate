import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

function fail(message: string): never {
  console.error(`[release smoke] ${message}`);
  process.exit(1);
}

function assertFile(filePath: string): void {
  if (!existsSync(filePath)) fail(`Expected file not found: ${filePath}`);
}

function assertWorkflowContains(value: string): void {
  const workflow = readFileSync('.github/workflows/release.yml', 'utf8');
  if (!workflow.includes(value)) fail(`Release workflow does not contain: ${value}`);
}

function assertWorkflowExcludes(value: string): void {
  const workflow = readFileSync('.github/workflows/release.yml', 'utf8');
  if (workflow.includes(value)) fail(`Release workflow should not contain: ${value}`);
}

function writeFixture(filePath: string, contents = 'fixture'): void {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, contents);
}

function run(args: string[]): void {
  const result = Bun.spawnSync(args, { stdout: 'inherit', stderr: 'inherit' });
  if (!result.success) fail(`Command failed: ${args.join(' ')}`);
}

const releaseAssetsDir = '.release-assets';

assertWorkflowContains('packages/compiler/dev/wasm/mate.wasm');
assertWorkflowContains('packages/tree-sitter-mate/dev/tree-sitter-mate.wasm');
assertWorkflowContains('packages/tree-sitter-mate/dist/artifacts/wasm/tree-sitter-mate.wasm');
assertWorkflowContains('packages/tree-sitter-mate/dist/artifacts/vendor/darwin-arm64');
assertWorkflowExcludes('packages/tree-sitter-mate/npm');

rmSync(releaseAssetsDir, { recursive: true, force: true });

try {
  writeFixture('.release-assets/bin/bin-darwin-arm64/matec');
  writeFixture('.release-assets/bin/bin-tree-sitter-darwin-arm64/tree-sitter-mate');
  writeFixture('.release-assets/wasm/mate.js', 'compiler js');
  writeFixture('.release-assets/wasm/packages/compiler/dev/wasm/mate.wasm', 'compiler wasm');
  writeFixture('.release-assets/wasm/tree-sitter-mate.wasm', 'grammar wasm');

  run([
    'bun',
    'scripts/release/package-target-artifact.ts',
    'darwin-arm64',
    '.release-assets/bin/bin-darwin-arm64/matec',
    '.release-assets/wasm/packages/compiler/dev/wasm/mate.wasm',
    '.release-assets/wasm/packages/tree-sitter-mate/dev/tree-sitter-mate.wasm',
    '.release-assets/raw',
  ]);

  run([
    'bun',
    'scripts/release/package-tree-sitter-artifact.ts',
    'darwin-arm64',
    '.release-assets/bin/bin-tree-sitter-darwin-arm64/tree-sitter-mate',
    '.release-assets/wasm/packages/tree-sitter-mate/dev/tree-sitter-mate.wasm',
    '.release-assets/raw-tree-sitter',
  ]);

  assertFile('.release-assets/raw/darwin-arm64/matec');
  assertFile('.release-assets/raw/darwin-arm64/mate.wasm');
  assertFile('.release-assets/raw/darwin-arm64/tree-sitter-mate.wasm');
  assertFile('.release-assets/raw-tree-sitter/darwin-arm64/tree-sitter-mate');
  assertFile('.release-assets/raw-tree-sitter/darwin-arm64/tree-sitter-mate.wasm');

  run([
    'bun',
    'scripts/release/copy-release-artifact.ts',
    '.release-assets/wasm/packages/compiler/dev/wasm/mate.js',
    '.release-assets/runtime/compiler/matec-runtime.js',
  ]);

  run([
    'bun',
    'scripts/release/copy-release-artifact.ts',
    '.release-assets/wasm/packages/tree-sitter-mate/dev/tree-sitter-mate.wasm',
    '.release-assets/runtime/tree-sitter/tree-sitter-mate.wasm',
  ]);

  assertFile('.release-assets/runtime/compiler/matec-runtime.js');
  assertFile('.release-assets/runtime/tree-sitter/tree-sitter-mate.wasm');

  console.log('[release smoke] Artifact packaging contract passed');
} finally {
  rmSync(releaseAssetsDir, { recursive: true, force: true });
}
