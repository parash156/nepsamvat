import test from 'node:test';
import assert from 'node:assert/strict';
import { NepaliDate } from 'nepdate-core';
import { adToBs as legacyAdToBs, bsToAdIso as legacyBsToAdIso } from '@inicrea/bikram-sambat-core';

const referenceDates = [
  ['2024-05-28', '2081-02-15'],
  ['2024-07-30', '2081-04-15'],
  ['2026-12-11', '2083-08-25'],
];

test('NepDate matches published reference vectors', () => {
  assert.deepEqual(NepaliDate.of(2081, 2, 15).toGregorian(), { year: 2024, month: 5, day: 28 });
  assert.equal(NepaliDate.of(2081, 2, 15).weekday, 2);
});

test('AD ↔ BS round-trips across selected reference dates', () => {
  for (const [ad, bs] of referenceDates) {
    const [year, month, day] = ad.split('-').map(Number);
    const converted = NepaliDate.fromGregorian({ year, month, day });
    assert.equal(converted.toJSON(), bs);
    assert.deepEqual(converted.toGregorian(), { year, month, day });
  }
});

test('new and legacy engines agree on sampled dates in the legacy supported era', () => {
  for (const [ad] of referenceDates) {
    const [year, month, day] = ad.split('-').map(Number);
    const newer = NepaliDate.fromGregorian({ year, month, day });
    const older = legacyAdToBs(ad);
    assert.deepEqual({ year: newer.year, month: newer.month, day: newer.day }, { year: older.year, month: older.month, day: older.day }, `Engine mismatch for ${ad}`);
    assert.equal(legacyBsToAdIso({ year: newer.year, month: newer.month, day: newer.day }), ad);
  }
});

test('NepDate enforces supported range and invalid dates', () => {
  assert.equal(NepaliDate.MIN.toJSON(), '1901-01-01');
  assert.equal(NepaliDate.MAX.toJSON(), '2199-12-30');
  assert.throws(() => NepaliDate.of(2081, 13, 1));
  assert.throws(() => NepaliDate.of(2081, 2, 99));
});

test('month boundaries and day arithmetic are continuous for legacy overlap', () => {
  for (let year = 1975; year <= 2100; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      const first = NepaliDate.of(year, month, 1);
      const last = first.lastOfMonth();
      assert.equal(last.month, month);
      assert.equal(last.year, year);
      assert.equal(first.addDays(first.monthLength - 1).toJSON(), last.toJSON());
    }
  }
});
