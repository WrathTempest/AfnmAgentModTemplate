import { describe, expect, it } from 'vitest';
import Prando from 'prando';
import { characterMap } from '../data/characters/characters';
import { getGuidanceBuilds } from '../data/guidance/guidanceLibrary';
import { thirdMountainName } from '../data/locations/locationNames';
import { innerFemaleSectDiscipleActor } from '../data/sect/sectEventDiscipleActors';
import { makeGuidanceFighter, prepareDiscipleGuidance } from '../screens/discipleGuidance/guidanceData';
import { createInitialSectState } from '../store/slices/sectSlice';
import type { GameEvent } from '../types/event';
import type { SectState } from '../types/sect';
import { sectDiscipleRanks } from '../types/sect';
import { getSectMemberRank } from '../data/sect/sectAuthoredMembers';
import { simulateSectPopulationToMonth, syncSectWorldDisciples } from './sectSimulation';
import {
  buildGeneratedSectCharacter,
  GENERATED_SECT_CHARACTER_PREFIX,
  getSectWorldLocationPool,
  isGeneratedSectEncounterRealmAppropriate,
  resolveSectEventDiscipleActors,
} from './sectWorldCharacters';

const cloneSectState = (): SectState => structuredClone(createInitialSectState());

const countRealms = (realms: readonly string[]): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const realm of realms) {
    counts.set(realm, (counts.get(realm) ?? 0) + 1);
  }
  return counts;
};

const expectedWorldDiscipleRealmCounts = (state: SectState): Map<string, number> => {
  const counts = countRealms(state.disciples.map((disciple) => disciple.realm));
  counts.delete('pillarCreation');
  for (const [realm, count] of counts) {
    counts.set(realm, Math.min(4, count));
  }
  return counts;
};

const actualWorldDiscipleRealmCounts = (state: SectState): Map<string, number> => {
  const realmByDiscipleId = new Map<string, string>();
  for (const disciple of state.disciples) {
    realmByDiscipleId.set(disciple.id, disciple.realm);
  }
  const worldRealms = (state.worldDisciples ?? []).flatMap((worldDisciple) => {
    const realm = realmByDiscipleId.get(worldDisciple.discipleId);
    return realm ? [realm] : [];
  });
  return countRealms(worldRealms);
};

