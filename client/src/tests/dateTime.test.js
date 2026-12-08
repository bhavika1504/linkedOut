import { describe, it, expect } from 'vitest';
import {
  formatConsistentDate,
  formatConsistentDateTime,
  toLocalDateTimeInput,
  localInputToISOString
} from '../utils/dateTime';

describe('dateTime utilities', () => {
  it('handles empty and invalid inputs gracefully', () => {
    expect(formatConsistentDate(null)).toBe('—');
    expect(formatConsistentDate('not-a-date')).toBe('—');
    expect(formatConsistentDateTime('')).toBe('—');
    expect(formatConsistentDateTime('bad')).toBe('—');
    expect(toLocalDateTimeInput(null)).toBe('');
    expect(toLocalDateTimeInput('bad')).toBe('');
    expect(localInputToISOString('')).toBe('');
    expect(localInputToISOString('bad')).toBe('');
  });

  it('preserves exact timestamp across local datetime input round-trip', () => {
    const iso = '2026-12-15T10:30:00.000Z';
    const localInput = toLocalDateTimeInput(iso);
    expect(localInput).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);

    const roundTripIso = localInputToISOString(localInput);
    expect(new Date(roundTripIso).getTime()).toBe(new Date(iso).getTime());

    expect(formatConsistentDate(iso)).toContain('2026');
    expect(formatConsistentDateTime(iso)).toContain('2026');
  });
});
