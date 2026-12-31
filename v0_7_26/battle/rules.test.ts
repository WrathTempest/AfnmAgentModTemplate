import { describe, expect, it } from 'vitest';
import { realms } from '../types/realm';
import { getExpectedPlayerPower } from '../util/getExpectedPlayerPower';
import { battleEncounters } from './content';
import { previewBattleUnit } from './preview';
import { battlePressureTime, desperation, realmAttributes } from './rules';
import { BattleSimulation } from './simulation';
import { nightweavingRay } from '../data/battleArts/celestial/lunarShroud/nightweavingRay';
import type { BattleUnitDefinition } from '../types/battle';
import { battleBuffMap } from '../data/battleArts/battleBuffs';

const scaledStats: ('maxhp' | 'power' | 'maxbarrier')[] = ['maxhp', 'power', 'maxbarrier'];

describe('battle realm scaling', () => {
  it('uses absolute combat power while preserving same-realm damage and barrier budgets', () => {
    for (const realm of realms) {
      const stats = realmAttributes(realm);
      expect(stats.power).toBe(Math.round(getExpectedPlayerPower(realm, 'Early')));
      // Allow for whole-number rounding, including the smallest mundane stats.
      expect(Math.abs(stats.maxhp - stats.power * 10)).toBeLessThanOrEqual(5);
      expect(Math.abs(stats.maxbarrier - stats.power * 6)).toBeLessThanOrEqual(3);
      expect(stats.speed).toBe(2);
    }
  });

  it('matches combat power differences across every adjacent realm', () => {
    for (let index = 1; index < realms.length; index++) {
      const lower = realms[index - 1];
      const higher = realms[index];
      const ratio =
        getExpectedPlayerPower(higher, 'Early') / getExpectedPlayerPower(lower, 'Early');
      const lowerStats = realmAttributes(lower);
      const higherStats = realmAttributes(higher);
      expect(higherStats.maxhp).toBeGreaterThan(lowerStats.maxhp);
      for (const stat of scaledStats) {
        // Both sides are rounded once when the unit's attributes are generated.
        expect(Math.abs(higherStats[stat] - lowerStats[stat] * ratio)).toBeLessThanOrEqual(
          (1 + ratio) / 2,
        );
      }
    }
  });

  it('applies the combat curve to generated enemies and preparation previews', () => {
    const reference = battleEncounters('qiCondensation').catalogue.enemies;
    for (const realm of realms) {
      const { catalogue } = battleEncounters(realm);
      const ratio =
        getExpectedPlayerPower(realm, 'Early') / getExpectedPlayerPower('qiCondensation', 'Early');
      for (const [name, enemy] of Object.entries(catalogue.enemies)) {
        const preview = previewBattleUnit(1, enemy, 'enemy', { x: 10, y: 4 });
        const base = reference[name].stats;
        if (!base) throw new Error('Expected authored monster stats');
        for (const stat of scaledStats) {
          // Enemy profiles round again after applying their Health and Power modifiers.
          expect(Math.abs(preview[stat] - base[stat] * ratio)).toBeLessThanOrEqual(1 + ratio);
        }
        expect(preview.hp).toBe(preview.maxhp);
      }
    }
  });

  it('uses expected combat power for Nightweaving Ray in previews and actual battles', () => {
    const definition: BattleUnitDefinition = {
      name: 'Cultivator',
      realm: 'qiCondensation',
      primarySchool: 'celestial',
      image: {},
      arts: { martial: nightweavingRay },
    };
    const preview = previewBattleUnit(0, definition, 'ally', { x: 1, y: 1 });
    const simulation = BattleSimulation.create(
      { arts: {}, buffs: battleBuffMap, enemies: { enemy: definition } },
      {
        name: 'Power scale',
        description: '',
        background: '',
        width: 12,
        depth: 8,
        capacity: 1,
        deploymentArea: { x: 0, y: 0, width: 4, depth: 8 },
        enemies: [{ unit: 'enemy', position: { x: 5, y: 1 } }],
      },
      [
        {
          id: 'player',
          source: 'player',
          sourceId: 'player',
          unit: definition,
          availability: 'available',
          knownArts: [nightweavingRay.name],
          unlockedSlots: ['martial'],
        },
      ],
      { name: '', treasures: [], units: [{ rosterUnitId: 'player', position: { x: 1, y: 1 } }] },
      42,
    );
    const caster = simulation.state.actors[0];
    expect(caster.power).toBe(preview.power);
    expect(caster.maxhp).toBe(preview.maxhp);
    simulation.advance(0.3);
    expect(caster.statistics.damage).toBe(Math.floor(0.35 * preview.power));
    expect(caster.statistics.damage).toBeGreaterThan(35);
  });
});

describe('battle pressure timing', () => {
  it('waits for every reinforcement wave before starting desperation', () => {
    expect(battlePressureTime(45, 6, 5, undefined)).toBe(0);
    expect(battlePressureTime(48, 6, 6, 45)).toBe(3);
  });

  it('starts immediately in encounters without reinforcement waves', () => {
    expect(battlePressureTime(45, 0, 0, 0)).toBe(45);
  });

  it('delays the 1.5x damage threshold until 40 seconds after battle start when reserves arrive at 10 seconds', () => {
    const atThirtySecondsOfPressure = battlePressureTime(40, 6, 6, 10);
    const atFortySecondsOfPressure = battlePressureTime(50, 6, 6, 10);

    expect(desperation(atThirtySecondsOfPressure).damage).toBe(1);
    expect(desperation(atFortySecondsOfPressure).damage).toBe(1.5);
  });

  it('starts legacy battles with all waves deployed at their restored time', () => {
    expect(battlePressureTime(45, 6, 6, undefined)).toBe(0);
  });
});
