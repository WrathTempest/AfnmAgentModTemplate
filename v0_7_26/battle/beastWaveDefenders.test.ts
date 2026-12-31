import { describe, expect, it } from 'vitest';
import type { BattleRosterUnit } from '../types/battle';
import { realms } from '../types/realm';
import { t } from '../util/translation';
import { beastWaveDefenders } from './beastWaveDefenders';
import { battleBuildName } from './formationRoster';
import { assignedSectRaidRoster } from './sectRaids';
import { sectBattleBuilds, sectBattleSlots } from './sectBuilds';
import { compatiblePlayerArt } from './playerProgression';

describe('beast-wave defenders', () => {
  it('shows only loadout names of at most two words, with unique names for each source', () => {
    const groups = beastWaveDefenders('bodyForging');
    const names = groups.flatMap(({ pool }) =>
      pool.map((unit) => t(unit.displayName ?? unit.name)),
    );
    expect(names).toContain('Puppet Tinker');
    expect(names).toContain('Serpent Spear');
    expect(names).toContain('Lotus Keeper');
    expect(names).toContain('Sky Blades');
    for (const name of names) {
      expect(name.trim().split(/\s+/).length).toBeLessThanOrEqual(2);
      expect(name).not.toMatch(/Cultivator|Disciple|\(|\)/);
    }
    const sourceNames = groups
      .slice(0, 4)
      .flatMap(({ pool }) => pool.map((unit) => t(unit.displayName ?? unit.name)));
    expect(new Set(sourceNames).size).toBe(sourceNames.length);
    // Internal names remain stable so saved selections still identify the same build.
    expect(
      groups[0].pool.some((unit) => unit.name === 'Free Cultivator: Iron Sentinel Covenant'),
    ).toBe(true);
  });

  it.each(['bodyForging', 'qiCondensation'] as const)(
    'offers different art combinations for each source in %s',
    (realm) => {
      const sources = beastWaveDefenders(realm).slice(0, 4);
      const loadouts = sources.flatMap(({ pool }) =>
        pool.map((unit) =>
          Object.values(unit.arts)
            .map((art) => art.name)
            .join('|'),
        ),
      );
      expect(new Set(loadouts).size).toBe(loadouts.length);
      for (const { pool } of sources) {
        for (const unit of pool) {
          if (!unit.arts.special) throw new Error('Missing Special');
          expect(
            compatiblePlayerArt(unit.arts.special, unit.arts.martial),
            `${t(unit.displayName ?? unit.name)} has an incompatible Special`,
          ).toBe(true);
        }
      }
      // The guaranteed recovery choices use the free cultivators' own healer builds.
      const healerNames = beastWaveDefenders(realm)[4].pool.map((unit) =>
        t(unit.displayName ?? unit.name),
      );
      expect(healerNames).toEqual(['Petal Healer', 'Blood Mender']);
    },
  );

  it.each(realms)('equips only the equivalent sect-rank slots in %s', (realm) => {
    const advanced = realms.indexOf(realm) >= realms.indexOf('coreFormation');
    for (const { pool } of beastWaveDefenders(realm)) {
      for (const unit of pool) {
        expect(unit.realm).toBe(realm);
        expect(unit.arts.martial).toBeDefined();
        expect(unit.arts.special).toBeDefined();
        expect(unit.arts.utility).toBeDefined();
        const slots = sectBattleSlots(advanced ? 'coreDisciple' : 'outerDisciple', unit.name);
        expect(!!unit.arts.finisher).toBe(slots.includes('finisher'));
        expect(!!unit.arts.lifesaving).toBe(slots.includes('lifesaving'));
        if (!advanced) {
          expect(Object.keys(unit.arts).sort()).toEqual(['martial', 'special', 'utility']);
        }
      }
    }
  });

  it('corrects saved guest labels and locked arts without redrawing the force', () => {
    const unit = beastWaveDefenders('bodyForging')[0].pool.find(
      (candidate) => candidate.name === 'Free Cultivator: Iron Sentinel Covenant',
    );
    if (!unit) throw new Error('Missing puppet defender');
    const oldUnit = {
      ...unit,
      displayName: 'Free Cultivator (Iron Sentinel Covenant)',
      arts: sectBattleBuilds.weapon[1].arts,
    };
    const oldEntry: BattleRosterUnit = {
      id: 'event-ally-0-4',
      source: 'guest',
      sourceId: 'event-ally-0-4',
      unit: oldUnit,
      knownArts: Object.values(oldUnit.arts).map((art) => art.name),
      unlockedSlots: ['martial', 'special', 'utility', 'finisher', 'lifesaving'],
      availability: 'available',
    };
    const assignment = {
      id: 'beastWave:test',
      realm: unit.realm,
      rosterIds: [oldEntry.id],
      roster: [oldEntry],
    };
    const restored = assignedSectRaidRoster([], assignment);
    expect(restored).toHaveLength(1);
    expect(restored[0].id).toBe(oldEntry.id);
    expect(restored[0].sourceId).toBe(oldEntry.sourceId);
    expect(restored[0].unit.name).toBe(oldEntry.unit.name);
    expect(battleBuildName(restored[0])).toBe('Puppet Tinker');
    expect(restored[0].unlockedSlots).toEqual(['martial', 'special', 'utility']);
    expect(restored[0].knownArts).toEqual(Object.values(unit.arts).map((art) => art.name));
    expect(restored[0].unit.arts).toEqual(unit.arts);
    expect(oldEntry.unit.arts.finisher).toBeDefined();
    expect(assignedSectRaidRoster([], { ...assignment, id: 'another-event' })).toBe(
      assignment.roster,
    );
  });

  it('uses short roles for ordinary sect groups and preserves named character builds', () => {
    const unit = beastWaveDefenders('bodyForging')[0].pool.find(
      (candidate) => candidate.name === 'Free Cultivator: Iron Sentinel Covenant',
    );
    if (!unit) throw new Error('Missing puppet defender');
    expect(battleBuildName({ unit: { ...unit, name: 'An Ordinary Disciple' } })).toBe(
      'Puppet Master',
    );
    expect(battleBuildName({ unit: { ...unit, name: 'Aei Ma' } })).toBe('Aei Ma');
  });

  it('adds the current player to saved beast-wave reserves without replacing any defenders', () => {
    const guestUnit = beastWaveDefenders('bodyForging')[0].pool[0];
    const guest: BattleRosterUnit = {
      id: 'event-ally-0-0',
      source: 'guest',
      sourceId: 'event-ally-0-0',
      unit: guestUnit,
      knownArts: Object.values(guestUnit.arts).map((art) => art.name),
      unlockedSlots: ['martial', 'special', 'utility'],
      availability: 'available',
    };
    const player: BattleRosterUnit = {
      ...guest,
      id: 'player',
      source: 'player',
      sourceId: 'player',
      unit: { ...guestUnit, name: 'My Cultivator', realm: 'coreFormation' },
      availability: 'injured',
    };
    const assignment = {
      id: 'beastWave:test',
      realm: guestUnit.realm,
      realmMode: 'fixed' as const,
      rosterIds: [guest.id],
      roster: [guest],
    };
    const restored = assignedSectRaidRoster([player], assignment);
    expect(restored.map((entry) => entry.id)).toEqual(['player', guest.id]);
    expect(restored[0]).toBe(player);
    expect(restored[0].unit.realm).toBe('coreFormation');
    expect(restored[0].unit.arts).toBe(player.unit.arts);
    expect(restored[0].availability).toBe('injured');
    expect(restored[1].unit).toEqual(guestUnit);
    expect(assignment.roster).toEqual([guest]);
    expect(assignedSectRaidRoster([player], { ...assignment, id: 'another-event' })).toBe(
      assignment.roster,
    );
  });
});
