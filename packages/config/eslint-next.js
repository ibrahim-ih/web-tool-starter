import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import globals from 'globals';

/** Physical (non-RTL-safe) Tailwind layout utilities, forbidden so Arabic (RTL) stays correct. */
const PHYSICAL_CLASS =
  /(?:^|[\s:"'`])-?(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|scroll-ml|scroll-mr|scroll-pl|scroll-pr)-/;

const rtlRule = {
  meta: {
    type: 'problem',
    docs: { description: 'Use logical Tailwind utilities (ms-*, pe-*, start-*…) for RTL support' },
    schema: [],
    messages: {
      physical:
        'Use logical utilities (ms-/me-/ps-/pe-/start-/end-/border-s/rounded-s…) instead of left/right ones (RTL).',
    },
  },
  create(context) {
    const check = (node, value) => {
      if (typeof value === 'string' && PHYSICAL_CLASS.test(value)) {
        context.report({ node, messageId: 'physical' });
      }
    };
    return {
      'JSXAttribute[name.name="className"] > Literal'(node) {
        check(node, node.value);
      },
      'JSXAttribute[name.name="className"] TemplateElement'(node) {
        check(node, node.value.raw);
      },
      'CallExpression[callee.name=/^(cn|clsx|cva)$/] Literal'(node) {
        check(node, node.value);
      },
    };
  },
};

/** Flat config for the Next.js app at `dir`. */
export function next(dir) {
  const files = [`${dir}/**/*.{ts,tsx,js,jsx}`];
  const scope = (configs) =>
    configs.map((c) => (c.ignores && Object.keys(c).length === 1 ? c : { ...c, files }));
  return [
    ...scope(nextVitals),
    ...scope(nextTs),
    {
      files,
      languageOptions: { globals: { ...globals.browser } },
      settings: { next: { rootDir: dir } },
      plugins: { starter: { rules: { 'logical-tailwind': rtlRule } } },
      rules: { 'starter/logical-tailwind': 'error' },
    },
  ];
}
