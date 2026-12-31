import { afterEach, describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { forgedStats } from '../data/thresholdEffects/forgedStats';
import { physicalStatDefinitions } from '../data/physicalStats';
import { addAwakening, overrideForging } from './physicalStatHelpers';
import { getPhysicalStatScaling } from '../util/physicalStatScaling';
import { rootReducer } from '../store';
import { setMeridianAwakening, updateBreakthrough } from '../store/slices/breakthroughSlice';
import { getThresholdCombatBuff, getThresholdCraftingBuff } from '../util/getThresholdBuffs';
import { getAwakenedPath, hasAwakenedAllForgedStats } from '../util/getMeridianEffects';
import type { ForgedStatPath, BreakthroughState } from '../types';

const originalEyes = forgedStats.eyes;
afterEach(() => {
  forgedStats.eyes = originalEyes;
});

function path(name = 'Steady Eyes'): ForgedStatPath {
  return {
    name,
    icon: 'mod-icon.png',
    combatMinor: { stat: 'critchance', increment: { value: 7, stat: undefined } },
    craftingMinor: { stat: 'critchance', increment: { value: 9, stat: undefined } },
    combat: (tier) => ({ stats: { critchance: { value: 11 * tier, stat: undefined } } }),
    crafting: (tier) => ({ stats: { critchance: { value: 13 * tier, stat: undefined } } }),
  };
}

function breakthrough(name: string): BreakthroughState {
  return {
    previous: {},
    bodyForging: {
      forging: {
        count: 1,
        forgedStats: {
          eyes: true,
          meridians: false,
          dantian: false,
          muscles: false,
          digestion: false,
          flesh: false,
        },
      },
    },
    greaterMeridianOpening: { open: true, count: 1, opened: { eyes: name } },
  };
}

describe('data-driven forged stats', () => {
  it('registers awakening choices on the live configuration and replaces them by name', () => {
    forgedStats.eyes = { ...originalEyes, paths: { ...originalEyes.paths } };
    const custom = path();
    addAwakening('eyes', custom);
    expect(physicalStatDefinitions.eyes.forging.paths[custom.name]).toBe(custom);
    expect(Object.keys(forgedStats.eyes.paths)).toHaveLength(4);
    expect(getThresholdCombatBuff('eyes', 'minor', 0, custom.name).increment.value).toBe(7);
    addAwakening('eyes', { ...custom, icon: 'replacement.png' });
    expect(Object.keys(forgedStats.eyes.paths)).toHaveLength(4);
    expect(getThresholdCraftingBuff('eyes', 'major', 0, custom.name).buff.icon).toBe(
      'replacement.png',
    );
  });

  it('overrides forging without losing awakenings or normal stat scaling', () => {
    forgedStats.eyes = { ...originalEyes, paths: { ...originalEyes.paths } };
    const liveForging = forgedStats.eyes;
    const normalScaling = physicalStatDefinitions.eyes.scaling;
    const custom = path();
    addAwakening('eyes', custom);
    const thresholds = { minor: { at: 12, interval: 3 }, major: { at: 18, interval: 6 } };
    overrideForging('eyes', { base: custom, thresholds });
    expect(forgedStats.eyes).toBe(liveForging);
    expect(physicalStatDefinitions.eyes.forging).toBe(liveForging);
    expect(physicalStatDefinitions.eyes.scaling).toBe(normalScaling);
    expect(forgedStats.eyes.paths[custom.name]).toBe(custom);
    expect(getThresholdCombatBuff('eyes', 'minor', 0).increment.value).toBe(7);
    expect(getPhysicalStatScaling('critchance').steps.eyes?.thresholds).toBe(thresholds);
    overrideForging('eyes', { paths: {} });
    expect(forgedStats.eyes.paths).toEqual({});
  });

  it('loads all definitions directly, including when importing a stat file first', async () => {
    const { fleshForging } = await import('../data/physicalStats/flesh');
    expect(forgedStats.flesh).toBe(fleshForging);
    for (const definition of Object.values(forgedStats)) {
      expect(definition.base.name).toBeTruthy();
      expect(Object.keys(definition.paths)).toHaveLength(3);
      for (const [name, definitionPath] of Object.entries(definition.paths))
        expect(definitionPath.name).toBe(name);
    }
  });

  it('uses the same definition and buff evaluation for base forging and upgrades', () => {
    const custom = path();
    forgedStats.eyes = { base: custom, paths: { [custom.name]: custom } };
    for (const name of [undefined, custom.name]) {
      expect(getThresholdCombatBuff('eyes', 'minor', 0, name)).toEqual(custom.combatMinor);
      expect(getThresholdCraftingBuff('eyes', 'minor', 0, name)).toEqual(custom.craftingMinor);
      expect(getThresholdCombatBuff('eyes', 'major', 2, name).buff).toMatchObject({
        name: custom.name,
        icon: custom.icon,
        stacks: 1,
        stats: { critchance: { value: 33 } },
      });
      expect(getThresholdCraftingBuff('eyes', 'major', 2, name).buff.stats?.critchance?.value).toBe(
        39,
      );
    }
  });

  it('adds and replaces choices directly by name without registration', () => {
    const custom = path();
    forgedStats.eyes = { ...originalEyes, paths: { ...originalEyes.paths, [custom.name]: custom } };
    expect(Object.keys(forgedStats.eyes.paths)).toHaveLength(4);
    expect(getThresholdCombatBuff('eyes', 'minor', 0, custom.name).increment.value).toBe(7);
    forgedStats.eyes.paths[custom.name] = { ...custom, icon: 'replaced.png' };
    expect(getThresholdCraftingBuff('eyes', 'major', 0, custom.name).buff.icon).toBe(
      'replaced.png',
    );
  });

  it('sets and resolves the chosen name independently of display order', () => {
    const custom = path();
    forgedStats.eyes = { ...originalEyes, paths: { ...originalEyes.paths, [custom.name]: custom } };
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(updateBreakthrough(breakthrough('Empyrean Eyes')));
    store.dispatch(setMeridianAwakening({ stat: 'eyes', pathName: custom.name }));
    const saved = store.getState().breakthrough;
    expect(saved.greaterMeridianOpening?.opened.eyes).toBe(custom.name);
    forgedStats.eyes.paths = { [custom.name]: custom, ...originalEyes.paths };
    expect(getAwakenedPath(saved, 'eyes')).toBe(custom.name);
    expect(hasAwakenedAllForgedStats(saved)).toBe(true);
    delete forgedStats.eyes.paths[custom.name];
    expect(getAwakenedPath(saved, 'eyes')).toBeUndefined();
    expect(hasAwakenedAllForgedStats(saved)).toBe(false);
    expect(getThresholdCombatBuff('eyes', 'major', 0, custom.name)).toEqual(
      getThresholdCombatBuff('eyes', 'major', 0),
    );
  });

  it('isolates buff instances from templates for both base and upgraded paths', () => {
    const custom = path();
    const template = { stats: { critchance: { value: 15, stat: undefined } } };
    custom.combat = () => template;
    forgedStats.eyes = { base: custom, paths: { [custom.name]: custom } };
    const buff = getThresholdCombatBuff('eyes', 'major', 0).buff;
    if (!buff.stats?.critchance) throw new Error('Missing test stat');
    buff.stats.critchance.value = 999;
    expect(
      getThresholdCombatBuff('eyes', 'major', 0, custom.name).buff.stats?.critchance?.value,
    ).toBe(15);
    expect(template.stats.critchance.value).toBe(15);
  });
});
