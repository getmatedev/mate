import { watch } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

function parseRunArgs(args) {
  const [inputFile, ...rest] = args;
  let outFile = null;
  let watchMode = false;

  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index];
    if (token === '--out') {
      outFile = rest[index + 1] ?? null;
      index += 1;
      continue;
    }

    if (token === '--watch') {
      watchMode = true;
    }
  }

  return { inputFile, outFile, watchMode };
}

function getComponentName(filePath) {
  return path.basename(filePath, '.mate');
}

export async function runCommand(args, options) {
  const {
    compile,
    stdout = process.stdout,
    stderr = process.stderr,
    readFileImpl = readFile,
    writeFileImpl = writeFile,
    watchImpl = watch,
  } = options;

  const { inputFile, outFile, watchMode } = parseRunArgs(args);

  if (!inputFile) {
    stderr.write('Missing input file. Usage: mate run <file.mate> [--out <file.js>]\n');
    return 1;
  }

  if (!inputFile.endsWith('.mate')) {
    stderr.write(`Invalid input extension for '${inputFile}'. Expected .mate\n`);
    return 1;
  }

  if (args.includes('--out') && !outFile) {
    stderr.write('Missing output path after --out\n');
    return 1;
  }

  let source;

  try {
    source = await readFileImpl(inputFile, 'utf8');
  } catch (error) {
    stderr.write(`Unable to read input file '${inputFile}': ${error.message}\n`);
    return 1;
  }

  let output;

  try {
    output = compile(source, getComponentName(inputFile));
  } catch (error) {
    stderr.write(`Compilation failed: ${error.message}\n`);
    return 1;
  }

  if (outFile) {
    try {
      await writeFileImpl(outFile, output, 'utf8');
    } catch (error) {
      stderr.write(`Unable to write output file '${outFile}': ${error.message}\n`);
      return 1;
    }
    return 0;
  }

  if (!watchMode) {
    stdout.write(output);
    return 0;
  }

  stdout.write(output);
  stdout.write('\n');

  let watcher;
  try {
    watcher = watchImpl(inputFile, async (eventType) => {
      if (eventType !== 'change') {
        return;
      }

      const nextExitCode = await runCommand([inputFile, ...(outFile ? ['--out', outFile] : [])], {
        compile,
        stdout,
        stderr,
        readFileImpl,
        writeFileImpl,
        watchImpl,
      });

      if (nextExitCode !== 0) {
        stderr.write('Watch recompilation failed. Waiting for next change...\n');
      }
    });
  } catch (error) {
    stderr.write(`Unable to watch input file '${inputFile}': ${error.message}\n`);
    return 1;
  }

  stderr.write(`Watching '${inputFile}' for changes...\n`);

  await new Promise((resolve) => {
    watcher.on('close', resolve);
  });

  return 0;
}

export { parseRunArgs };
