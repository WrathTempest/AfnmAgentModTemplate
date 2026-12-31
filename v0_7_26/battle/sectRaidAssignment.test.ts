import Prando from 'prando';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createInitialSectPopulation } from '../data/sect/sectPopulation';
import { findQuestBattle } from '../data/quests/sectBattleQuests';
import type { CharactersState } from '../types/reduxState';
import type { SectState } from '../types/sect';
import { getSectBattleRoster } from './sectRoster';
import { createSectRaidAssignment, sectRaidLoadoutKey, selectSectRaidReserve } from './sectRaids';
import type { Realm } from '../types/realm';
import { strongholdBattles } from '../data/battles/demonicStronghold';

const characters: CharactersState = {
  characterData: {},
  characterNotifications: [],
  globalEncounterCooldown: 0,
};
const population = createInitialSectPopulation();
const candidates: SectState = {
  rank: 'coreDisciple',
  disciples: population.map((disciple) => ({
    ...disciple,
    rank: 'innerDisciple',
    realm: 'coreFormation',
  })),
  authoredMembers: [],
  nextDiscipleSequence: population.length,
  populationEvents: [],
};
const uniqueCoreIds = [
  ...new Map(
    getSectBattleRoster(candidates, characters, {}).map((entry) => [
      sectRaidLoadoutKey(entry),
      entry.id,
    ]),
  ).values(),
].slice(0, 12);
const seniorCandidates = population
  .filter((disciple) => !uniqueCoreIds.includes(disciple.id))
  .slice(0, 3);
const seniorIds = seniorCandidates.map((disciple) => disciple.id);
const sect: SectState = {
  ...candidates,
  disciples: [
    ...candidates.disciples.filter((disciple) => uniqueCoreIds.includes(disciple.id)),
    ...seniorCandidates.map((disciple) => ({
      ...disciple,
      rank: 'coreDisciple' as const,
      realm: 'pillarCreation' as const,
    })),
  ],
};
const raid = findQuestBattle('pillarCreation:silenceTheOscillator', 'pillarCreation');
if (!raid) throw new Error('Missing Oscillator mission');

afterEach(() => vi.restoreAllMocks());

