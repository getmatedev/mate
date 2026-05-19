import { confirm, intro, isCancel, log, multiselect, outro, spinner } from '@clack/prompts';

type TaskId = 'grammar' | 'parser' | 'playground';

const args = new Set(process.argv.slice(2));
const yes = args.has('--yes');
const help = args.has('--help') || args.has('-h');
const debug = args.has('--debug');
const grammarOnly = args.has('--grammar');
const parserOnly = args.has('--parser');
const playgroundOnly = args.has('--playground');

const root = process.cwd();

const taskOrder: TaskId[] = ['grammar', 'parser', 'playground'];

const taskMeta: Record<TaskId, { label: string; hint: string; command: string[] }> = {
  grammar: {
    label: 'tree-sitter-mate',
    hint: 'Generate and build tree-sitter-mate artifacts',
    command: ['bun', 'run', '--filter', '@getmate/tree-sitter-mate', 'build'],
  },
  parser: {
    label: 'mate-parser',
    hint: 'Build mate-parser Rust CLI and WASM artifacts',
    command: ['bun', 'run', '--filter', '@getmate/mate-parser', 'build'],
  },
  playground: {
    label: 'Playground Build',
    hint: 'Build playground-related packages',
    command: ['bun', 'run', '--filter', '@getmate/playground', 'build'],
  },
};

const debugLog = (...values: unknown[]) => {
  if (!debug) return;
  console.log('[setup:debug]', ...values);
};

if (help) {
  console.log('Mate Setup');
  console.log('');
  console.log('Usage:');
  console.log('  bun run setup');
  console.log('  bun run setup -- --yes');
  console.log('  bun run setup -- --debug');
  console.log('  bun run setup -- --grammar');
  console.log('  bun run setup -- --parser');
  console.log('  bun run setup -- --playground');
  process.exit(0);
}

const run = async (cmd: string[]) => {
  debugLog('run', cmd.join(' '));
  const proc = Bun.spawn(cmd, {
    cwd: root,
    stdout: 'pipe',
    stderr: 'pipe',
  });

  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);

  const out = stdout.trim();
  const err = stderr.trim();
  debugLog('exit', exitCode, 'stdout', out || '<empty>', 'stderr', err || '<empty>');

  return { exitCode, stdout: out, stderr: err };
};

const runTask = async (taskId: TaskId) => {
  const task = taskMeta[taskId];
  const s = spinner();
  s.start(`Running ${task.label}`);

  const result = await run(task.command);
  if (result.exitCode !== 0) {
    s.stop(`${task.label} failed`);
    throw new Error(result.stderr || result.stdout || `${task.label} failed`);
  }

  s.stop(`✅ ${task.label}`);

  if (taskId === 'parser') {
    const parserWasmDir = `${root}/src/mate-parser/wasm`;
    const runtimeDir = `${root}/packages/mate`;
    const artifacts = ['mate.js', 'mate.wasm'];

    for (const file of artifacts) {
      const source = Bun.file(`${parserWasmDir}/${file}`);
      if (!(await source.exists())) {
        throw new Error(`Missing parser artifact: ${parserWasmDir}/${file}`);
      }
      await Bun.write(`${runtimeDir}/${file}`, source);
    }

    for (const file of artifacts) {
      const destination = Bun.file(`${runtimeDir}/${file}`);
      if (!(await destination.exists())) {
        throw new Error(`Missing runtime artifact after setup: ${runtimeDir}/${file}`);
      }
    }
  }
};

const chooseTasks = async (): Promise<TaskId[]> => {
  const explicit: TaskId[] = [];
  if (grammarOnly) explicit.push('grammar');
  if (parserOnly) explicit.push('parser');
  if (playgroundOnly) explicit.push('playground');
  if (explicit.length > 0) return explicit;

  if (yes) return ['grammar', 'parser', 'playground'];

  const selection = await multiselect({
    message: 'Select setup tasks',
    options: taskOrder.map((id) => ({
      value: id,
      label: taskMeta[id].label,
      hint: taskMeta[id].hint,
    })),
    initialValues: ['grammar', 'parser', 'playground'],
    required: true,
  });

  if (isCancel(selection)) {
    outro('Cancelled by user');
    process.exit(1);
  }

  return selection as TaskId[];
};

intro('Mate Setup');
log.info('ℹ️ Setup may download/install build-time dependencies (cargo/npm toolchain artifacts) when required by selected tasks.');

const selected = await chooseTasks();

if (selected.length === 0) {
  const shouldExit = await confirm({
    message: 'No tasks selected. Exit setup?',
    initialValue: true,
  });

  if (isCancel(shouldExit) || !shouldExit) {
    outro('Cancelled by user');
    process.exit(1);
  }

  outro('Nothing to run');
  process.exit(0);
}

try {
  for (const taskId of selected) {
    await runTask(taskId);
  }
} catch (error) {
  log.error(`❌ ${error instanceof Error ? error.message : String(error)}`);
  outro('❌ Setup failed');
  process.exit(1);
}
