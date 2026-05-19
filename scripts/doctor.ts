import { intro, outro, log, confirm, spinner, isCancel, multiselect, select } from '@clack/prompts';

const ANSI = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  gray: '\x1b[90m',
};

const green = (text: string) => `${ANSI.green}${text}${ANSI.reset}`;
const red = (text: string) => `${ANSI.red}${text}${ANSI.reset}`;
const gray = (text: string) => `${ANSI.gray}${text}${ANSI.reset}`;

const homeDir = process.env.HOME ?? '';
const platform = process.platform;
const isMac = platform === 'darwin';
const isLinux = platform === 'linux';
const isWindows = platform === 'win32';
const args = new Set(process.argv.slice(2));
const yes = args.has('--yes');
const autoInstall = args.has('--install-missing') || yes;
const debug = args.has('--debug');
const help = args.has('--help') || args.has('-h');

const debugLog = (...values: unknown[]) => {
  if (!debug) return;
  console.log('[doctor:debug]', ...values);
};

const quoteForShell = (value: string) => {
  if (isWindows) return `"${value.replace(/"/g, '\\"')}"`;
  return `'${value.replace(/'/g, `'"'"'`)}'`;
};

const shellRcCandidates = () => {
  if (isWindows) {
    const profile = process.env.USERPROFILE ?? '';
    const defaultProfile = profile
      ? `${profile}\\Documents\\PowerShell\\Microsoft.PowerShell_profile.ps1`
      : 'Microsoft.PowerShell_profile.ps1';
    return [defaultProfile];
  }
  const shell = (process.env.SHELL ?? '').split('/').pop() ?? '';
  if (shell === 'zsh') return ['.zshrc', '.zprofile', '.profile'];
  if (shell === 'bash') return ['.bashrc', '.bash_profile', '.profile'];
  if (shell === 'fish') return ['.config/fish/config.fish'];
  return ['.zshrc', '.bashrc', '.profile'];
};

const appendPathToRc = async (relativeRcPath: string) => {
  const absolutePath = isWindows || relativeRcPath.startsWith('/') || relativeRcPath.includes(':\\')
    ? relativeRcPath
    : `${homeDir}/${relativeRcPath}`;
  const isFish = relativeRcPath.endsWith('config.fish');
  const line = isWindows
    ? '$env:Path = "C:\\Python312;" + $env:Path'
    : isFish
      ? 'fish_add_path /opt/homebrew/bin'
      : 'export PATH="/opt/homebrew/bin:$PATH"';

  const file = Bun.file(absolutePath);
  const exists = await file.exists();
  const current = exists ? await file.text() : '';

  if (isWindows) {
    if (current.includes('C:\\Python312') || current.includes('$env:Path')) {
      return { changed: false, path: absolutePath };
    }
  } else if (current.includes('/opt/homebrew/bin')) {
    return { changed: false, path: absolutePath };
  }

  const prefix = current.length > 0 && !current.endsWith('\n') ? '\n' : '';
  await Bun.write(absolutePath, `${current}${prefix}${line}\n`);
  return { changed: true, path: absolutePath };
};

