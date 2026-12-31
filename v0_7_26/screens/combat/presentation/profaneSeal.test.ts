import { describe, expect, it } from 'vitest';
import { ProfaneSeal } from './profaneSeal';

const fullTurn = 2 * Math.PI;

function expectEvenSpacing(seal: ProfaneSeal) {
  const layers = seal.samples();
  layers.forEach((layer, index) => {
    const next = layers[index + 1]?.angle ?? layers[0].angle - fullTurn;
    expect(layer.angle - next).toBeCloseTo(fullTurn / layers.length, 10);
  });
}

describe('ProfaneSeal', () => {
  it('spaces every distinct buff evenly without a fixed number of slots', () => {
    const seal = new ProfaneSeal();
    const active = new Map<string, string>();
    for (let index = 1; index <= 12; index++) {
      active.set(`Profane ${index}`, `emblem-${index}.png`);
      seal.update(active, 0.05, false);
      expect(seal.samples()).toHaveLength(index);
      expectEvenSpacing(seal);
    }
  });

  it('fades removed art before rebalancing the remaining emblems', () => {
    const seal = new ProfaneSeal();
    const active = new Map([
      ['Barrage', 'barrage.png'],
      ['Vitality', 'vitality.png'],
      ['Aegis', 'aegis.png'],
    ]);
    seal.update(active, 0.25, false);
    active.delete('Vitality');
    seal.update(active, 0.125, false);
    expect(seal.samples().find((emblem) => emblem.image === 'vitality.png')?.opacity).toBe(0.5);
    expectEvenSpacing(seal);
    seal.update(active, 0.125, false);
    expect(seal.samples().map((emblem) => emblem.image)).toEqual(['barrage.png', 'aegis.png']);
    expectEvenSpacing(seal);
    active.clear();
    seal.update(active, 0.25, false);
    expect(seal.active).toBe(false);
  });

  it('rotates independently of the layout and respects reduced motion', () => {
    const seal = new ProfaneSeal();
    const active = new Map([['Barrage', 'barrage.png']]);
    seal.update(active, 0, true);
    expect(seal.samples()[0].opacity).toBe(1);
    expect(seal.rotation).toBe(0);
    seal.update(active, 7, false);
    expect(seal.rotation).toBeCloseTo(Math.PI / 2);
    seal.update(active, 7, true);
    expect(seal.rotation).toBeCloseTo(Math.PI / 2);
    seal.update(new Map(), 0, true);
    expect(seal.active).toBe(false);
  });
});
