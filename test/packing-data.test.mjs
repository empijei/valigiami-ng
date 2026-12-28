import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { compute, computeByCategory, getModifiers } from '../out-tsc/data/packing-data.js';

describe('packing-data', () => {
  it('exposes all 14 original modifiers', () => {
    const mods = getModifiers();
    assert.deepEqual(mods, [
      'abroad',
      'camping',
      'hotel',
      'apartment',
      'leisure',
      'work',
      'sport',
      'snow',
      'tech',
      'swim',
      'hiking',
      'mountain',
      'sea',
      'city',
    ]);
  });

  it('returns empty list when days <= 0', () => {
    assert.deepEqual(compute('normal', false, 'M|F', 0, new Set()), []);
    assert.deepEqual(compute('normal', false, 'M|F', -3, new Set()), []);
  });

  it('computes waypoint quantities without mutating source data', () => {
    const first = compute('normal', false, 'M|F', 5, new Set());
    const second = compute('normal', false, 'M|F', 15, new Set());

    const underwear5 = first.find((i) => i.name === 'Underwear');
    const underwear15 = second.find((i) => i.name === 'Underwear');
    assert.equal(underwear5?.quantity, 5);
    assert.equal(underwear15?.quantity, 15);
  });

  it('applies gender filters properly', () => {
    const male = compute('normal', false, 'M', 5, new Set());
    const female = compute('normal', false, 'F', 5, new Set());
    const both = compute('normal', false, 'M|F', 5, new Set());

    assert.equal(male.some((i) => i.name === 'Bra'), false);
    assert.equal(male.some((i) => i.name === 'Small backpack'), true);
    assert.equal(female.some((i) => i.name === 'Bra'), true);
    assert.equal(female.some((i) => i.name === 'Tie'), false);
    assert.equal(both.some((i) => i.name === 'Bra'), true);
    assert.equal(both.some((i) => i.name === 'Tie'), true);
  });

  it('applies weather and rain conditionals', () => {
    const rainyHot = compute('hot', true, 'M|F', 5, new Set());
    const coldDry = compute('cold', false, 'M|F', 5, new Set());

    assert.equal(rainyHot.some((i) => i.name === 'Umbrella or Raincoat'), true);
    assert.equal(rainyHot.some((i) => i.name === 'Mosquitoes repellent'), true);
    assert.equal(rainyHot.some((i) => i.name === 'Gloves'), false);

    assert.equal(coldDry.some((i) => i.name === 'Gloves'), true);
    assert.equal(coldDry.some((i) => i.name === 'Shorts'), false);
    assert.equal(coldDry.some((i) => i.name === 'Umbrella or Raincoat'), false);
  });

  it('includes tag-gated categories only when modifier is selected', () => {
    const base = computeByCategory('normal', false, 'M|F', 5, new Set());
    const withTechAbroad = computeByCategory(
      'normal',
      false,
      'M|F',
      5,
      new Set(['tech', 'abroad']),
    );

    assert.equal(base.map((c) => c.name).includes('Tech'), false);
    assert.equal(base.map((c) => c.name).includes('Abroad'), false);
    assert.equal(withTechAbroad.map((c) => c.name).includes('Tech'), true);
    assert.equal(withTechAbroad.map((c) => c.name).includes('Abroad'), true);
  });
});