const resolvePythonPathIssue = async () => {
  if (!homeDir && !isWindows) return;

  const active = isWindows
    ? await runShell('python --version')
    : await runShell('python3 --version 2>/dev/null || true');

  let managed = { exitCode: 1, stdout: '', stderr: '' };
  if (isMac) {
    managed = await run(['/opt/homebrew/bin/python3', '--version']);
  } else if (isLinux) {
    managed = await runShell('python3 --version 2>/dev/null || true');
  } else if (isWindows) {
    managed = await runShell('py -3 --version');
  }

  const parseMinor = (value: string) => {
    const match = value.match(/Python\s+(\d+)\.(\d+)\.(\d+)/);
    if (!match) return null;
    return { major: Number(match[1]), minor: Number(match[2]) };
  };

  const activeVersion = parseMinor(active.stdout);
  const managedVersion = parseMinor(managed.stdout);

  debugLog('python.active.raw', active.stdout || '<empty>');
  debugLog('python.managed.raw', managed.stdout || '<empty>');
  debugLog('python.active.parsed', activeVersion);
  debugLog('python.managed.parsed', managedVersion);

  if (!activeVersion || !managedVersion) return;
  const activeOld = activeVersion.major < 3 || (activeVersion.major === 3 && activeVersion.minor < 10);
  const managedNewEnough = managedVersion.major > 3 || (managedVersion.major === 3 && managedVersion.minor >= 10);
  debugLog('python.activeOld', activeOld, 'python.managedNewEnough', managedNewEnough);

  if (!activeOld || !managedNewEnough) return;

  const shouldFix = await confirm({
    message: 'Python is installed but your shell still uses an older version. Add the managed Python location to PATH now?',
    initialValue: true,
  });

  if (isCancel(shouldFix) || !shouldFix) return;

  const candidates = shellRcCandidates();
  const selectedRc = await select({
    message: 'Choose your shell config file',
    options: candidates.map((rc, index) => ({
      value: rc,
      label: `${isWindows ? rc : `~/${rc}`}${index === 0 ? ' (recommended)' : ''}`,
    })),
  });

  if (isCancel(selectedRc)) return;

  const result = await appendPathToRc(String(selectedRc));
  debugLog('python.pathFix.selectedRc', selectedRc, 'changed', result.changed);
  if (result.changed) {
    log.success(`Updated ${result.path}`);
  } else {
    log.info(`PATH entry already exists in ${result.path}`);
  }

  if (isWindows) {
    log.info(`Run: . ${selectedRc}`);
    log.info('Alternative: restart your PowerShell terminal.');
  } else {
    log.info(`Run: source ~/${selectedRc}`);
    log.info('Alternative: run `exec $SHELL -l` to reload your login shell.');
  }
};

type Dep = {
  id: string;
  label: string;
  required: boolean;
  use: string;
  link: string;
  check: () => Promise<{ ok: boolean; detail: string }>;
  install?: () => Promise<void>;
};

if (help) {
  console.log('Mate Doctor');
  console.log('');
  console.log('Usage:');
  console.log('  bun run doctor');
  console.log('  bun run doctor -- --debug');
  console.log('  bun run doctor -- --yes (implies --install-missing)');
  console.log('  bun run doctor -- --install-missing');
  console.log('  bun run doctor -- --install-missing --yes');
  process.exit(0);
}

const run = async (cmd: string[]) => {
  debugLog('run', cmd.join(' '));
  const proc = Bun.spawn(cmd, { stdout: 'pipe', stderr: 'pipe' });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  debugLog('exit', exitCode, 'stdout', stdout.trim() || '<empty>', 'stderr', stderr.trim() || '<empty>');
  return { exitCode, stdout: stdout.trim(), stderr: stderr.trim() };
};

const runInTestsWorkspace = async (cmd: string[]) => {
  debugLog('run(tests)', cmd.join(' '));
  const proc = Bun.spawn(cmd, { cwd: `${process.cwd()}/tests`, stdout: 'pipe', stderr: 'pipe' });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  debugLog('exit(tests)', exitCode, 'stdout', stdout.trim() || '<empty>', 'stderr', stderr.trim() || '<empty>');
  return { exitCode, stdout: stdout.trim(), stderr: stderr.trim() };
};

const runShell = async (command: string) => {
  if (isWindows) return run(['powershell', '-NoProfile', '-Command', command]);
  return run(['bash', '-lc', command]);
};

const commandExists = async (cmd: string) => {
  const out = isWindows
    ? await runShell(`if (Get-Command ${cmd} -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }`)
    : await runShell(`command -v ${cmd}`);
  return out.exitCode === 0;
};

const brewInstall = async (formula: string) => {
  const hasBrew = await commandExists('brew');
  if (!hasBrew) {
    throw new Error('Homebrew is not installed');
  }
  const out = await run(['brew', 'install', formula]);
  if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'brew install failed');
};

