import pkg from '../../../package.json' with { type: 'json' };

/** Single product version, taken from the root package.json. */
export const VERSION: string = pkg.version;
