import test from 'node:test';
import assert from 'node:assert/strict';
import { createPreviewNameFactory } from './preview-name.js';

test('rapid preview compilations cannot reuse a custom element name', () => {
  const next = createPreviewNameFactory(() => 1234);
  const names = Array.from({ length: 1000 }, () => next());
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.match(name, /^custom-component-[0-9]+-[0-9]+$/);
});

test('preview names remain unique when the clock moves backward', () => {
  let time = 2000;
  const next = createPreviewNameFactory(() => time);
  const first = next();
  time = 1000;
  const second = next();
  time = 2000;
  assert.equal(new Set([first, second, next()]).size, 3);
});
