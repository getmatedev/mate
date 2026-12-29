import { appendFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { comparisonForEvent, isCommit, requiresFullValidation } from './validation-policy';

type Scope = { fullValidation: boolean; reason: string; base?: string; head?: string };

function git(cwd: string, args: string[]): string {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Cannot inspect git comparison: ${args[0]}`);
  return result.stdout;
}

export function detectChanges(eventName: string, payload: unknown, cwd: string, checkoutSha: string): Scope {
  const full = (reason: string): Scope => ({ fullValidation: true, reason });
  const comparison = comparisonForEvent(eventName, payload);
  if (!comparison) return full('Manual, unsupported, initial, or missing comparison: full validation');
  try {
    if (!isCommit(checkoutSha) || git(cwd, ['rev-parse', 'HEAD']).trim() !== checkoutSha) return full('Unverified checkout: full validation');
    if (!comparison.mergeBase && comparison.head !== checkoutSha) return full('Push head differs from checkout: full validation');
    git(cwd, ['merge-base', '--is-ancestor', comparison.head, checkoutSha]);
    if (comparison.mergeBase) git(cwd, ['merge-base', '--is-ancestor', comparison.base, checkoutSha]);
    const base = comparison.mergeBase ? git(cwd, ['merge-base', comparison.base, comparison.head]).trim() : comparison.base;
    // Inspect both sides of renames; a source file renamed into docs is still a product change.
    const files = git(cwd, ['diff', '--name-only', '--no-renames', '-z', base, comparison.head]).split('\0').filter(Boolean);
    const fullValidation = requiresFullValidation(files);
    return { fullValidation, base, head: comparison.head, reason: fullValidation ? 'Product, unknown, or empty changes: full validation' : 'Allowlisted Markdown changes only: lightweight validation' };
  } catch {
    return full('Unavailable or inconsistent git history: full validation');
  }
}

export function checkDocumentationDiff(scope: Scope, cwd: string): void {
  if (scope.fullValidation) return;
  if (!isCommit(scope.base) || !isCommit(scope.head)) throw new Error('Missing documentation comparison');
  const result = spawnSync('git', ['diff', '--check', scope.base, scope.head], { cwd, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Documentation whitespace check failed:\n${result.stdout}${result.stderr}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let payload: unknown;
  try { payload = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH ?? '', 'utf8')); } catch { payload = null; }
  const scope = detectChanges(process.env.GITHUB_EVENT_NAME ?? '', payload, process.cwd(), process.env.GITHUB_SHA ?? '');
  checkDocumentationDiff(scope, process.cwd());
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `full_validation=${scope.fullValidation}\n`);
  console.log(`[ci] ${scope.reason}`);
}
