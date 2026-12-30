import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import matePlugin from '../index.js';

const source = "let { label = 'Title' } = props()\n<section>{label}</section>";

test('real compiler honors project/component/default precedence through transform', async () => {
  for (const project of [undefined, 'none', 'open', 'closed']) {
    const plugin = matePlugin({ shadow: project });
    for (const component of [undefined, 'none', 'open', 'closed']) {
      const input = component ? `${source}\n<!-- mate:shadow=${component} -->` : source;
      const result = await plugin.transform(input, '/shadow-test.mate');
      const expected = component ?? project ?? 'none';
      if (expected === 'none') {
        assert.match(result.code, /createRenderRoot\(\)/);
        assert.doesNotMatch(result.code, /static shadowRootOptions/);
      } else {
        assert.ok(result.code.includes(`static shadowRootOptions = { mode: '${expected}' };`));
        assert.doesNotMatch(result.code, /createRenderRoot\(\)/);
      }
      assert.ok(result.code.includes('${this.label}'));
      assert.ok(result.code.includes("defineComponent(tagName, ShadowTest)"));
      assert.doesNotMatch(result.code, /<!-- mate:shadow=/);
    }
  }
});

test('configured plugin reports original source coordinates and recovers', async () => {
  const invalid = 'let { count } = props()\n<button onclick={count++}>Bad</button>';
  for (const shadow of [undefined, 'none', 'open', 'closed']) {
    const plugin = matePlugin({ shadow });
    await assert.rejects(plugin.transform(invalid, '/invalid-shadow.mate'), {
      name: 'SyntaxError', message: /^Mate 2:18: prop 'count' is read-only/,
    });
    await assert.rejects(plugin.transform(`<!-- mate:shadow=closed -->\n${invalid}`, '/authored-shadow.mate'), {
      name: 'SyntaxError', message: /^Mate 3:18: prop 'count' is read-only/,
    });
    await assert.rejects(plugin.transform('<!-- mate:shadow=invalid -->\n<p>Bad</p>', '/invalid-mode.mate'), {
      name: 'SyntaxError', message: /^Mate 1:1: .*shadow mode/,
    });
    assert.ok((await plugin.transform(source, '/valid-shadow.mate')).code.includes('${this.label}'));
  }
});

test('project defaults preserve unrelated syntax-error coordinates', async () => {
  const invalid = 'let count = 0\n<p>{count + }</p>';
  let baseline;
  try {
    await matePlugin().transform(invalid, '/syntax-shadow.mate');
  } catch (error) {
    baseline = error;
  }
  assert.ok(baseline instanceof SyntaxError);
  for (const shadow of ['none', 'open', 'closed']) {
    await assert.rejects(matePlugin({ shadow }).transform(invalid, '/syntax-shadow.mate'), {
      name: 'SyntaxError', message: baseline.message,
    });
  }
});

test('real load hook compiles the authored file with its project shadow default', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mate-shadow-plugin-'));
  const input = path.join(directory, 'loaded-shadow.mate');
  try {
    await writeFile(input, source, 'utf8');
    const output = await matePlugin({ shadow: 'open' }).load(input);
    assert.ok(output.includes("static shadowRootOptions = { mode: 'open' };"));
    assert.ok(output.includes('${this.label}'));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
