import { assertClassification } from './validation-policy';

const full = assertClassification(process.env.CLASSIFICATION_RESULT ?? '', process.env.FULL_VALIDATION ?? '');
console.log(`[ci] Required core gate: ${full ? 'full' : 'documentation'} validation`);
