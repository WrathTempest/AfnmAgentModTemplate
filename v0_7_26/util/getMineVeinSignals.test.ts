import { describe, expect, it } from 'vitest';
import { MineConfig } from '../types/mineConfig';
import { MineTile } from '../types/mine';
import { PerMineState } from '../types/reduxState';
import { getMineVeinSignals } from './getMineVeinSignals';

const config: Pick<MineConfig, 'chambers'> = {
  chambers: {
    meridianOpening: {
      Early: [
        {
          kind: 'vein',
          name: 'Iron Vein',
          description: '',
          icon: '',
          rarity: 'empowered',
          condition: '1',
          ore: 'Iron',
          oreRarity: 'empowered',
        },
        {
          kind: 'ore',
          name: 'Iron Deposit',
          description: '',
          icon: '',
          rarity: 'empowered',
          condition: '1',
          ores: [],
          quantity: 1,
        },
      ],
    },
  },
};
const makeTile = (x: number, y: number, name = 'Iron Vein'): MineTile => ({
  x,
  y,
  chambers: [{ x: 0, y: 0, chamber: { name, realm: 'meridianOpening', realmProgress: 'Early' } }],
  edges: { left: [], right: [], top: [], bottom: [] },
  chamberConnections: [],
  edgeConnections: [],
});
const makeMine = (): PerMineState => ({
  tiles: {
    origin: makeTile(0, 0, 'Entrance'),
    close: makeTile(1, 0),
    far: makeTile(0, 3),
    outside: makeTile(0, 4),
    deposit: makeTile(0, 1, 'Iron Deposit'),
  },
  reached: ['0,0 0,0'],
  lastReached: '0,0 0,0',
});

describe('Vein-Finding Bell', () => {
  it('finds unrevealed veins within range, excludes deposits, and leaves exploration unchanged', () => {
    const mine = makeMine();
    const before = structuredClone(mine);
    const signals = getMineVeinSignals(mine, config);
    expect(signals.map((signal) => signal.key)).toEqual(['1,0 0,0', '0,3 0,0']);
    expect(signals[0].offset).toEqual({ x: 9, y: 0 });
    expect(mine).toEqual(before);
  });
  it('signals marked Goldwalker lairs but ignores other event chambers', () => {
    const configWithGoldwalkers: Pick<MineConfig, 'chambers'> = {
      chambers: {
        ...config.chambers,
        meridianOpening: {
          Early: [
            ...(config.chambers.meridianOpening?.Early ?? []),
            {
              kind: 'event',
              name: 'Goldwalker Lair',
              description: '',
              icon: '',
              rarity: 'empowered',
              condition: '1',
              event: [{ kind: 'exit' }],
              bellSignal: 'goldwalker',
            },
            {
              kind: 'event',
              name: 'Other Event',
              description: '',
              icon: '',
              rarity: 'empowered',
              condition: '1',
              event: [{ kind: 'exit' }],
            },
          ],
        },
      },
    };
    const mine: PerMineState = {
      tiles: {
        origin: makeTile(0, 0, 'Entrance'),
        goldwalker: makeTile(1, 0, 'Goldwalker Lair'),
        other: makeTile(0, 1, 'Other Event'),
      },
      reached: ['0,0 0,0'],
      lastReached: '0,0 0,0',
    };

    expect(getMineVeinSignals(mine, configWithGoldwalkers)).toMatchObject([
      { key: '1,0 0,0', kind: 'goldwalker', name: 'Goldwalker', distance: 9 },
    ]);
  });
  it('retains coverage around every explored chamber after travel', () => {
    const mine = makeMine();
    mine.reached.push('0,3 0,0');
    mine.lastReached = '0,3 0,0';
    expect(getMineVeinSignals(mine, config).map((signal) => signal.key)).toEqual([
      '0,4 0,0',
      '1,0 0,0',
    ]);
    const signals = getMineVeinSignals(mine, config);
    mine.lastReached = '0,0 0,0';
    expect(getMineVeinSignals(mine, config)).toEqual(signals);
  });
  it('reports overlapping signals once and measures from the nearest explored chamber', () => {
    const mine = makeMine();
    mine.reached.push('0,1 0,0');
    const signals = getMineVeinSignals(mine, config);
    expect(signals.map((signal) => signal.key)).toEqual(['1,0 0,0', '0,3 0,0', '0,4 0,0']);
    expect(signals.find((signal) => signal.key === '0,3 0,0')?.distance).toBe(18);
  });
  it('finds origins across negative bucket boundaries and at the exact range limit', () => {
    const mine: PerMineState = {
      tiles: {
        origin: makeTile(-3, 0, 'Entrance'),
        vein: makeTile(0, 0),
      },
      reached: ['-3,0 0,0'],
      lastReached: '-3,0 0,0',
    };

    const signals = getMineVeinSignals(mine, config);
    expect(signals).toHaveLength(1);
    expect(signals[0]).toMatchObject({
      key: '0,0 0,0',
      offset: { x: 27, y: 0 },
      distance: 27,
    });
  });
  it('handles empty mines and missing chamber definitions', () => {
    expect(getMineVeinSignals({ tiles: {}, reached: [], lastReached: undefined }, config)).toEqual(
      [],
    );
    expect(getMineVeinSignals(makeMine(), { chambers: {} })).toEqual([]);
  });
});