const installPython = async () => {
  if (isMac) {
    await brewInstall('python');
    return;
  }
  if (isLinux) {
    if (await commandExists('apt-get')) {
      const out = await runShell('sudo apt-get update && sudo apt-get install -y python3');
      if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'apt install python3 failed');
      return;
    }
    if (await commandExists('dnf')) {
      const out = await runShell('sudo dnf install -y python3');
      if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'dnf install python3 failed');
      return;
    }
    throw new Error('No supported Linux package manager found (apt-get/dnf)');
  }
  if (isWindows) {
    if (!(await commandExists('winget'))) throw new Error('winget is not installed');
    const out = await runShell('winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements');
    if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'winget install python failed');
    return;
  }
  throw new Error(`Unsupported platform: ${platform}`);
};

const installTreeSitterCli = async () => {
  const out = await run(['cargo', 'install', 'tree-sitter-cli']);
  if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'cargo install failed');
};

const checkPlaywrightBrowsers = async () => {
  const out = await runInTestsWorkspace(['bunx', 'playwright', 'install', '--list']);
  if (out.exitCode !== 0) return { ok: false, detail: 'playwright list failed' };

  const text = `${out.stdout}\n${out.stderr}`;
  const hasChromium = text.includes('chromium-') || text.includes('chromium_headless_shell-');
  return { ok: hasChromium, detail: hasChromium ? 'playwright browsers' : 'playwright browsers missing' };
};

const installPlaywrightBrowsers = async () => {
  const out = await runInTestsWorkspace(['bunx', 'playwright', 'install', 'chromium']);
  if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'playwright browser install failed');
};

const configureEmsdkPathForCurrentProcess = () => {
  const emsdk = `${homeDir}/tools/emsdk`;
  const emsdkUpstream = `${emsdk}/upstream/emscripten`;
  const delimiter = isWindows ? ';' : ':';
  const currentPath = process.env.PATH ?? '';
  const entries = currentPath.split(delimiter).filter(Boolean);
  const merged = [emsdkUpstream, emsdk, ...entries];
  process.env.PATH = Array.from(new Set(merged)).join(delimiter);
};

const configureEmsdkPathForGitHubActions = async () => {
  const githubPath = process.env.GITHUB_PATH;
  if (!githubPath) return;
  const emsdk = `${homeDir}/tools/emsdk`;
  const emsdkUpstream = `${emsdk}/upstream/emscripten`;
  const file = Bun.file(githubPath);
  const current = (await file.exists()) ? await file.text() : '';
  const lines = new Set(current.split(/\r?\n/).filter(Boolean));
  lines.add(emsdkUpstream);
  lines.add(emsdk);
  await Bun.write(githubPath, `${Array.from(lines).join('\n')}\n`);
};

const configureEmsdkEnvForCurrentProcess = () => {
  const emsdk = `${homeDir}/tools/emsdk`;
  process.env.EMSDK = emsdk;
  process.env.EM_CONFIG = `${homeDir}/.emscripten`;
  process.env.EM_CACHE = `${homeDir}/.emscripten_cache`;
};

const configureEmsdkEnvForGitHubActions = async () => {
  const githubEnv = process.env.GITHUB_ENV;
  if (!githubEnv) return;
  const emsdk = `${homeDir}/tools/emsdk`;
  const file = Bun.file(githubEnv);
  const current = (await file.exists()) ? await file.text() : '';
  const lines = new Set(current.split(/\r?\n/).filter(Boolean));
  lines.add(`EMSDK=${emsdk}`);
  lines.add(`EM_CONFIG=${homeDir}/.emscripten`);
  lines.add(`EM_CACHE=${homeDir}/.emscripten_cache`);
  await Bun.write(githubEnv, `${Array.from(lines).join('\n')}\n`);
};