describe('generated sect world characters', () => {
  it('does not register any of the legacy generic disciples as characters', () => {
    expect(characterMap.nineMountainSectCultivatorMI).toBeUndefined();
    expect(characterMap.nineMountainSectCultivatorFI).toBeUndefined();
    expect(characterMap.nineMountainSectCultivatorMII).toBeUndefined();
    expect(characterMap.nineMountainSectCultivatorFII).toBeUndefined();
    expect(characterMap.nineMountainSectCultivatorMIII).toBeUndefined();
    expect(characterMap.nineMountainSectCultivatorFIII).toBeUndefined();
  });

  it('keeps up to four deterministic travelling disciples per eligible realm', () => {
    const first = cloneSectState();
    const second = cloneSectState();

    expect(first.worldDisciples).toEqual(second.worldDisciples);
    expect(actualWorldDiscipleRealmCounts(first)).toEqual(expectedWorldDiscipleRealmCounts(first));
    for (const worldDisciple of first.worldDisciples ?? []) {
      const disciple = first.disciples.find((entry) => entry.id === worldDisciple.discipleId);
      expect(disciple).toBeDefined();
    }
  });

  it('shares four Third Mountain slots in a year without promotions', () => {
    const state = cloneSectState();
    for (let month = 1; month <= 12; month += 1) {
      syncSectWorldDisciples(state, { year: 1101, month });
      const world = state.worldDisciples ?? [];
      expect(world.filter((entry) => entry.location === thirdMountainName)).toHaveLength(4);
      expect(actualWorldDiscipleRealmCounts(state)).toEqual(
        expectedWorldDiscipleRealmCounts(state),
      );
      for (const entry of world) {
        const disciple = state.disciples.find((member) => member.id === entry.discipleId);
        if (!disciple) throw new Error('Missing world disciple');
        expect(entry.location).toBeTruthy();
        expect(getSectWorldLocationPool(disciple)).toContain(entry.location);
      }
    }
  });

  it.each([1066, 1068])('raises the shared cap only during the %i promotion month', (year) => {
    const state = cloneSectState();
    for (const month of [4, 5, 6]) {
      syncSectWorldDisciples(state, { year, month });
      const visitors = state.worldDisciples?.filter(
        (entry) => entry.location === thirdMountainName,
      );
      expect(visitors).toHaveLength(month === 5 ? 12 : 4);
      expect(actualWorldDiscipleRealmCounts(state)).toEqual(
        expectedWorldDiscipleRealmCounts(state),
      );
    }
  });

  it('keeps map disciples spread across the available realms', () => {
    const state = cloneSectState();
    const baseDisciples = state.disciples.slice(0, 4);
    state.disciples = [
      {
        ...baseDisciples[0],
        id: 'world-selection-body-forging',
        rank: 'outerDisciple',
        realm: 'bodyForging',
      },
      {
        ...baseDisciples[1],
        id: 'world-selection-meridian-opening',
        rank: 'outerDisciple',
        realm: 'meridianOpening',
      },
      {
        ...baseDisciples[2],
        id: 'world-selection-qi-condensation',
        rank: 'innerDisciple',
        realm: 'qiCondensation',
      },
      {
        ...baseDisciples[3],
        id: 'world-selection-core-formation',
        rank: 'innerDisciple',
        realm: 'coreFormation',
      },
      {
        ...baseDisciples[3],
        id: 'world-selection-pillar-creation',
        rank: 'coreDisciple',
        realm: 'pillarCreation',
      },
    ];

    syncSectWorldDisciples(state, { year: 1100, month: 1 });

    expect(
      state.worldDisciples?.map(
        (worldDisciple) =>
          state.disciples.find((disciple) => disciple.id === worldDisciple.discipleId)?.realm,
      ),
    ).toEqual(['bodyForging', 'meridianOpening', 'qiCondensation', 'coreFormation']);
  });

  it('migrates an existing save without character-slice data', () => {
    const state = cloneSectState();
    delete state.worldDisciples;

    simulateSectPopulationToMonth(state, state.lastSimulatedMonth ?? { year: 1066, month: 1 });

    expect(actualWorldDiscipleRealmCounts(state)).toEqual(expectedWorldDiscipleRealmCounts(state));
  });

  it('builds the runtime character with the roster identity and rewrites template dialogue', () => {
    const state = cloneSectState();
    const worldDisciple = state.worldDisciples?.[0];
    const disciple = state.disciples.find((entry) => entry.id === worldDisciple?.discipleId);
    expect(worldDisciple).toBeDefined();
    expect(disciple).toBeDefined();
    if (!worldDisciple || !disciple) {
      return;
    }

    const character = buildGeneratedSectCharacter(disciple, worldDisciple);
    const serialized = JSON.stringify(character.definitions);

    expect(character.name).toBe(`${GENERATED_SECT_CHARACTER_PREFIX}${disciple.id}`);
    expect(character.displayName).toBe(`${disciple.surname} ${disciple.forename}`);
    expect(character.sectMembership?.rank).toBe(disciple.rank);
    expect(character.sectMembership?.rankProgression).toBe('simulated');
    expect(serialized).not.toContain('nineMountainSectCultivator');
    expect(character.definitions[0].stats.every((entry) => entry.stats.drops.length === 0)).toBe(
      true,
    );
  });

  it('gives generated characters using guidance builds the builder droplet pool', () => {
    const state = cloneSectState();
    const testDisciples = Array.from({ length: 100 }, (_, index) => ({
      ...state.disciples[0],
      id: `guidance-droplet-test-${index}`,
      realm: 'coreFormation' as const,
      school: 'weapon' as const,
    }));
    const disciple = testDisciples.find((candidate) => {
      const builds = getGuidanceBuilds(candidate.realm, candidate.school);
      return Boolean(
        builds[new Prando(`${candidate.id}:guidance-build`).nextInt(0, builds.length)],
      );
    });
    expect(disciple).toBeDefined();
    if (!disciple) throw new Error('Missing a Core Formation disciple with a guidance build');

    const builds = getGuidanceBuilds(disciple.realm, disciple.school);
    const build = builds[new Prando(`${disciple.id}:guidance-build`).nextInt(0, builds.length)];
    expect(build).toBeDefined();
    if (!build) throw new Error('Expected the generated disciple to use a guidance build');

    const profile = prepareDiscipleGuidance(disciple);
    const builderDroplets = makeGuidanceFighter(disciple, {
      ...profile,
      ...(build.equipment && { equipment: build.equipment }),
    }).qiDroplets;
    const character = buildGeneratedSectCharacter(disciple, {
      discipleId: disciple.id,
      location: thirdMountainName,
      encounterCooldowns: {},
      sparCooldown: 0,
    });

    expect(builderDroplets).toBeGreaterThan(0);
    expect(character.definitions[0].stats.map(({ stats }) => stats.qiDroplets)).toEqual(
      character.definitions[0].stats.map(() => builderDroplets),
    );
  });

  it('does not send high realm generated disciples into low realm rescue encounters', () => {
    const state = cloneSectState();
    const baseDisciple = state.disciples[0];
    const disciple = {
      ...baseDisciple,
      id: 'pillar-creation-rescue-check',
      rank: 'coreDisciple' as const,
      sex: 'female' as const,
      realm: 'pillarCreation' as const,
    };
    const character = buildGeneratedSectCharacter(disciple, {
      discipleId: disciple.id,
      location: 'Jingdi Rise',
      encounterCooldowns: {},
      sparCooldown: 0,
    });
    const jingdiRiseEncounter = character.definitions[0].encounters.find(
      (encounter) => encounter.id === 'jingdiRiseEncounter',
    );

    expect(jingdiRiseEncounter).toBeDefined();
    if (!jingdiRiseEncounter) {
      return;
    }

    expect(isGeneratedSectEncounterRealmAppropriate(jingdiRiseEncounter, 'pillarCreation')).toBe(
      false,
    );
    expect(isGeneratedSectEncounterRealmAppropriate(jingdiRiseEncounter, 'coreFormation')).toBe(
      true,
    );
    expect(isGeneratedSectEncounterRealmAppropriate(jingdiRiseEncounter, 'qiCondensation')).toBe(
      true,
    );
  });

  it('exposes the live rank for every generated disciple tier', () => {
    const state = cloneSectState();

    for (const rank of sectDiscipleRanks) {
      const disciple = state.disciples.find((entry) => entry.rank === rank);
      expect(disciple).toBeDefined();
      if (!disciple) {
        continue;
      }

      expect(getSectMemberRank(state, `${GENERATED_SECT_CHARACTER_PREFIX}${disciple.id}`)).toBe(
        rank,
      );
    }
  });

  it('uses a promoted rank for simulated named disciples and excludes inactive members', () => {
    const state = cloneSectState();
    const namedMember = state.authoredMembers.find(
      (member) => member.memberType === 'character' && member.characterName === 'Aei Ma',
    );
    expect(namedMember?.memberType).toBe('character');
    if (!namedMember || namedMember.memberType !== 'character') {
      return;
    }

    namedMember.rank = 'innerDisciple';
    expect(getSectMemberRank(state, namedMember.characterName)).toBe('innerDisciple');

    namedMember.status = 'dead';
    expect(getSectMemberRank(state, namedMember.characterName)).toBeUndefined();
  });

  it('replaces authored sect-role actors with a real matching roster member', () => {
    const state = cloneSectState();
    const gameEvent: GameEvent = {
      location: 'Nine Mountain Sect',
      steps: [
        { kind: 'speech', character: innerFemaleSectDiscipleActor, text: 'Test.' },
        { kind: 'speech', character: innerFemaleSectDiscipleActor, text: 'Again.' },
      ],
    };

    const resolved = resolveSectEventDiscipleActors(gameEvent, state);
    const serialized = JSON.stringify(resolved);

    expect(serialized).not.toContain(innerFemaleSectDiscipleActor);
    expect(serialized).toContain(GENERATED_SECT_CHARACTER_PREFIX);
    const matchingNames = state.disciples
      .filter((disciple) => disciple.rank === 'innerDisciple' && disciple.sex === 'female')
      .map((disciple) => `${GENERATED_SECT_CHARACTER_PREFIX}${disciple.id}`);
    expect(matchingNames.some((name) => serialized.includes(name))).toBe(true);
  });
});
