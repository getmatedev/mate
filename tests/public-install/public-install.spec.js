import { test, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir, release } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { artifactNames, detectTarget, installEnvironment, parseChecksums } from './helpers.js';
import { run, startServer, stopServer } from './processes.js';
import { verifyProjectChecks } from './project-checks.js';
import { graphSources, verifyGraphChecks } from './graph-checks.js';
import { verifyBundledSkills } from './skills-checks.js';
import { repairCases, verifyRepairPlans } from './repair-checks.js';

async function download(url) {
  const response = await fetch(url);
  assert.equal(response.status, 200, `${url}: HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

test('public CLI and native artifacts support create/dev/HMR/build/preview', async ({ page }, testInfo) => {
  const version = process.env.MATE_VERSION;
  const target = detectTarget(process.platform, process.arch);
  assert.equal(target, process.env.MATE_INSTALL_TARGET);
  const archives = artifactNames(version, target);
  const root = mkdtempSync(path.join(realpathSync(process.env.RUNNER_TEMP ?? tmpdir()), 'mate-public-consumer-'));
  const env = installEnvironment(process.env, root);
  const report = { version, target, os: release(), node: process.version, steps: [], packages: {}, archives: [] };
  const pageErrors = [];
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
    console.error(`Browser error: ${error.message}`);
  });
  let server;
  try {
    mkdirSync(env.HOME, { recursive: true });
    writeFileSync(env.NPM_CONFIG_USERCONFIG, 'registry=https://registry.npmjs.org/\n');
    report.bun = run('bun', ['--version'], root, env);
    const releaseUrl = `https://github.com/getmatedev/mate/releases/download/v${version}`;
    const inventory = JSON.parse((await download(`${releaseUrl}/release-inventory.json`)).toString());
    assert.equal(inventory.version, version);
    const checksums = parseChecksums((await download(`${releaseUrl}/checksums.txt`)).toString());
    const fixture = readFileSync(new URL('./nested-counter.mate', import.meta.url), 'utf8');
    const fixturePath = path.join(root, 'public-counter.mate');
    writeFileSync(fixturePath, fixture);

    for (const [index, filename] of archives.entries()) {
      const contents = await download(`${releaseUrl}/${filename}`);
      const checksum = createHash('sha256').update(contents).digest('hex');
      assert.equal(checksum, checksums.get(filename));
      const archive = path.join(root, filename);
      const destination = path.join(root, `native-${index}`);
      writeFileSync(archive, contents);
      mkdirSync(destination);
      const tar = process.platform === 'win32'
        ? path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
      run(tar, ['-xf', archive, '-C', destination], root, env);
      const name = index === 0 ? 'matec' : 'tree-sitter-mate';
      const binary = path.join(destination, target, `${name}${process.platform === 'win32' ? '.exe' : ''}`);
      assert.match(run(binary, ['--help'], root, env), /Usage/);
      if (index === 0) {
        const output = path.join(root, 'public-counter.js');
        run(binary, [fixturePath, '--output', output], root, env);
        assert.ok(readFileSync(output, 'utf8').includes('<strong>${this.count}</strong>'));
        if (process.env.MATE_VERIFY_PROJECT_CHECK === '1') {
          report.projectCheck = { native: verifyProjectChecks({ command: binary, root, env }) };
        }
        if (process.env.MATE_VERIFY_GRAPH === '1') {
          report.componentGraph = { native: verifyGraphChecks({ command: binary, root, env }) };
        }
        if (process.env.MATE_VERIFY_SKILLS === '1') {
          report.bundledSkills = { native: verifyBundledSkills({ command: binary, root, env, version }) };
        }
        if (process.env.MATE_VERIFY_REPAIR_PLANS === '1') {
          report.repairPlans = { native: verifyRepairPlans({ command: binary, root, env }) };
        }
      } else {
        const ast = run(binary, [fixturePath], root, env);
        assert.match(ast, /^\(program/);
        assert.doesNotMatch(ast, /\(ERROR/);
      }
      report.archives.push({ filename, sha256: checksum, executed: true });
    }
    report.steps.push('anonymous native downloads/checksums/execution');

    const bootstrap = path.join(root, 'bootstrap');
    mkdirSync(bootstrap);
    writeFileSync(path.join(bootstrap, 'package.json'), JSON.stringify({
      private: true, dependencies: { '@getmate/mate': version },
    }));
    run('bun', ['install'], bootstrap, env);
    run('bun', ['pm', 'trust', '@getmate/mate'], bootstrap, env);
    const bootstrapRequire = createRequire(path.join(bootstrap, 'package.json'));
    const cli = path.join(path.dirname(bootstrapRequire.resolve('@getmate/mate')), 'bin', 'mate.js');
    assert.equal(run('node', [cli, '--version'], root, env), version);
    if (process.env.MATE_VERIFY_PROJECT_CHECK === '1') {
      report.projectCheck.facade = verifyProjectChecks({ command: 'node', args: [cli], root, env });
    }
    let graphRuntime;
    if (process.env.MATE_VERIFY_GRAPH === '1') {
      const { Matec } = await import(pathToFileURL(bootstrapRequire.resolve('@getmate/mate')).href);
      graphRuntime = await Matec();
      report.componentGraph.facade = verifyGraphChecks({ command: 'node', args: [cli], root, env,
        graphSource: graphRuntime.graph, checkSource: graphRuntime.check });
      assert.equal(report.componentGraph.native.graphHash, report.componentGraph.facade.graphHash);
    }
    let skillsRuntime;
    if (process.env.MATE_VERIFY_SKILLS === '1') {
      const { Matec } = await import(pathToFileURL(bootstrapRequire.resolve('@getmate/mate')).href);
      skillsRuntime = graphRuntime ?? await Matec();
      report.bundledSkills.facade = verifyBundledSkills({ command: 'node', args: [cli], root, env, version, runtime: skillsRuntime });
    }
    let repairRuntime;
    if (process.env.MATE_VERIFY_REPAIR_PLANS === '1') {
      const { Matec } = await import(pathToFileURL(bootstrapRequire.resolve('@getmate/mate')).href);
      repairRuntime = skillsRuntime ?? graphRuntime ?? await Matec();
      report.repairPlans.facade = verifyRepairPlans({ command: 'node', args: [cli], root, env, runtime: repairRuntime });
    }
    const delegatedOutput = path.join(root, 'delegated-counter.js');
    run('node', [cli, fixturePath, '--output', delegatedOutput], root, env);
    assert.ok(readFileSync(delegatedOutput, 'utf8').includes('<strong>${this.count}</strong>'));
    run('node', [cli, 'create', 'consumer-app'], root, env);
    const app = path.join(root, 'consumer-app');
    const packageFile = path.join(app, 'package.json');
    const metadata = JSON.parse(readFileSync(packageFile, 'utf8'));
    assert.equal(metadata.devDependencies['@getmate/mate'], `^${version}`);
    assert.equal(metadata.license, 'MIT');
    report.template = JSON.parse(readFileSync(path.join(app, 'source.json'), 'utf8'));
    assert.equal(report.template.revision, inventory.template.revision);
    metadata.devDependencies['@getmate/mate'] = version;
    if (graphRuntime || skillsRuntime || repairRuntime) metadata.devDependencies['@getmate/compiler'] = version;
    writeFileSync(packageFile, JSON.stringify(metadata));
    run('bun', ['install'], app, env);
    run('bun', ['pm', 'trust', '@getmate/mate'], app, env);
    const appRequire = createRequire(packageFile);
    for (const name of ['@getmate/mate', '@getmate/compiler', '@getmate/tree-sitter-mate', '@getmate/vite-plugin']) {
      const entrypoint = realpathSync(appRequire.resolve(name));
      assert.ok(entrypoint.startsWith(`${realpathSync(root)}${path.sep}`), `${name} escaped the isolated installation`);
      const packageRoot = name === '@getmate/compiler' || name === '@getmate/tree-sitter-mate'
        ? path.resolve(path.dirname(entrypoint), '../../..') : path.dirname(entrypoint);
      const installed = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
      assert.equal(installed.version, version);
      report.packages[name] = installed.version;
    }
    report.steps.push('public npm CLI create/install with exact runtime versions');

    const counter = path.join(app, 'src/counter.mate');
    writeFileSync(counter, fixture);
    // Creating entries on a running Vite server can reload the page between WASM
    // initialization and the offline check. Finish fixture writes before startup.
    if (graphRuntime) {
      writeFileSync(path.join(app, 'graph-runtime.html'), `<!doctype html><title>Graph verification</title>
        <script type="module">
          import { Matec as compiler } from '@getmate/compiler';
          import { Matec as facade } from '@getmate/mate';
          window.graphCompilers = Promise.all([compiler(), facade()]);
        </script>`);
    }
    if (skillsRuntime) {
      writeFileSync(path.join(app, 'skills-runtime.html'), `<!doctype html><title>Skills verification</title>
        <script type="module">
          import { Matec as compiler } from '@getmate/compiler';
          import { Matec as facade } from '@getmate/mate';
          window.skillsCompilers = Promise.all([compiler(), facade()]);
        </script>`);
    }
    if (repairRuntime) {
      writeFileSync(path.join(app, 'repair-runtime.html'), `<!doctype html><title>Repair verification</title>
        <script type="module">
          import { Matec as compiler } from '@getmate/compiler';
          import { Matec as facade } from '@getmate/mate';
          window.repairCompilers = Promise.all([compiler(), facade()]);
        </script>`);
    }
    server = await startServer('dev', app, env);
    if (graphRuntime) {
      await page.goto(`${server.url}/graph-runtime.html`);
      await page.waitForFunction(() => Boolean(window.graphCompilers));
      const snapshots = await page.evaluate(async sources => {
        const compilers = await window.graphCompilers;
        return compilers.map(compiler => [...sources, '<p />'].map(source => compiler.graph(source, 'src/graph.mate')));
      }, graphSources);
      for (const snapshotsForPackage of snapshots) {
        assert.deepEqual(snapshotsForPackage, [...graphSources, '<p />'].map(source => graphRuntime.graph(source, 'src/graph.mate')));
      }
      report.componentGraph.browser = { status: 'passed', packages: ['compiler', 'mate'], snapshots: graphSources.length + 1 };
    }
    if (skillsRuntime) {
      await page.goto(`${server.url}/skills-runtime.html`);
      await page.waitForFunction(async () => window.skillsCompilers && (await window.skillsCompilers).length === 2);
      await page.context().setOffline(true);
      let results;
      try {
        results = await page.evaluate(async () => (await window.skillsCompilers).map(compiler => {
          const catalog = compiler.skills();
          let failure;
          try { compiler.skill('language\0graph'); } catch (error) { failure = error.name; }
          return { catalog, guides: catalog.skills.map(skill => compiler.skill(skill.id)), failure };
        }));
      } finally {
        await page.context().setOffline(false);
      }
      for (const result of results) {
        assert.deepEqual(result.catalog, skillsRuntime.skills());
        assert.deepEqual(result.guides, skillsRuntime.skills().skills.map(skill => skillsRuntime.skill(skill.id)));
        assert.equal(result.failure, 'RangeError');
      }
      report.bundledSkills.browser = { status: 'passed', version, packages: ['compiler', 'mate'], offline: true };
    }
    if (repairRuntime) {
      await page.goto(`${server.url}/repair-runtime.html`);
      await page.waitForFunction(() => Boolean(window.repairCompilers));
      const sources = [...repairCases.map(example => example.source), '<p />'];
      const reports = await page.evaluate(async sources => (await window.repairCompilers)
        .map(compiler => sources.map(source => compiler.repairPlan(source, 'src/repair.mate'))), sources);
      for (const result of reports) assert.deepEqual(result, sources.map(source => repairRuntime.repairPlan(source, 'src/repair.mate')));
      report.repairPlans.browser = { status: 'passed', packages: ['compiler', 'mate'], cases: sources.length };
    }
    const devClient = await fetch(`${server.url}/@vite/client`, { headers: { 'sec-fetch-dest': 'script' } });
    assert.equal(devClient.status, 200, 'Vite development client must be served');
    assert.ok((await devClient.text()).includes('createHotContext'), 'Vite client response must be JavaScript, not an HTML fallback');
    await page.goto(server.url);
    const value = page.locator('.counter-value strong');
    await expect(value).toHaveText('0');
    await page.getByRole('button', { name: 'Increment', exact: true }).click();
    await expect(value).toHaveText('1');
    await page.evaluate(() => { window.__mateInstallDocument = 'preserved'; });
    writeFileSync(counter, fixture.replace('Clicks:', 'Taps:'));
    await expect(page.locator('.counter-value')).toContainText('Taps:');
    assert.equal(await page.evaluate(() => window.__mateInstallDocument), 'preserved');
    const count = Number(await value.textContent());
    assert.ok(Number.isFinite(count));
    await page.getByRole('button', { name: 'Increment', exact: true }).click();
    await expect(value).toHaveText(String(count + 1));
    report.steps.push('development nested-counter interaction and HMR without document reload');
    await stopServer(server);
    server = null;

    writeFileSync(counter, fixture);
    run('bun', ['run', 'build'], app, env);
    server = await startServer('preview', app, env);
    await page.goto(server.url);
    await expect(value).toHaveText('0');
    await page.getByRole('button', { name: 'Increment', exact: true }).click();
    await expect(value).toHaveText('1');
    expect(pageErrors).toEqual([]);
    report.steps.push('production build/preview and exact nested-counter regression');
    report.status = 'passed';
  } catch (error) {
    report.status = 'failed';
    report.error = error.message;
    report.pageErrors = pageErrors;
    report.serverLogs = server?.logs();
    console.error(JSON.stringify(report, null, 2));
    throw error;
  } finally {
    await stopServer(server);
    report.completedAt = new Date().toISOString();
    mkdirSync('reports', { recursive: true });
    const evidence = JSON.stringify(report, null, 2);
    writeFileSync(path.join('reports', `${target}.json`), `${evidence}\n`);
    await testInfo.attach('public-install-evidence', { body: evidence, contentType: 'application/json' });
    rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
