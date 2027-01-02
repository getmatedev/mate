import skills from '../../packages/compiler/dev/src/skills.json';

const bundledSources = new Set(skills.flatMap(skill => skill.sources.map(source => source.path)));

export type Comparison = { base: string; head: string; mergeBase: boolean };

export function isCommit(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{40}$/.test(value) && !/^0+$/.test(value);
}

export function requiresFullValidation(files: readonly string[]): boolean {
  return files.length === 0 || files.some((file) => {
    if (!file || /[\\\x00-\x1f\x7f]/.test(file) || file.split('/').some((part) => !part || part === '.' || part === '..')) return true;
    if (bundledSources.has(file)) return true;
    return !(['README.md', 'CONTRIBUTING.md'].includes(file) || /^(docs|vault)\/.+\.md$/.test(file));
  });
}

export function comparisonForEvent(eventName: string, payload: unknown): Comparison | null {
  const event = payload as { before?: unknown; after?: unknown; pull_request?: { base?: { sha?: unknown }; head?: { sha?: unknown } } } | null;
  const base = eventName === 'push' ? event?.before : event?.pull_request?.base?.sha;
  const head = eventName === 'push' ? event?.after : event?.pull_request?.head?.sha;
  if (!['push', 'pull_request'].includes(eventName) || !isCommit(base) || !isCommit(head)) return null;
  return { base, head, mergeBase: eventName === 'pull_request' };
}

export function assertClassification(result: string, fullValidation: string): boolean {
  if (result !== 'success' || !['true', 'false'].includes(fullValidation)) {
    throw new Error('CI classification did not complete successfully with a valid result');
  }
  return fullValidation === 'true';
}
