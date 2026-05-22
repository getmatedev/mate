import path from 'node:path';
import { existsSync as nodeExistsSync } from 'node:fs';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const APP_NAME_PATTERN = /^[a-z0-9-]+$/;

function isValidAppName(value) {
  return Boolean(value) && APP_NAME_PATTERN.test(value);
}

export function createCommand(args, options = {}) {
  const {
    stderr = process.stderr,
    existsSync = nodeExistsSync,
    cwd = process.cwd(),
  } = options;

  const [appName] = args;

  if (!appName) {
    stderr.write('Missing app name. Usage: mate create <app>\n');
    return { exitCode: 1, child: null };
  }

  if (!isValidAppName(appName)) {
    stderr.write(`Invalid app name '${appName}'. Use lowercase letters, numbers, and hyphens only\n`);
    return { exitCode: 1, child: null };
  }

  const targetDir = path.resolve(cwd, appName);
  if (existsSync(targetDir)) {
    stderr.write(`Target directory '${appName}' already exists\n`);
    return { exitCode: 1, child: null };
  }

  return {
    exitCode: 0,
    child: null,
    targetDir,
    appName,
  };
}

export { isValidAppName };

function resolveTemplatePath() {
  const commandDir = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(commandDir, '../../templates/default');
}

function getTemplateVersion(packageVersion) {
  if (!packageVersion) {
    return '^0.1.9';
  }

  return packageVersion.startsWith('^') ? packageVersion : `^${packageVersion}`;
}

export async function setupMateProject(targetDir, appName) {
  const commandDir = path.dirname(fileURLToPath(import.meta.url));
  const templatePath = resolveTemplatePath();

  await mkdir(targetDir, { recursive: true });
  await cp(templatePath, targetDir, { recursive: true });

  const packageJsonPath = path.join(targetDir, 'package.json');
  const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8'));
  packageJson.name = appName;
  packageJson.devDependencies = packageJson.devDependencies ?? {};
  const localVitePluginPath = path.resolve(targetDir, '../packages/vite-mate-plugin');
  const localMatePath = path.resolve(targetDir, '../packages/mate');
  const templateVersion = getTemplateVersion(packageJson.devDependencies['@getmate/mate']);

  if (nodeExistsSync(localVitePluginPath) && nodeExistsSync(localMatePath)) {
    packageJson.devDependencies['@getmate/vite-plugin'] = 'file:../packages/vite-mate-plugin';
    packageJson.devDependencies['@getmate/mate'] = 'file:../packages/mate';
  } else {
    packageJson.devDependencies['@getmate/vite-plugin'] = templateVersion;
    packageJson.devDependencies['@getmate/mate'] = templateVersion;
  }

  await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, 'utf8');
}
