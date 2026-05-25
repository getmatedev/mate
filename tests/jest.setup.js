import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import fs from 'fs';
import { Matec } from '@getmate/mate';

if (typeof global === "undefined") {
  globalThis.global = globalThis;
}

function inferCallerUrl() {
  const stack = new Error().stack;
  const stackLine = stack
    .split('\n')
    .find(line => line.includes('.test.js') || line.includes('.spec.js'));
  
  if (!stackLine) throw new Error('No caller found in stack trace.');

  const match = stackLine.match(/\((.*):\d+:\d+\)/) || stackLine.match(/at (.*):\d+:\d+/);
  const callerPath = match?.[1];
  if (!callerPath) throw new Error('Could not parse caller path.');

  return pathToFileURL(callerPath).href;
}

globalThis.compile = async function (relativePath) {
  const callerUrl = inferCallerUrl();
  const callerPath = fileURLToPath(callerUrl);
  const resolvedPath = path.resolve(path.dirname(callerPath), relativePath);

  const name = path.basename(resolvedPath, path.extname(resolvedPath));
  const source = fs.readFileSync(resolvedPath, 'utf8');
  const mate = await Matec();
  return mate.compile(source, name);
};


globalThis.render = async function (html) {
  document.body.innerHTML = html;

  await new Promise((resolve) => setTimeout(resolve, 100))

  return document.body.firstElementChild; 
};
