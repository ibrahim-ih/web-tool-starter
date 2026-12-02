import { base } from '@starter/config/eslint';
import { next } from '@starter/config/eslint-next';

export default [
  {
    ignores: [
      '**/node_modules/',
      '**/.next/',
      '**/out/',
      '**/dist/',
      '**/coverage/',
      '**/next-env.d.ts',
    ],
  },
  ...base,
  ...next('apps/web'),
];
