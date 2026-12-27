import { canPromoteToMain } from './release-policy';

if (!canPromoteToMain(
  process.env.BASE_REF ?? '',
  process.env.HEAD_REF ?? '',
  process.env.HEAD_REPOSITORY ?? '',
  process.env.REPOSITORY ?? '',
)) {
  console.error('Only beta from this repository may target main. Target beta for feature work.');
  process.exit(1);
}
