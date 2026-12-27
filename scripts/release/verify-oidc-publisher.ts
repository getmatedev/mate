import { spawnSync } from 'node:child_process';
import { assertOidcPublisherEnvironment } from './publisher-environment';

function output(command: string, args: string[]): string {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Cannot inspect ${command} for publication readiness`);
  return result.stdout.trim();
}

const nodeVersion = output('node', ['--version']);
const npmVersion = output('npm', ['--version']);
assertOidcPublisherEnvironment(process.env, nodeVersion, npmVersion);
if (output('npm', ['config', 'get', 'registry']).replace(/\/$/, '') !== 'https://registry.npmjs.org') {
  throw new Error('Trusted Publishing must use the public npm registry');
}
console.log(`[release] OIDC prerequisites ready (Node ${nodeVersion}, npm ${npmVersion}); npm publish verifies the package trust configuration.`);