const installEmsdk = async () => {
  if (!homeDir) throw new Error('HOME is not set');
  const toolsDir = `${homeDir}/tools`;
  const emsdkDir = `${toolsDir}/emsdk`;
  const mkTools = await runShell(`mkdir -p ${quoteForShell(toolsDir)}`);
  if (mkTools.exitCode !== 0) throw new Error(mkTools.stderr || mkTools.stdout || 'failed to create ~/tools directory');
  const clone = await runShell(`[ -d ${quoteForShell(emsdkDir)} ] || git clone https://github.com/emscripten-core/emsdk.git ${quoteForShell(emsdkDir)}`);
  if (clone.exitCode !== 0) throw new Error(clone.stderr || clone.stdout || 'failed to clone emsdk');
  const install = await runShell(`cd ${quoteForShell(emsdkDir)} && ./emsdk install latest && ./emsdk activate latest`);
  if (install.exitCode !== 0) throw new Error(install.stderr || install.stdout || 'failed to install emsdk');
  configureEmsdkPathForCurrentProcess();
  configureEmsdkEnvForCurrentProcess();
  await configureEmsdkPathForGitHubActions();
  await configureEmsdkEnvForGitHubActions();
};

const installEmscripten = async () => {
  if (isMac) {
    await installEmsdk();
    log.info('Run: source ~/tools/emsdk/emsdk_env.sh');
    return;
  }

  if (isLinux) {
    await installEmsdk();
    if (process.env.GITHUB_ACTIONS === 'true') {
      log.info('Configured emsdk paths for subsequent CI steps via GITHUB_PATH.');
    }
    return;
  }

  if (isWindows) {
    if (!(await commandExists('winget'))) throw new Error('winget is not installed');
    const out = await runShell('winget install -e --id Emscripten.Emscripten --accept-package-agreements --accept-source-agreements');
    if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'winget install emscripten failed');
    return;
  }

  throw new Error(`Unsupported platform: ${platform}`);
};

const rustupTargetInstalled = async (target: string) => {
  const out = await runShell('rustup target list --installed');
  if (out.exitCode !== 0) return false;
  return out.stdout.split('\n').some((x) => x.trim() === target);
};

const deps: Dep[] = [
  {
    id: 'python',
    label: 'Python 3.10+',
    required: true,
    use: 'Toolchain scripts',
    link: 'https://www.python.org/downloads/',
    check: async () => {
      const pythonCmd = isWindows ? 'python' : 'python3';
      const exists = await commandExists(pythonCmd);
      if (!exists) return { ok: false, detail: `${pythonCmd} not found` };
      const out = await runShell(`${pythonCmd} -c ${quoteForShell('import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}")')}`);
      const v = out.stdout || 'unknown';
      const ok = await runShell(`${pythonCmd} -c ${quoteForShell('import sys; raise SystemExit(0 if sys.version_info >= (3,10) else 1)')}`);
      return { ok: ok.exitCode === 0, detail: v };
    },
    install: installPython,
  },
  {
    id: 'rust',
    label: 'Rust Toolchain',
    required: true,
    use: 'Build parser CLI and WASM',
    link: 'https://www.rust-lang.org/tools/install',
    check: async () => {
      const rustc = await commandExists('rustc');
      const cargo = await commandExists('cargo');
      const rustup = await commandExists('rustup');
      return { ok: rustc && cargo && rustup, detail: rustc && cargo && rustup ? 'ok' : 'missing binaries' };
    },
  },
  {
    id: 'target-emscripten',
    label: 'Rust Target wasm32-unknown-emscripten',
    required: true,
    use: 'Build WASM for playground',
    link: 'https://doc.rust-lang.org/rustc/platform-support/wasm32-unknown-emscripten.html',
    check: async () => ({ ok: await rustupTargetInstalled('wasm32-unknown-emscripten'), detail: 'rustup target' }),
    install: async () => {
      const out = await run(['rustup', 'target', 'add', 'wasm32-unknown-emscripten']);
      if (out.exitCode !== 0) throw new Error(out.stderr || out.stdout || 'rustup target add failed');
    },
  },
  {
    id: 'emcc',
    label: 'Emscripten',
    required: true,
    use: 'wasm32-unknown-emscripten toolchain',
    link: 'https://emscripten.org/docs/getting_started/downloads.html',
    check: async () => {
      const commandOk = await commandExists('emcc');
      const fallback = await Bun.file(`${homeDir}/tools/emsdk/upstream/emscripten/emcc`).exists();
      return { ok: commandOk || fallback, detail: 'emcc' };
    },
    install: installEmscripten,
  },
  {
    id: 'tree-sitter',
    label: 'Tree-sitter CLI',
    required: false,
    use: 'Generate/test grammar',
    link: 'https://tree-sitter.github.io/tree-sitter/creating-parsers',
    check: async () => ({ ok: await commandExists('tree-sitter'), detail: 'tree-sitter' }),
    install: installTreeSitterCli,
  },
  {
    id: 'playwright-browsers',
    label: 'Playwright Browsers',
    required: false,
    use: 'Run Storybook E2E tests',
    link: 'https://playwright.dev/docs/intro',
    check: checkPlaywrightBrowsers,
    install: installPlaywrightBrowsers,
  },
];

