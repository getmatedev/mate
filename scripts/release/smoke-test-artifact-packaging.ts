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

function run(args: string[], env: Record<string, string> = {}): void {
  const result = Bun.spawnSync(args, { stdout: 'inherit', stderr: 'inherit', env: { ...process.env, ...env } });
  if (!result.success) fail(`Command failed: ${args.join(' ')}`);
}

function assertFileContains(filePath: string, value: string): void {
  assertFile(filePath);
  const contents = readFileSync(filePath, 'utf8');
  if (!contents.includes(value)) fail(`Expected ${filePath} to contain: ${value}`);
}

const releaseAssetsDir = '.release-assets';

assertWorkflowContains('packages/compiler/dev/wasm/mate.wasm');
assertWorkflowContains('packages/tree-sitter-mate/dev/tree-sitter-mate.wasm');
assertWorkflowContains('scripts/release/prepare-tree-sitter-runtime-package.ts');
assertWorkflowContains('release-preflight');
assertWorkflowContains('needs.release-preflight.outputs.should_release');
assertWorkflowExcludes('packages/tree-sitter-mate/npm');

rmSync(releaseAssetsDir, { recursive: true, force: true });

try {
  writeFixture('.release-assets/bin/bin-darwin-arm64/matec');
  writeFixture('.release-assets/bin/bin-tree-sitter-darwin-arm64/tree-sitter-mate');
  writeFixture('.release-assets/wasm/mate.js', 'compiler js');
  writeFixture('.release-assets/wasm/packages/compiler/dev/wasm/mate.wasm', 'compiler wasm');
  writeFixture('.release-assets/wasm/tree-sitter-mate.wasm', 'grammar wasm');
  writeFixture('.release-assets/tree-sitter-package/scripts/runtime-template/index.js', 'export function parseMate() {}');
  writeFixture('.release-assets/tree-sitter-package/scripts/runtime-template/index.d.ts', 'export function parseMate(): void;');
  writeFixture('.release-assets/tree-sitter-package/dev/queries/highlights.scm');
  writeFixture('.release-assets/tree-sitter-package/dev/queries/injections.scm');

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
    'scripts/release/prepare-tree-sitter-runtime-package.ts',
    '.release-assets/wasm/packages/tree-sitter-mate/dev/tree-sitter-mate.wasm',
    '.release-assets/raw-tree-sitter/darwin-arm64',
    '.release-assets/tree-sitter-package',
  ]);

  assertFile('.release-assets/runtime/compiler/matec-runtime.js');
  assertFile('.release-assets/tree-sitter-package/dist/artifacts/wasm/index.js');
  assertFile('.release-assets/tree-sitter-package/dist/artifacts/wasm/index.d.ts');
  assertFile('.release-assets/tree-sitter-package/dist/artifacts/wasm/tree-sitter-mate.wasm');
  assertFile('.release-assets/tree-sitter-package/dist/artifacts/queries/highlights.scm');
  assertFile('.release-assets/tree-sitter-package/dist/artifacts/vendor/darwin-arm64/tree-sitter-mate');
  assertFile('.release-assets/tree-sitter-package/dist/bin/tree-sitter-mate.js');

  const currentSha = 'a'.repeat(40);
  const staleSha = 'b'.repeat(40);
  run(['bun', 'scripts/release/check-release-head.ts', 'workflow_run', currentSha, currentSha, 'beta'], {
    GITHUB_OUTPUT: '.release-assets/current-release-head.out',
  });
  run(['bun', 'scripts/release/check-release-head.ts', 'workflow_run', staleSha, currentSha, 'beta'], {
    GITHUB_OUTPUT: '.release-assets/stale-release-head.out',
  });
  run(['bun', 'scripts/release/check-release-head.ts', 'workflow_dispatch', currentSha, currentSha, 'beta'], {
    GITHUB_OUTPUT: '.release-assets/manual-release-head.out',
  });

  assertFileContains('.release-assets/current-release-head.out', 'should_release=true');
  assertFileContains('.release-assets/stale-release-head.out', 'should_release=false');
  assertFileContains('.release-assets/manual-release-head.out', 'should_release=true');

  for (const [head, current, tested, allowed] of [
    [currentSha, currentSha, currentSha, 'true'],
    [staleSha, staleSha, currentSha, 'false'],
    [currentSha, staleSha, currentSha, 'false'],
  ]) {
    const output = `.release-assets/dispatch-${head}-${current}.out`;
    run(['bun', 'scripts/release/check-release-head.ts', 'workflow_dispatch', head, current, 'beta', tested], { GITHUB_OUTPUT: output });
    assertFileContains(output, `should_release=${allowed}`);
  }

  for (const event of ['workflow_run', 'workflow_dispatch']) {
    const output = `.release-assets/main-${event}.out`;
    run(['bun', 'scripts/release/check-release-head.ts', event, currentSha, currentSha, 'main'], { GITHUB_OUTPUT: output });
    assertFileContains(output, 'should_release=true');
  }

  console.log('[release smoke] Artifact packaging contract passed');
} finally {
  rmSync(releaseAssetsDir, { recursive: true, force: true });
}
