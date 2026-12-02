import { describe, expect, it } from 'vitest';

import { apiError, isErrorCode } from './errors.ts';

describe('apiError', () => {
  it('builds the shared error body', () => {
    expect(apiError('PAYLOAD_TOO_LARGE', 'Body exceeds 64 KB limit.', { limit: 65536 })).toEqual({
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Body exceeds 64 KB limit.',
        details: { limit: 65536 },
      },
    });
  });

  it('omits details when not given', () => {
    expect(apiError('INTERNAL', 'Boom')).toEqual({ error: { code: 'INTERNAL', message: 'Boom' } });
  });
});

describe('isErrorCode', () => {
  it('accepts known codes only', () => {
    expect(isErrorCode('RATE_LIMITED')).toBe(true);
    expect(isErrorCode('NOPE')).toBe(false);
    expect(isErrorCode(42)).toBe(false);
  });
});
