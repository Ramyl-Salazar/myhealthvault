import { expect, it, vi } from 'vitest';
import { ageYears } from './age';

it('calculates age at the birthday boundary and omits missing dates', () => {
  expect(ageYears('1968-03-12', new Date('2026-03-11T12:00:00Z'))).toBe(57);
  expect(ageYears('1968-03-12', new Date('2026-03-12T12:00:00Z'))).toBe(58);
  expect(ageYears(null, new Date())).toBeNull();
});

it('uses the viewer’s local calendar date around midnight', () => {
  vi.stubEnv('TZ', 'Asia/Manila');
  try {
    // It is already 12 March in Manila, although still 11 March in UTC.
    expect(ageYears('1968-03-12', new Date('2026-03-11T16:30:00Z'))).toBe(58);
    expect(ageYears('1968-03-12', new Date('2026-03-11T15:30:00Z'))).toBe(57);
  } finally {
    vi.unstubAllEnvs();
  }
});
