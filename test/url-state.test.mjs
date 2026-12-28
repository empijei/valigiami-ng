import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TRIP_CONFIG,
  calculateTripDays,
  decodeTripConfig,
  encodeTripConfig,
} from '../out-tsc/utils/url-state.js';

describe('url-state', () => {
  it('calculates days cleanly across YYYY-MM-DD dates', () => {
    assert.equal(calculateTripDays('2026-07-01', '2026-07-08'), 7);
    assert.equal(calculateTripDays('2026-07-01', '2026-07-01'), 0);
    assert.equal(calculateTripDays('2026-07-10', '2026-07-05'), -5);
    assert.equal(calculateTripDays('', '2026-07-05'), -1);
  });

  it('round-trips trip config through Base64 hash', () => {
    const config = {
      temperature: 'cold',
      rain: true,
      clothesStyle: 'F',
      startDate: '2026-11-10',
      endDate: '2026-11-16',
      modifiers: ['abroad', 'city', 'tech'],
    };

    const encoded = encodeTripConfig(config);
    assert.deepEqual(decodeTripConfig(`#${encoded}`), config);
  });

  it('decodes legacy Angular hash format with ISO timestamps', () => {
    const legacy = btoa(
      JSON.stringify([
        'hot',
        false,
        'M',
        { start: '2026-08-01T00:00:00.000Z', end: '2026-08-05T00:00:00.000Z' },
        ['sea', 'swim', 'invalid-tag'],
      ]),
    );
    const decoded = decodeTripConfig(`#${legacy}`);
    assert.equal(decoded.temperature, 'hot');
    assert.equal(decoded.rain, false);
    assert.equal(decoded.clothesStyle, 'M');
    assert.deepEqual(decoded.modifiers, ['sea', 'swim']);
    assert.equal(calculateTripDays(decoded.startDate, decoded.endDate), 4);
  });

  it('falls back to defaults on invalid hash', () => {
    assert.deepEqual(
      decodeTripConfig('#not-valid-base64!!!'),
      DEFAULT_TRIP_CONFIG,
    );
  });
});
