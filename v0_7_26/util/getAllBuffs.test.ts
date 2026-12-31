import { describe, expect, it } from 'vitest';
import { getAllBuffs } from './getAllBuffs';
import { clouds } from '../data/techniques/cloud/cloud';
import { metalShard } from '../data/techniques/weapon/weapon';
import { bloodCorruption } from '../data/techniques/blood/blood';
import { rot } from '../data/techniques/blossom/blossom';
import { mandateBlessing } from '../data/mysticalRegion/blessings/mandate';
import { shadowSickness } from '../data/mine/shadowSickness';
import { tangledFate } from '../data/life/forms/tier2/fatewoven/fatespinner';

describe('getAllBuffs', () => {
  it('returns a non-empty registry keyed by buff name', () => {
    const buffs = getAllBuffs();
    const names = Object.keys(buffs);
    expect(names.length).toBeGreaterThan(0);
    // Every value is stored under its own name.
    for (const [key, buff] of Object.entries(buffs)) {
      expect(buff.name).toBe(key);
    }
  });

  it('includes the main school buffs previously exposed via techniqueBuffs', () => {
    const buffs = getAllBuffs();
    expect(buffs[clouds.name]).toBeDefined();
    expect(buffs[metalShard.name]).toBeDefined();
    expect(buffs[bloodCorruption.name]).toBeDefined();
    expect(buffs[rot.name]).toBeDefined();
  });

  it('includes buffs from every source regardless of origin', () => {
    const buffs = getAllBuffs();
    // Mystical region blessings
    expect(buffs[mandateBlessing.buff.name]).toBeDefined();
    // Mine sickness buffs (defined outside the items array)
    expect(buffs[shadowSickness.name]).toBeDefined();
    // Lifeform passive buffs (defined on LifeFormSpec, not via a stance technique)
    expect(buffs[tangledFate.name]).toBeDefined();
  });

  it('reaches many more buffs than the hand-picked techniqueBuffs set', () => {
    // techniqueBuffs exposes ~35 buffs; the general registry walks every
    // technique/item/monster/enchantment/blueprint/mine/blessing/lifeform
    // source, so it should be substantially larger than the previous count.
    const buffs = getAllBuffs();
    expect(Object.keys(buffs).length).toBeGreaterThan(50);
  });
});
