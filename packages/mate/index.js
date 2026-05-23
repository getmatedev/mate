import packageJson from './package.json' with { type: 'json' };
export { Mate } from '@getmate/compiler';

export const version = packageJson.version;
