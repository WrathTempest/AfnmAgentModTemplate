import { evaluateScaling } from './evaluateScaling';
import { scalingBonusSuffix } from '../components/tooltip/tooltipUtils';
import { getBuffStatsTooltipString } from './getBuffStatsTooltipString';
import { describe, expect, it, vi } from 'vitest';
import type { Buff } from '../types/buff';
import { rehydratePersistentBuff } from './persistentBuffRegistry';
import { getRoomEffectivenessBonus } from './getRoomEffectivenessBonus';

describe('getRoomEffectivenessBonus', () => {
  it('ignores non-finite room bonuses', () => {
    expect(
      getRoomEffectivenessBonus([
        { otherRoomEffectBonus: Number.NaN },
        { otherRoomEffectBonus: Number.POSITIVE_INFINITY },
        { otherRoomEffectBonus: 0.5 },
      ]),
    ).toBe(0.5);
  });

  it('returns zero when rooms have no finite positive bonus', () => {
    expect(
      getRoomEffectivenessBonus([
        undefined,
        { otherRoomEffectBonus: Number.NaN },
        { otherRoomEffectBonus: -0.5 },
      ]),
    ).toBe(0);
  });
});

const { canonical } = vi.hoisted(() => ({
  canonical: {
    name: 'Test Meditation',
    icon: '',
    stacks: 12,
    canStack: true,
    stacksAreDays: true,
    stats: { power: { value: 20, stat: undefined, scalesWithRoomEffectiveness: true } },
  },
}));
vi.mock('../data/items/blueprints/blueprints', () => ({
  blueprints: [{ room: { kind: 'buff', buffs: [canonical] } }],
}));
vi.mock('../data/items/items', () => ({ items: [] }));
vi.mock('../data/mine/mineConfigs', () => ({ mineConfigs: {} }));

describe('meditation potency', () => {
  it('increases stat and combat-start effects without extending duration or mutating the source', () => {
    const buff: Buff = {
      ...canonical,
      speed: 20,
      charisma: 10,
      onCombatStartEffects: [
        {
          kind: 'barrier',
          amount: { value: 10, stat: 'power', scalesWithRoomEffectiveness: true },
        },
      ],
    };
    const result = { ...buff, additionalVariables: { roomEffectiveness: 50 } };
    expect(result.speed).toBe(20);
    expect(result.charisma).toBe(10);
    expect(result.stacks).toBe(12);
    expect(result.stacksAreDays).toBe(true);
    expect(result.stats?.power?.value).toBe(20);
    expect(evaluateScaling(result.stats!.power!, result.additionalVariables ?? {}, 1)).toBe(30);
    const effect = result.onCombatStartEffects?.[0];
    if (effect?.kind !== 'barrier') throw new Error('Missing barrier effect');
    expect(effect.amount.value).toBe(10);
    expect(evaluateScaling(effect.amount, { power: 2, ...result.additionalVariables }, 1)).toBe(30);
    expect(buff.stats?.power?.value).toBe(20);
  });
  it('preserves potency across repeated save rehydration without compounding it', () => {
    const saved = { ...canonical, additionalVariables: { roomEffectiveness: 50 } };
    const first = rehydratePersistentBuff(saved, 'pillarCreation');
    const second = rehydratePersistentBuff(first, 'pillarCreation');
    expect(first.stats?.power?.value).toBe(20);
    expect(second.stats?.power?.value).toBe(20);
    expect(evaluateScaling(second.stats!.power!, second.additionalVariables ?? {}, 1)).toBe(30);
    expect(second.stacks).toBe(12);
    expect(second.additionalVariables?.roomEffectiveness).toBe(50);
  });
});

it('displays the evaluated room bonus and its percentage suffix', () => {
  const buff = { ...canonical, additionalVariables: { roomEffectiveness: 50 } };
  const result = getBuffStatsTooltipString(buff, { variables: {}, realm: 'pillarCreation' });
  if (!result) throw new Error('Missing stats tooltip');
  expect(result.statLines.join(' ')).toContain('30');
  expect(result.statLines.join(' ')).toContain('(+50%)');
  expect(
    scalingBonusSuffix(
      { value: 1, stat: undefined, scalesWithRoomEffectiveness: true },
      { roomEffectiveness: 50 },
    ),
  ).toContain('(+50%)');
});

it('leaves unmarked and explicitly fixed values unchanged with a room bonus present', () => {
  const variables = { roomEffectiveness: 50 };
  expect(evaluateScaling({ value: 20, stat: undefined }, variables, 1)).toBe(20);
  expect(
    evaluateScaling(
      { value: 20, stat: undefined, scalesWithRoomEffectiveness: false },
      variables,
      1,
    ),
  ).toBe(20);
  expect(scalingBonusSuffix({ value: 20, stat: undefined }, variables)).toBe('');
});
