#!/usr/bin/env bun

import { appendFileSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';

const CI_WATCH_DIR = '.opencode/tmp/ci-watch';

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
  testMessage?: string;
};

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    pr: process.env.PR_NUMBER ?? '',
    sessionID: undefined,
    continueLast: false,
    cronTag: process.env.OPENCODE_CI_CRON_TAG,
    dryRun: false,
    testMessage: undefined,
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
      continue;
    }
    if (arg === '--test-message') {
      const candidate = argv[i + 1];
      if (candidate && !candidate.startsWith('--')) {
        options.testMessage = candidate;
        i += 1;
      } else {
        options.testMessage = 'CI watcher test notification from ci-check-opencode.ts';
      }
    }
  }

  if (!options.testMessage && !options.pr) {
    throw new Error('Missing PR number. Use --pr <number> or set PR_NUMBER.');
  }

  if (!options.sessionID && !options.continueLast) {
    throw new Error('Provide --session <id> or use --continue.');
  }

  if (options.testMessage && !options.sessionID) {
    throw new Error('Test mode requires --session <id> to guarantee delivery to the expected session.');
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

function ensureCommandAvailable(command: string, context: string) {
  const which = Bun.spawnSync(['which', command], {
    stdout: 'pipe',
    stderr: 'pipe',
    env: process.env,
  });

  if (which.exitCode !== 0) {
    throw new Error(`Missing required command: ${command}. ${context}`);
  }
}

function ensureTmpDir() {
  mkdirSync(CI_WATCH_DIR, { recursive: true });
}

function sanitizeForFileName(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '-');
}

function getPrLogPath(pr: string): string {
  return `${CI_WATCH_DIR}/pr-${sanitizeForFileName(pr)}.log`;
}

function appendRunLog(pr: string, message: string) {
  ensureTmpDir();
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] pr=${pr} ${message}\n`;
  appendFileSync(getPrLogPath(pr), line, { encoding: 'utf8' });
}

function getChecks(pr: string): Check[] {
  try {
    const output = run(['gh', 'pr', 'checks', pr, '--json', 'bucket,name,state,workflow,link']);
    return JSON.parse(output) as Check[];
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('HTTP 401') || message.includes('Requires authentication')) {
      throw new Error(
        `GitHub auth unavailable in cron context. Cron may not access your gh keyring. ` +
          `Set HOME/GH_CONFIG_DIR for gh config or provide GH_TOKEN (for example in ${CI_WATCH_DIR}/.env).`,
      );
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

function updateCron(pr: string, cronTag: string, dryRun: boolean) {
  if (!cronTag) {
    return;
  }

  ensureCommandAvailable('crontab', 'Install crontab or run without --cron-tag.');

  const current = Bun.spawnSync(['crontab', '-l'], { stdout: 'pipe', stderr: 'pipe' });
  const raw = current.exitCode === 0 ? current.stdout.toString() : '';
  const next = raw
    .split('\n')
    .filter((line) => line.trim() && !line.includes(cronTag))
    .join('\n');

  if (dryRun) {
    console.log(`[dry-run] would remove cron entries with tag ${cronTag}`);
    appendRunLog(pr, `dry-run cron remove tag=${cronTag}`);
    return;
  }

  const crontabFile = `${CI_WATCH_DIR}/.crontab-${process.pid}.tmp`;
  writeFileSync(crontabFile, next.length > 0 ? `${next}\n` : '', { encoding: 'utf8' });

  const write = Bun.spawnSync(['crontab', crontabFile], {
    stdout: 'pipe',
    stderr: 'pipe',
  });

  try {
    unlinkSync(crontabFile);
  } catch {}

  if (write.exitCode !== 0) {
    const out = write.stdout.toString();
    const err = write.stderr.toString();
    throw new Error(`crontab update failed (${write.exitCode}): ${err || out}`);
  }
}

function sendToOpenCode(options: CliOptions, message: string) {
  ensureCommandAvailable('opencode', 'Install OpenCode CLI or remove automated notification flow.');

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

  if (options.testMessage) {
    sendToOpenCode(options, options.testMessage);
    console.log('Test notification sent to OpenCode session');
    return;
  }

  ensureCommandAvailable('gh', 'Install GitHub CLI and authenticate with `gh auth login`.');
  ensureTmpDir();
  appendRunLog(options.pr, 'start');
  const checks = getChecks(options.pr);
  const status = getStatus(checks);
  appendRunLog(options.pr, `status=${status}`);

  if (status === 'pending') {
    console.log(`PR #${options.pr}: checks pending`);
    appendRunLog(options.pr, 'pending, watcher continues');
    return;
  }

  updateCron(options.pr, options.cronTag ?? '', options.dryRun);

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
