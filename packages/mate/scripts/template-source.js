import { createHash } from 'node:crypto';

function ordered(value) {
  if (Array.isArray(value)) return value.map(ordered);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, ordered(value[key])]));
  }
  return value;
}

export function withMateDependency(source, version) {
  return {
    ...source,
    devDependencies: { ...source.devDependencies, '@getmate/mate': `^${version}` },
  };
}

export function fileDigest(name, contents) {
  let normalized = contents;
  if (name === 'package.json') {
    const metadata = JSON.parse(contents.toString());
    if (metadata.devDependencies) {
      delete metadata.devDependencies['@getmate/mate'];
      if (Object.keys(metadata.devDependencies).length === 0) delete metadata.devDependencies;
    }
    normalized = JSON.stringify(ordered(metadata));
  }
  return createHash('sha256').update(normalized).digest('hex');
}

export function snapshotDifferences(expected, actual) {
  return [...new Set([...Object.keys(expected), ...Object.keys(actual)])]
    .filter((name) => expected[name] !== actual[name])
    .sort();
}
