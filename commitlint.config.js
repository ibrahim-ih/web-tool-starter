/** Conventional Commits, with the scopes below. */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    'scope-enum': [
      2,
      'always',
      [
        'web',
        'api',
        'types',
        'tool',
        'legal',
        'seo',
        'i18n',
        'ui',
        'docker',
        'ci',
        'deps',
        'docs',
        'release',
      ],
    ],
  },
};