describe('upper-realm mission reserves', () => {
  it.each([0, 2, 5])('fills ten reserves with five CF, %s QC, then MO disciples', (qiCount) => {
    const base = getSectBattleRoster(candidates, characters, {})[0];
    const makeUnits = (realm: Realm, count: number) =>
      Array.from({ length: count }, (_, index) => ({
        ...base,
        id: `${realm}-${index}`,
        unit: { ...base.unit, realm },
      }));
    const pool = [
      ...makeUnits('pillarCreation', 5),
      ...makeUnits('coreFormation', 5),
      ...makeUnits('qiCondensation', qiCount),
      ...makeUnits('meridianOpening', 10),
      ...makeUnits('bodyForging', 10),
    ];
    const selected = selectSectRaidReserve(
      pool,
      'coreFormation',
      10,
      [],
      pool.filter((entry) => entry.unit.realm === 'meridianOpening').map((entry) => entry.id),
    );
    expect(selected.map((entry) => entry.unit.realm)).toEqual([
      ...Array<Realm>(5).fill('coreFormation'),
      ...Array<Realm>(qiCount).fill('qiCondensation'),
      ...Array<Realm>(5 - qiCount).fill('meridianOpening'),
    ]);
  });

  it.each(['gate', 'sanctuary'] as const)(
    'prioritizes Pillar Creation and only fills remaining stronghold %s reserves with Core Formation',
    (stage) => {
      const stronghold = {
        ...raid,
        ...strongholdBattles[stage],
        id: `demonicStronghold:${stage}`,
      };
      expect(stronghold.discipleDeployment.realm).toBe('pillarCreation');
      for (const seniorCount of [0, 1, 3]) {
        const availableSeniors = seniorIds.slice(0, seniorCount);
        const availableSect = {
          ...sect,
          disciples: sect.disciples.filter(
            (disciple) =>
              !seniorIds.includes(disciple.id) || availableSeniors.includes(disciple.id),
          ),
        };
        const assignment = createSectRaidAssignment(
          stronghold,
          availableSect,
          characters,
          {},
          'pillarCreation',
          'true',
          { id: stronghold.id, realm: 'pillarCreation', rosterIds: uniqueCoreIds },
        );
        expect(assignment.rosterIds).toHaveLength(Math.min(13, 12 + seniorCount));
        expect(assignment.rosterIds.filter((id) => seniorIds.includes(id)).sort()).toEqual(
          [...availableSeniors].sort(),
        );
        expect(assignment.rosterIds.filter((id) => uniqueCoreIds.includes(id))).toHaveLength(
          Math.min(12, 13 - seniorCount),
        );
        expect(assignment.rosterIds.slice(0, seniorCount).sort()).toEqual(
          [...availableSeniors].sort(),
        );
      }
      const fullPillarSect: SectState = {
        ...sect,
        disciples: [
          ...sect.disciples,
          ...population.slice(0, 15).map((disciple) => ({
            ...disciple,
            id: `pillar-${disciple.id}`,
            rank: 'coreDisciple' as const,
            realm: 'pillarCreation' as const,
          })),
        ],
      };
      const fullPillarAssignment = createSectRaidAssignment(
        stronghold,
        fullPillarSect,
        characters,
        {},
        'pillarCreation',
      );
      expect(fullPillarAssignment.rosterIds).toHaveLength(13);
      expect(
        fullPillarAssignment.rosterIds.every(
          (id) =>
            fullPillarSect.disciples.find((disciple) => disciple.id === id)?.realm ===
            'pillarCreation',
        ),
      ).toBe(true);
    },
  );

  it.each([73, 311, 907, 2026])(
    'offers permitted seniors despite a full lower-realm roster at seed %s',
    (seed) => {
      const rng = new Prando(seed);
      vi.spyOn(Math, 'random').mockImplementation(() => rng.next());
      expect(uniqueCoreIds).toHaveLength(12);
      const assignment = createSectRaidAssignment(raid, sect, characters, {}, 'pillarCreation');
      expect(assignment.rosterIds).toHaveLength(11);
      expect(assignment.rosterIds.filter((id) => seniorIds.includes(id))).toHaveLength(2);
      expect(assignment.rosterIds.filter((id) => uniqueCoreIds.includes(id))).toHaveLength(9);

      const refreshed = createSectRaidAssignment(
        raid,
        sect,
        characters,
        {},
        'pillarCreation',
        'true',
        assignment,
      );
      expect(refreshed.rosterIds).toEqual(assignment.rosterIds);
    },
  );

  it('repairs an existing full reserve that omitted available seniors', () => {
    const previous = {
      id: raid.id,
      realm: 'pillarCreation' as const,
      realmMode: 'true' as const,
      rosterIds: uniqueCoreIds.slice(0, 11),
      definition: raid,
    };
    const assignment = createSectRaidAssignment(
      raid,
      sect,
      characters,
      {},
      'pillarCreation',
      'true',
      previous,
    );
    expect(assignment.rosterIds).toHaveLength(11);
    expect(assignment.rosterIds.filter((id) => seniorIds.includes(id))).toHaveLength(2);
    expect(assignment.rosterIds.filter((id) => uniqueCoreIds.includes(id))).toEqual(
      previous.rosterIds.slice(0, 9),
    );
  });

  it('uses lower-realm choices when seniors are unavailable or disallowed', () => {
    const withoutSeniors = {
      ...sect,
      disciples: sect.disciples.filter((disciple) => !seniorIds.includes(disciple.id)),
    };
    const assignment = createSectRaidAssignment(
      raid,
      withoutSeniors,
      characters,
      {},
      'pillarCreation',
    );
    expect(assignment.rosterIds).toHaveLength(11);
    expect(assignment.rosterIds.every((id) => uniqueCoreIds.includes(id))).toBe(true);

    const noSeniorRaid = {
      ...raid,
      discipleDeployment: { realm: 'coreFormation' as const, higherRealmLimit: 0 },
    };
    const restricted = createSectRaidAssignment(
      noSeniorRaid,
      sect,
      characters,
      {},
      'pillarCreation',
    );
    expect(restricted.rosterIds).toHaveLength(11);
    expect(restricted.rosterIds.every((id) => uniqueCoreIds.includes(id))).toBe(true);
  });
});
