import MateModule from '../wasm/matec.js';
import packageJson from '../../package.json' with { type: 'json' };

export const version = packageJson.version;

const mateWasmUrl = new URL('./wasm/matec.wasm', import.meta.url).toString();

function isNodeRuntime() {
  return typeof process !== 'undefined' && process.versions?.node;
}

function detectTarget(platform = process.platform, arch = process.arch) {
  if (platform === 'darwin' && arch === 'arm64') return 'darwin-arm64';
  if (platform === 'linux' && arch === 'x64') return 'linux-x64-gnu';
  if (platform === 'win32' && arch === 'x64') return 'win32-x64-msvc';
  return null;
}

function bundledBinaryName(platform = process.platform) {
  return platform === 'win32' ? 'matec.exe' : 'matec';
}

async function createNativeCompiler() {
  if (!isNodeRuntime()) {
    return null;
  }

  const target = detectTarget();
  if (!target) {
    return null;
  }

  const binaryUrl = new URL(`../vendor/${target}/${bundledBinaryName()}`, import.meta.url);
  const [childProcess, fs, os, path, url] = await Promise.all([
    import('node:child_process'),
    import('node:fs'),
    import('node:os'),
    import('node:path'),
    import('node:url'),
  ]);

  const binaryPath = url.fileURLToPath(binaryUrl);
  try {
    fs.accessSync(binaryPath, fs.constants.X_OK);
  } catch {
    return null;
  }

  const compile = (source, name) => {
    const safeName = String(name || 'component').replace(/[^A-Za-z0-9_-]/g, '-');
    const workdir = fs.mkdtempSync(path.join(os.tmpdir(), 'matec-'));
    const inputPath = path.join(workdir, `${safeName}.mate`);
    const outputPath = path.join(workdir, `${safeName}.js`);

    try {
      fs.writeFileSync(inputPath, source, 'utf8');
      childProcess.execFileSync(binaryPath, [inputPath, '--output', outputPath], {
        encoding: 'utf8',
        stdio: 'pipe',
      });
      return fs.readFileSync(outputPath, 'utf8');
    } finally {
      fs.rmSync(workdir, { recursive: true, force: true });
    }
  };

  return { compile };
}

async function createWasmCompiler() {
  const module = await MateModule({
    locateFile(fileName) {
      if (fileName.endsWith('.wasm')) {
        return mateWasmUrl;
      }
      return fileName;
    },
  });

  const parseVariable = (variable) => {
    const len = module.lengthBytesUTF8(variable) + 1;
    const ptr = module._malloc(len);
    module.stringToUTF8(variable, ptr, len);
    return ptr;
  };

  const compile = (source, name) => {
    const sourcePtr = parseVariable(source);
    const namePtr = parseVariable(name);

    const resultPtr = module._parse_component(sourcePtr, namePtr);
    const result = module.UTF8ToString(resultPtr);

    module._free(sourcePtr);
    module._free(namePtr);
    module._free_string(resultPtr);

    return result;
  };

  return {
    compile,
  };
}

export async function Matec() {
  const nativeCompiler = await createNativeCompiler();
  return nativeCompiler ?? await createWasmCompiler();
}
