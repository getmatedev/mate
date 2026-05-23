const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const file = process.argv[2];

if (!file) {
  console.error("Failed to run watch script: No file provided.");
  process.exit(1);
}

if (!file.endsWith('.mate')) {
  console.error("Failed to run watch script: File must have a .mate extension.");
  process.exit(1);
}

const fileTmp = file.replace('.mate', '.tmp.js');
const playgroundFile = path.resolve(__dirname, '../../../packages/playground/src/component.tmp.mate');

// copy the original file to the playground directory
fs.copyFileSync(file, playgroundFile);

const fileParserWasm = path.resolve(__dirname, '../wasm/mate.wasm');
const fileWasm = path.resolve(__dirname, '../../../packages/mate/mate.wasm');

const fileParserJs = path.resolve(__dirname, '../wasm/mate.js');
const fileJs = path.resolve(__dirname, '../../../packages/mate/mate.js');


// command to run when files change
const watchCommand = [
  'bun run build',
  `cp -f ${fileParserWasm} ${fileWasm}`,
  `cp -f ${fileParserJs} ${fileJs}`,
  `mate ${file} -o ${fileTmp}`,
  `cp ${file} ${playgroundFile}`,
  `echo >> ${playgroundFile}`
].join(' && ');

// Start the playground process
const playgroundProcess = spawn('bun', ['run', 'dev'], {
  cwd: path.resolve(__dirname, '../../../packages/playground'),
  stdio: 'inherit',
});

// Start the cargo watch process
const cargoProcess = spawn('cargo', ['watch', '-w', 'src', '-s', watchCommand], {
  stdio: 'inherit',
});

// Handle errors for both processes
process.on('SIGINT', () => {
  console.log('Gracefully shutting down...');
  playgroundProcess.kill('SIGINT');
  cargoProcess.kill('SIGINT');
  process.exit(0);
})