const missingRequired: Dep[] = [];
const missingRecommended: Dep[] = [];

intro('Mate Doctor');

for (const dep of deps) {
  const s = spinner();
  s.start(`Checking ${dep.label}`);
  try {
    const status = await dep.check();
    const hiddenDetails = new Set(['ok', 'rustup target', 'emcc', 'tree-sitter', 'playwright browsers']);
    const detail = hiddenDetails.has(status.detail) ? '' : ` ${gray(`(${status.detail})`)}`;
    if (status.ok) {
      s.stop(`${green('✅')} ${dep.label}${detail} ${gray(dep.link)}`);
      continue;
    }
    s.stop(`${red('❌')} ${dep.label}${detail} ${gray(dep.link)}`);
    if (dep.required) missingRequired.push(dep);
    else missingRecommended.push(dep);
  } catch (e) {
    s.stop(`${red('❌')} ${dep.label} ${gray('(error)')}`);
    if (dep.required) missingRequired.push(dep);
    else missingRecommended.push(dep);
    log.error(String(e));
  }
}

const missingAll = [...missingRequired, ...missingRecommended];

const installSelected = async () => {
  if (missingAll.length === 0) return;

  let selectedIds = new Set<string>();

  if (yes) {
    selectedIds = new Set(missingAll.filter((d) => Boolean(d.install)).map((d) => d.id));
  } else {
    const selection = await multiselect({
      message: 'Select what you want to install now',
      options: missingAll.map((d) => ({
        value: d.id,
        label: `${d.label}${d.required ? ' (required)' : ' (recommended)'}`,
        hint: d.use,
      })),
      required: false,
    });

    if (isCancel(selection)) {
      outro('Cancelled by user');
      process.exit(1);
    }

    selectedIds = new Set(selection as string[]);
  }

  for (const dep of missingAll) {
    if (!selectedIds.has(dep.id)) continue;
    if (!dep.install) {
      log.warn(`No automatic installer for ${dep.label}. See: ${dep.link}`);
      continue;
    }

    const s = spinner();
    s.start(`Installing ${dep.label}`);
    try {
      await dep.install();
      s.stop(`Installed ${dep.label}`);
    } catch (e) {
      s.stop(`Could not install ${dep.label}`);
      log.error(String(e));
    }
  }
};

if (autoInstall) {
  await installSelected();
} else if (missingAll.length > 0 && !yes) {
  const doChecklist = await confirm({
    message: 'Missing dependencies found. Do you want to install them from a checklist now?',
    initialValue: true,
  });
  if (isCancel(doChecklist)) {
    outro('Cancelled by user');
    process.exit(1);
  }
  if (doChecklist) {
    await installSelected();
  }
}

await resolvePythonPathIssue();

let hasBlocking = false;
let hasRecommendedMissing = false;
for (const dep of deps) {
  const status = await dep.check();
  if (!status.ok && dep.required) hasBlocking = true;
  if (!status.ok && !dep.required) hasRecommendedMissing = true;
}

if (hasBlocking) {
  log.error('Required dependencies are missing.');
  log.info('Tip: run `bun run doctor` and use the interactive checklist.');
  outro('Status: FAIL');
  process.exit(1);
}

if (hasRecommendedMissing) {
  log.warn('Recommended dependencies are not blocking, but installing them is advised.');
}

outro('Status: OK');
