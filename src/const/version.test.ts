import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { LTR_VERSION } from './version';

describe('LTR_VERSION', () => {
  // the splash shows it, and it was forgotten in three releases
  it('is the newest one in the changelog', () => {
    const newest = readFileSync('CHANGELOG.md', 'utf8').match(/^### LTR v([\d.]+)/m)?.[1];
    expect(LTR_VERSION).toBe(newest);
  });
});
