import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

function parseRunArgs(args) {
  const [inputFile, ...rest] = args;
  let outFile = null;

  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index];
    if (token === '--out') {
      outFile = rest[index + 1] ?? null;
      index += 1;
    }
  }

  return { inputFile, outFile };
}

function getComponentName(filePath) {
  return path.basename(filePath, '.mate');
}

export async function runCommand(args, options) {
  const {
    compile,
    stdout = process.stdout,
    stderr = process.stderr,
  } = options;

  const { inputFile, outFile } = parseRunArgs(args);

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
    source = await readFile(inputFile, 'utf8');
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
      await writeFile(outFile, output, 'utf8');
    } catch (error) {
      stderr.write(`Unable to write output file '${outFile}': ${error.message}\n`);
      return 1;
    }
    return 0;
  }

  stdout.write(output);
  return 0;
}

export { parseRunArgs };
