import { describe, expect, it } from 'vitest';
import { getPerStatScalingRows } from './getStatIncrements';
import type { BreakthroughState } from '../types/breakthrough';

const flags = {
  eyes: false,
  muscles: false,
  flesh: false,
  digestion: false,
  meridians: true,
  dantian: true,
};
const baseStats = { eyes: 10, muscles: 10, flesh: 10, digestion: 10, meridians: 15, dantian: 15 };
const breakthrough: BreakthroughState = {
  previous: {},
  bodyForging: { forging: { count: 2, forgedStats: flags } },
  greaterMeridianOpening: {
    open: true,
    count: 2,
    opened: { meridians: 'Genesis Meridians', dantian: 'Singularity Dantian' },
  },
};

describe('current physical stat summary', () => {
  it('separates combat and crafting scaling and minor rewards', () => {
    const options = { baseStats, forgedStats: flags, breakthrough };
    const combat = getPerStatScalingRows('dantian', { ...options, section: 'combat' }).join('');
    const crafting = getPerStatScalingRows('dantian', { ...options, section: 'crafting' }).join('');
    const general = getPerStatScalingRows('dantian', { ...options, section: 'general' }).join('');
    expect(combat).toContain('Max Barrier');
    expect(combat).toContain('Barrier Resistance');
    expect(combat).not.toContain('Max Qi Pool');
    expect(combat).not.toContain('Qi Cost Reduction');
    expect(crafting).toContain('Max Qi Pool: <num>+62.5%</num>');
    expect(crafting).toContain('Qi Cost Reduction');
    expect(crafting).not.toContain('Barrier');
    expect(general).toContain('Qi Absorption');
    expect(general).toContain('Mastery Points');
    expect(general).not.toContain('Barrier');
    expect(general).not.toContain('Max Qi Pool');
  });
  it('keeps matching crit chance and overcrit bonuses in Current', () => {
    const options = {
      baseStats: { ...baseStats, eyes: 23 },
      forgedStats: { ...flags, eyes: true },
    };
    const current = getPerStatScalingRows('eyes', { ...options, section: 'general' }).join('');
    expect(current).toContain('Crit Chance: <num>+32.5%</num>');
    expect(current).toContain('Overcrit: <num>+5%</num>');
    expect(current).not.toContain('Crit Multiplier');
    for (const section of ['combat', 'crafting'] as const) {
      const rows = getPerStatScalingRows('eyes', { ...options, section }).join('');
      expect(rows).not.toContain('Crit Chance');
      expect(rows).not.toContain('Overcrit');
      expect(rows).toContain('Crit Multiplier:');
      expect(rows).toContain('+162.5%');
      expect(rows).not.toContain('(Combat)');
      expect(rows).not.toContain('(Crafting)');
    }
  });
  it('combines meridian minor bonuses into the scaling rows', () => {
    const rows = getPerStatScalingRows('meridians', {
      baseStats,
      forgedStats: flags,
      breakthrough,
    });
    expect(rows).toContain('Artefact Power: <num>+119.38%</num>');
    expect(rows).toContain('Qi Control: <num>+119.38%</num>');
    expect(rows.filter((row) => row.includes('Artefact Power'))).toHaveLength(1);
    expect(rows.filter((row) => row.includes('Qi Control'))).toHaveLength(1);
    expect(rows.join('')).not.toContain('Supernova');
  });
  it('merges matching bonuses and appends other minor stats as flat rows', () => {
    const rows = getPerStatScalingRows('dantian', { baseStats, forgedStats: flags, breakthrough });
    expect(rows).toContain('Max Qi Pool: <num>+62.5%</num>');
    expect(rows).toContain('Barrier Resistance: <num>+5%</num>');
    expect(rows.filter((row) => row.includes('Max Qi Pool'))).toHaveLength(1);
  });
  it('excludes unearned minor effects', () => {
    const rows = getPerStatScalingRows('dantian', {
      baseStats: { ...baseStats, dantian: 14 },
      forgedStats: flags,
      breakthrough,
    });
    expect(rows.join('')).not.toContain('Barrier Resistance');
    const unForged = getPerStatScalingRows('dantian', { baseStats, breakthrough });
    expect(unForged.join('')).not.toContain('Barrier Resistance');
  });
  it('scales the current minor reward at later thresholds', () => {
    const rows = getPerStatScalingRows('dantian', {
      baseStats: { ...baseStats, dantian: 25 },
      forgedStats: flags,
      breakthrough,
    });
    expect(rows).toContain('Barrier Resistance: <num>+10%</num>');
  });
});
