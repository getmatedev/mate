#!/usr/bin/env bun

import { appendFileSync, mkdirSync } from 'node:fs';

type Check = {
  bucket: 'pass' | 'fail' | 'pending' | 'skipping' | 'cancel' | string;
  name: string;
  state: string;
  workflow?: string;
  link?: string;
};

type CliOptions = {
  pr: string;
  sessionID?: string;
  continueLast: boolean;
  cronTag?: string;
  dryRun: boolean;
};

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    pr: process.env.PR_NUMBER ?? '',
    sessionID: process.env.OPENCODE_SESSION_ID,
    continueLast: false,
    cronTag: process.env.OPENCODE_CI_CRON_TAG,
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--pr' && argv[i + 1]) {
      options.pr = argv[i + 1];
      i += 1;
      continue;
    }
    if (arg === '--session' && argv[i + 1]) {
      options.sessionID = argv[i + 1];
      i += 1;
      continue;
    }
    if (arg === '--continue') {
      options.continueLast = true;
      continue;
    }
    if (arg === '--cron-tag' && argv[i + 1]) {
      options.cronTag = argv[i + 1];
      i += 1;
      continue;
    }
    if (arg === '--dry-run') {
      options.dryRun = true;
    }
  }

  if (!options.pr) {
    throw new Error('Missing PR number. Use --pr <number> or set PR_NUMBER.');
  }

  if (!options.sessionID && !options.continueLast) {
    throw new Error('Provide --session <id> or use --continue.');
  }

  return options;
}

function run(command: string[]): string {
  const proc = Bun.spawnSync(command, {
    stdout: 'pipe',
    stderr: 'pipe',
    env: process.env,
  });

  const out = proc.stdout.toString();
  const err = proc.stderr.toString();

  if (proc.exitCode !== 0) {
    throw new Error(`${command.join(' ')} failed (${proc.exitCode}): ${err || out}`);
  }

  return out;
}

function ensureTmpDir() {
  mkdirSync('.tmp/ci-watch', { recursive: true });
}

function appendRunLog(pr: string, message: string) {
  ensureTmpDir();
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] pr=${pr} ${message}\n`;
  appendFileSync('.tmp/ci-watch/ci-check-opencode.log', line, { encoding: 'utf8' });
}

async function persistChecks(pr: string, checks: Check[]) {
  ensureTmpDir();
  await Bun.write(`.tmp/ci-watch/pr-${pr}-checks.json`, JSON.stringify(checks, null, 2));
}

function getChecks(pr: string): Check[] {
  try {
    const output = run(['gh', 'pr', 'checks', pr, '--json', 'bucket,name,state,workflow,link']);
    return JSON.parse(output) as Check[];
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('HTTP 401') || message.includes('Requires authentication')) {
      throw new Error('GitHub auth missing for cron context. Set GH_TOKEN (for example in .tmp/ci-watch/.env).');
    }
    throw error;
  }
}

function getStatus(checks: Check[]): 'pass' | 'fail' | 'pending' {
  if (checks.some((check) => check.bucket === 'fail')) {
    return 'fail';
  }

  if (checks.some((check) => check.bucket === 'pending')) {
    return 'pending';
  }

  return 'pass';
}

function updateCron(cronTag: string, dryRun: boolean) {
  if (!cronTag) {
    return;
  }

  const current = Bun.spawnSync(['crontab', '-l'], { stdout: 'pipe', stderr: 'pipe' });
  const raw = current.exitCode === 0 ? current.stdout.toString() : '';
  const next = raw
    .split('\n')
    .filter((line) => line.trim() && !line.includes(cronTag))
    .join('\n');

  if (dryRun) {
    console.log(`[dry-run] would remove cron entries with tag ${cronTag}`);
    appendRunLog('n/a', `dry-run cron remove tag=${cronTag}`);
    return;
  }

  const write = Bun.spawnSync(['crontab', '-'], {
    stdin: next.length > 0 ? `${next}\n` : '',
    stdout: 'pipe',
    stderr: 'pipe',
  });

  if (write.exitCode !== 0) {
    const out = write.stdout.toString();
    const err = write.stderr.toString();
    throw new Error(`crontab update failed (${write.exitCode}): ${err || out}`);
  }
}

function sendToOpenCode(options: CliOptions, message: string) {
  const command = ['opencode', 'run'];

  if (options.sessionID) {
    command.push('--session', options.sessionID);
  } else if (options.continueLast) {
    command.push('--continue');
  }

  command.push(message);

  if (options.dryRun) {
    console.log('[dry-run] would execute:', command.join(' '));
    return;
  }

  run(command);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  ensureTmpDir();
  appendRunLog(options.pr, 'start');
  const checks = getChecks(options.pr);
  await persistChecks(options.pr, checks);
  const status = getStatus(checks);
  appendRunLog(options.pr, `status=${status}`);

  if (status === 'pending') {
    console.log(`PR #${options.pr}: checks pending`);
    appendRunLog(options.pr, 'pending, watcher continues');
    return;
  }

  updateCron(options.cronTag ?? '', options.dryRun);

  if (status === 'pass') {
    console.log(`PR #${options.pr}: checks passed, cron watcher stopped`);
    appendRunLog(options.pr, 'pass, watcher stopped');
    return;
  }

  const failingChecks = checks.filter((check) => check.bucket === 'fail');
  const checksText = failingChecks
    .map((check) => `- ${check.workflow ?? 'workflow'} / ${check.name} (${check.state}) ${check.link ?? ''}`)
    .join('\n');

  const message = [
    `CI failed for PR #${options.pr}.`,
    'Please inspect the failed checks and fix them proactively.',
    '',
    'Failed checks:',
    checksText,
    '',
    'Actions:',
    '1) Run `gh pr checks <pr-number>`',
    '2) Inspect logs with `gh run view <run-id> --job <job-id> --log`',
    '3) Apply fix, commit, and push',
  ].join('\n');

  sendToOpenCode(options, message);
  console.log(`PR #${options.pr}: checks failed, cron watcher stopped and OpenCode notified`);
  appendRunLog(options.pr, 'fail, watcher stopped, opencode notified');
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  appendRunLog(process.env.PR_NUMBER ?? 'unknown', `error=${message}`);
  process.exit(1);
});
