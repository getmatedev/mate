import packageJson from './package.json' with { type: 'json' };
export { Matec } from '@getmate/compiler';

export const version = packageJson.version;
