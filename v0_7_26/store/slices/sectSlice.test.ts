import { archivedSectEvents } from '../../util/sectHistoryArchive';
import Prando from 'prando';
import { describe, expect, it } from 'vitest';
import {
  createInitialSectPopulation,
  initialGeneratedSectPopulationTarget,
  initialSectRankTargets,
  SECT_POPULATION_SEED,
} from '../../data/sect/sectPopulation';
import { characterMap } from '../../data/characters/characters';
import type { Character } from '../../types/character';
import type { SectState, SectTechniqueSchool } from '../../types/sect';
import {
  getSectMonthlyDutyMortality,
  simulateSectPopulationToMonth,
} from '../../util/sectSimulation';
import { syncAuthoredSectMembers } from '../../data/sect/sectAuthoredMembers';
import reducer, {
  advanceSectPopulationMonth,
  createCaughtUpSectState,
  createInitialSectState,
  grantSectDiscipleQitherAccess,
  resolveSectPromotionTournamentResult,
  selectSectRoster,
  selectSectPopulationCounts,
  setAuthoredSectMemberStatus,
} from './sectSlice';

const cloneInitialState = (): SectState => structuredClone(createInitialSectState());

describe('sect population', () => {
  it('starts with an established PC core contingent', () => {
    const disciples = createInitialSectPopulation();
    const pillars = disciples.filter((disciple) => disciple.realm === 'pillarCreation');
    expect(pillars).toHaveLength(9);
    expect(pillars.every((disciple) => disciple.rank === 'coreDisciple')).toBe(true);
    expect(pillars.every((disciple) => disciple.coreCompressions === 9)).toBe(true);
    expect(disciples.some((disciple) => disciple.realm === 'lifeFlourishing')).toBe(false);
  });

  it('creates the same named population from the fixed seed', () => {
    const first = createInitialSectPopulation();
    const second = createInitialSectPopulation();

    expect(first).toEqual(second);
    expect(first).toHaveLength(initialGeneratedSectPopulationTarget);
    expect(new Set(first.map((disciple) => `${disciple.surname} ${disciple.forename}`)).size).toBe(
      first.length,
    );
  });

  it('starts with variable rank targets, authored members, and all six schools', () => {
    const state = cloneInitialState();
    const counts = selectSectPopulationCounts({ sect: state });
    expect(counts).toEqual({
      total: Object.values(initialSectRankTargets).reduce((total, count) => total + count, 5),
      ...initialSectRankTargets,
      elder: 5,
    });

    const roster = selectSectRoster({ sect: state });
    expect(roster.some((member) => member.memberType === 'player')).toBe(true);
    const authoredCharacterNames = roster.flatMap((member) =>
      member.memberType === 'character' ? [member.characterName] : [],
    );
    expect(authoredCharacterNames).toEqual(
      expect.arrayContaining([
        'Aei Ma',
        'Pi Lip',
        'Shiao Gian',
        'Lu Gian',
        'First Elder',
        'Needle Fairy',
        'Tidao Feng',
        'Gu Wanshu',
        'Forgelord',
        'Vault Curator',
        'Forewoman Kuang',
        'Hua Tong',
      ]),
    );
    expect(
      roster.some(
        (member) => member.memberType === 'character' && member.characterName === 'Forge Spirit',
      ),
    ).toBe(false);
    expect(
      state.authoredMembers.find(
        (member) => member.memberType === 'character' && member.characterName === 'Forgelord',
      )?.status,
    ).toBe('absent');
    expect(
      state.authoredMembers.find(
        (member) => member.memberType === 'character' && member.characterName === 'Forgelord',
      )?.elderSeat,
    ).toBe(4);

    for (const characterName of ['Aei Ma', 'Pi Lip', 'Shiao Gian']) {
      const member = state.authoredMembers.find(
        (entry) => entry.memberType === 'character' && entry.characterName === characterName,
      );
      expect(member?.memberType).toBe('character');
      if (member?.memberType === 'character') {
        expect(member.rankProgression).toBe('simulated');
      }
    }
    for (const characterName of ['Vault Curator', 'Forewoman Kuang']) {
      const member = state.authoredMembers.find(
        (entry) => entry.memberType === 'character' && entry.characterName === characterName,
      );
      expect(member?.memberType).toBe('character');
      if (member?.memberType === 'character') {
        expect(member.rankProgression).toBe('fixed');
      }
    }

    const schools: Record<SectTechniqueSchool, number> = {
      blood: 0,
      blossom: 0,
      fist: 0,
      cloud: 0,
      weapon: 0,
      celestial: 0,
    };
    for (const disciple of state.disciples) {
      schools[disciple.school] += 1;
    }

    expect(Object.values(schools).every((count) => count > 0)).toBe(true);
    expect(schools.fist).toBeGreaterThan(schools.blood);
    expect(schools.blossom).toBeGreaterThan(schools.cloud);
    expect(schools.blossom).toBeGreaterThan(schools.weapon);
    expect(schools.blossom).toBeGreaterThan(schools.celestial);
    expect(state.disciples.every((disciple) => !('build' in disciple))).toBe(true);
  });

  it('removes the opportunistic miner from existing membership and promotion records', () => {
    const state = cloneInitialState();
    state.authoredMembers.push({
      memberType: 'character',
      id: 'character:Kuang Miner',
      characterName: 'Kuang Miner',
      status: 'active',
      role: 'disciple',
      rank: 'innerDisciple',
      rankProgression: 'simulated',
      joinedAt: { year: 1066, month: 1, day: 1 },
      statusChangedAt: { year: 1066, month: 1, day: 1 },
    });
    state.populationEvents.push({
      id: 'old-miner-promotion',
      kind: 'rankAdvanced',
      discipleId: 'character:Kuang Miner',
      discipleName: 'Kuang Miner',
      at: { year: 1067, month: 1, day: 1 },
      toRank: 'coreDisciple',
    });
    syncAuthoredSectMembers(state, { year: 1067, month: 2, day: 1 });
    expect(state.authoredMembers.some((member) => member.id === 'character:Kuang Miner')).toBe(
      false,
    );
    expect(
      state.populationEvents.some((event) => event.discipleId === 'character:Kuang Miner'),
    ).toBe(false);
    expect(characterMap['Kuang Miner'].sectMembership).toBeUndefined();
  });

  it('records repeatable miscellaneous sect activity only after the game starts', () => {
    const state = cloneInitialState();
    expect(state.populationEvents).toEqual([]);
    simulateSectPopulationToMonth(state, { year: 1068, month: 12 });
    const events = state.populationEvents.filter((event) => event.kind === 'misc');
    expect(events.length).toBeGreaterThan(0);
    expect(events.every((event) => event.at.year >= 1066)).toBe(true);
    const snapshot = structuredClone(state.populationEvents);
    simulateSectPopulationToMonth(state, { year: 1068, month: 12 });
    expect(state.populationEvents).toEqual(snapshot);
  });

  it('discovers future and modded sect members from their character definition', () => {
    const state = cloneInitialState();
    const character: Character = {
      name: 'Test Mod Disciple',
      allegiance: 'Nine Mountains',
      gender: 'neutral',
      condition: '0',
      definitions: [],
      image: '',
      portrait: '',
      sectMembership: {
        rank: 'innerDisciple',
        rankProgression: 'simulated',
      },
    };
    characterMap[character.name] = character;

    try {
      const changed = syncAuthoredSectMembers(state, { year: 1066, month: 1, day: 1 });

      expect(changed).toBe(true);
      expect(
        state.authoredMembers.find(
          (member) => member.memberType === 'character' && member.characterName === character.name,
        ),
      ).toMatchObject({
        rank: 'innerDisciple',
        rankProgression: 'simulated',
      });
    } finally {
      delete characterMap[character.name];
    }
  });

  it('gives lower ranks and lower realms greater duty mortality', () => {
    const baseline = cloneInitialState().disciples[0];
    expect(baseline).toBeDefined();
    if (!baseline) {
      return;
    }

    const outer = structuredClone(baseline);
    outer.rank = 'outerDisciple';
    outer.realm = 'qiCondensation';
    const inner = structuredClone(outer);
    inner.rank = 'innerDisciple';
    const core = structuredClone(outer);
    core.rank = 'coreDisciple';

    expect(getSectMonthlyDutyMortality(outer)).toBeGreaterThan(getSectMonthlyDutyMortality(inner));
    expect(getSectMonthlyDutyMortality(inner)).toBeGreaterThan(getSectMonthlyDutyMortality(core));

    const bodyForging = structuredClone(outer);
    bodyForging.realm = 'bodyForging';
    const meridianOpening = structuredClone(outer);
    meridianOpening.realm = 'meridianOpening';
    expect(getSectMonthlyDutyMortality(bodyForging)).toBeGreaterThan(
      getSectMonthlyDutyMortality(meridianOpening),
    );
    expect(getSectMonthlyDutyMortality(meridianOpening)).toBeGreaterThan(
      getSectMonthlyDutyMortality(outer),
    );
  });

  it('simulates cultivation, death, promotion, and annual induction deterministically', () => {
    const first = cloneInitialState();
    const second = cloneInitialState();

    simulateSectPopulationToMonth(first, { year: 1078, month: 1 });
    simulateSectPopulationToMonth(second, { year: 1078, month: 1 });

    expect(first).toEqual(second);
    expect(first.nextDiscipleSequence).toBeGreaterThan(initialGeneratedSectPopulationTarget);
    const events = [
      ...archivedSectEvents(first.populationEventArchive ?? [], first.populationEventArchiveOverlap ?? 0),
      ...first.populationEvents,
    ];
    expect(events.some((event) => event.kind === 'died')).toBe(true);
    expect(events.some((event) => event.kind === 'inducted')).toBe(true);
    expect(events.some((event) => event.kind === 'realmAdvanced')).toBe(true);
    expect(events.some((event) => event.kind === 'rankAdvanced')).toBe(true);
    const routineDeaths = events.filter(
      (event) => event.deathCause === 'duty' || event.deathCause === 'yinyingMine',
    );
    const mineDeaths = routineDeaths.filter((event) => event.deathCause === 'yinyingMine');
    expect(mineDeaths.length).toBeGreaterThan(0);
    expect(mineDeaths.length / routineDeaths.length).toBeGreaterThan(0.25);
  });

  it('advances nine-compression cultivators into Pillar Creation without generating elders', () => {
    const state = cloneInitialState();
    // Select a successful roll for the dangerous Pillar Creation breakthrough.
    const disciple = state.disciples.find(
      (entry) =>
        entry.rank === 'coreDisciple' &&
        new Prando(`${SECT_POPULATION_SEED}:breakthrough:1070:1:${entry.id}`).next() >= 0.24,
    );
    expect(disciple).toBeDefined();
    if (!disciple) {
      return;
    }

    disciple.realm = 'coreFormation';
    disciple.realmProgress = 'Late';
    disciple.coreCompressions = 9;
    disciple.monthsAtProgress = disciple.monthsRequiredForProgress;
    state.disciples = [disciple];
    state.lastSimulatedMonth = { year: 1069, month: 12 };

    simulateSectPopulationToMonth(state, { year: 1070, month: 1 });

    expect(state.disciples.map((disciple) => disciple.rank)).not.toContain('elder');
    expect(state.disciples[0]?.realm).toBe('pillarCreation');
    expect(state.disciples[0]?.realmProgress).toBe('Early');
    expect(state.disciples[0]?.qitherAccess).toBeUndefined();
    expect(
      state.populationEvents.some(
        (event) =>
          event.kind === 'realmAdvanced' &&
          event.fromRealm === 'coreFormation' &&
          event.toRealm === 'pillarCreation' &&
          event.breakthroughQuality !== undefined,
      ),
    ).toBe(true);
  });

  it('reaches Pillar Creation Late but requires explicit qither access to enter Life Flourishing', () => {
    const state = cloneInitialState();
    const disciple = state.disciples.find((entry) => entry.rank === 'coreDisciple');
    expect(disciple).toBeDefined();
    if (!disciple) {
      return;
    }

    disciple.realm = 'pillarCreation';
    disciple.realmProgress = 'Early';
    disciple.monthsAtProgress = disciple.monthsRequiredForProgress;
    state.disciples = [disciple];
    state.lastSimulatedMonth = { year: 1069, month: 1 };

    simulateSectPopulationToMonth(state, { year: 1069, month: 2 });

    expect(state.disciples[0]?.realmProgress).toBe('Middle');
    expect(state.disciples[0]?.qitherAccess).toBeUndefined();

    const middleDisciple = state.disciples[0];
    if (!middleDisciple) {
      return;
    }
    middleDisciple.monthsAtProgress = middleDisciple.monthsRequiredForProgress;
    simulateSectPopulationToMonth(state, { year: 1069, month: 3 });

    const lateDisciple = state.disciples[0];
    expect(lateDisciple?.realmProgress).toBe('Late');
    if (!lateDisciple) {
      return;
    }
    lateDisciple.monthsAtProgress = lateDisciple.monthsRequiredForProgress;
    simulateSectPopulationToMonth(state, { year: 1069, month: 4 });

    expect(state.disciples[0]?.realm).toBe('pillarCreation');
    expect(state.disciples[0]?.realmProgress).toBe('Late');

    const granted = reducer(
      state,
      grantSectDiscipleQitherAccess({
        discipleId: disciple.id,
        source: 'player',
        grantedAt: { year: 1069, month: 4, day: 10 },
      }),
    );
    const progressing = structuredClone(granted);
    const grantedDisciple = progressing.disciples[0];
    expect(grantedDisciple?.qitherAccess).toEqual({
      source: 'player',
      grantedAt: { year: 1069, month: 4, day: 10 },
    });
    if (!grantedDisciple) {
      return;
    }
    grantedDisciple.monthsAtProgress = grantedDisciple.monthsRequiredForProgress;

    simulateSectPopulationToMonth(progressing, { year: 1069, month: 5 });

    expect(progressing.disciples[0]?.realm).toBe('lifeFlourishing');
    expect(progressing.disciples[0]?.realmProgress).toBe('Early');
  });

  it('uses realm and stage to select the top promotion candidates', () => {
    const state = cloneInitialState();
    const candidates = state.disciples
      .filter((disciple) => disciple.rank === 'outerDisciple')
      .slice(0, 9);
    expect(candidates).toHaveLength(9);

    for (const [index, disciple] of candidates.entries()) {
      disciple.realm = 'bodyForging';
      disciple.realmProgress = index < 7 ? 'Late' : 'Early';
      disciple.monthsAtProgress = 0;
      disciple.monthsRequiredForProgress = 100_000;
    }
    const highRealmCandidate = candidates[7];
    const weakCandidate = candidates[8];
    if (!highRealmCandidate || !weakCandidate) {
      return;
    }
    highRealmCandidate.realm = 'meridianOpening';
    for (const member of state.authoredMembers) {
      if (member.memberType === 'character' && member.rankProgression === 'simulated') {
        member.status = 'dead';
      }
    }
    state.disciples = candidates;
    state.lastSimulatedMonth = { year: 1068, month: 4 };

    simulateSectPopulationToMonth(state, { year: 1068, month: 6 });

    expect(
      state.promotionTournaments?.find(
        (entry) => entry.ruleId === 'outer-to-inner' && entry.year === 1068,
      )?.resolvedAt,
    ).toEqual({ year: 1068, month: 5, day: 30 });
    expect(state.disciples.find((disciple) => disciple.id === highRealmCandidate.id)?.rank).toBe(
      'innerDisciple',
    );
    expect(state.disciples.find((disciple) => disciple.id === weakCandidate.id)?.rank).toBe(
      'outerDisciple',
    );
  });

  it('promotes only the top three Inner disciples to Core', () => {
    const state = cloneInitialState();
    const candidates = state.disciples
      .filter((disciple) => disciple.rank === 'innerDisciple')
      .slice(0, 4);
    expect(candidates).toHaveLength(4);

    for (const disciple of candidates) {
      disciple.realm = 'qiCondensation';
      disciple.realmProgress = 'Early';
      disciple.monthsAtProgress = 0;
      disciple.monthsRequiredForProgress = 100_000;
    }
    for (const member of state.authoredMembers) {
      if (member.memberType === 'character' && member.rankProgression === 'simulated') {
        member.status = 'dead';
      }
    }
    state.disciples = candidates;
    state.lastSimulatedMonth = { year: 1068, month: 4 };

    simulateSectPopulationToMonth(state, { year: 1068, month: 6 });

    expect(
      state.populationEvents.filter(
        (event) =>
          event.kind === 'rankAdvanced' &&
          event.fromRank === 'innerDisciple' &&
          event.toRank === 'coreDisciple',
      ),
    ).toHaveLength(3);
  });

  it('uses the played tournament standings instead of the simulated promotion result', () => {
    const state = cloneInitialState();
    simulateSectPopulationToMonth(state, { year: 1068, month: 5 });

    const tournament = state.promotionTournaments?.find(
      (entry) => entry.ruleId === 'outer-to-inner' && entry.year === 1068,
    );
    expect(tournament).toBeDefined();
    if (!tournament) {
      return;
    }

    // The player placed in the top eight, so seven NPCs from the observed standings
    // receive the remaining promotions. Pick the bottom of the saved field here so
    // this result is deliberately different from the unattended simulation result.
    const observedPromotedIds = tournament.participantIds.slice(-7);
    expect(observedPromotedIds).not.toEqual(tournament.simulatedPromotedMemberIds.slice(0, 7));

    const resolvedState = reducer(
      state,
      resolveSectPromotionTournamentResult({
        tournamentId: 'nine-mountain-outer-promotion',
        year: 1068,
        promotedMemberIds: observedPromotedIds,
        playerPlacement: 4,
        resolvedAt: { year: 1068, month: 5, day: 12 },
      }),
    );
    const resolvedTournament = resolvedState.promotionTournaments?.find(
      (entry) => entry.id === tournament.id,
    );

    expect(resolvedTournament).toMatchObject({
      promotedMemberIds: observedPromotedIds,
      playerParticipated: true,
      playerPlacement: 4,
      resolvedAt: { year: 1068, month: 5, day: 12 },
    });
    expect(resolvedState.promotionPlacements?.innerDisciple).toBe(4);
    for (const [index, memberId] of observedPromotedIds.entries()) {
      expect(
        resolvedState.populationEvents.find(
          (event) => event.kind === 'rankAdvanced' && event.discipleId === memberId,
        )?.tournamentPlacement,
      ).toBe(index < 3 ? index + 1 : index + 2);
    }
    for (const memberId of tournament.participantIds) {
      const generated = resolvedState.disciples.find((entry) => entry.id === memberId);
      const authored = resolvedState.authoredMembers.find((entry) => entry.id === memberId);
      expect(generated?.rank ?? authored?.rank).toBe(
        observedPromotedIds.includes(memberId) ? 'innerDisciple' : 'outerDisciple',
      );
    }

    const afterDistribution = structuredClone(resolvedState);
    simulateSectPopulationToMonth(afterDistribution, { year: 1068, month: 6 });
    expect(
      afterDistribution.promotionTournaments?.find((entry) => entry.id === tournament.id)
        ?.promotedMemberIds,
    ).toEqual(observedPromotedIds);
  });

  it('uses the played Inner tournament top three for Core promotions', () => {
    const state = cloneInitialState();
    simulateSectPopulationToMonth(state, { year: 1068, month: 5 });

    const tournament = state.promotionTournaments?.find(
      (entry) => entry.ruleId === 'inner-to-core' && entry.year === 1068,
    );
    expect(tournament).toBeDefined();
    if (!tournament) {
      return;
    }

    // The player placed second, leaving two of the top-three promotion places
    // for the NPCs shown beside them in the completed bracket.
    const observedPromotedIds = tournament.participantIds.slice(-2);
    expect(observedPromotedIds).not.toEqual(tournament.simulatedPromotedMemberIds.slice(0, 2));

    const resolvedState = reducer(
      state,
      resolveSectPromotionTournamentResult({
        tournamentId: 'nine-mountain-inner-promotion',
        year: 1068,
        promotedMemberIds: observedPromotedIds,
        playerPlacement: 2,
        resolvedAt: { year: 1068, month: 5, day: 12 },
      }),
    );

    expect(
      resolvedState.promotionTournaments?.find((entry) => entry.id === tournament.id),
    ).toMatchObject({
      promotedMemberIds: observedPromotedIds,
      playerParticipated: true,
      playerPlacement: 2,
    });
    for (const memberId of tournament.participantIds) {
      const generated = resolvedState.disciples.find((entry) => entry.id === memberId);
      const authored = resolvedState.authoredMembers.find((entry) => entry.id === memberId);
      expect(generated?.rank ?? authored?.rank).toBe(
        observedPromotedIds.includes(memberId) ? 'coreDisciple' : 'innerDisciple',
      );
    }

    const afterDistribution = structuredClone(resolvedState);
    simulateSectPopulationToMonth(afterDistribution, { year: 1068, month: 6 });
    expect(
      afterDistribution.promotionTournaments?.find((entry) => entry.id === tournament.id)
        ?.promotedMemberIds,
    ).toEqual(observedPromotedIds);
  });

  it('admits the same January cohort to a full roster and an empty roster', () => {
    const full = cloneInitialState();
    const empty = structuredClone(full);
    empty.disciples = [];
    const firstRecruit = full.nextDiscipleSequence;
    for (const state of [full, empty]) {
      simulateSectPopulationToMonth(state, { year: 1067, month: 1 });
    }

    const cohortSize = full.nextDiscipleSequence - firstRecruit;
    expect(cohortSize).toBeGreaterThanOrEqual(15);
    expect(cohortSize).toBeLessThanOrEqual(25);
    expect(empty.disciples).toHaveLength(cohortSize);
    expect(empty.disciples.every((disciple) => disciple.rank === 'outerDisciple')).toBe(true);
    expect(full.disciples.slice(-cohortSize).map((disciple) => disciple.id)).toEqual(
      empty.disciples.map((disciple) => disciple.id),
    );
  });

  it('promotes active authored disciples without changing the player or authored elders', () => {
    const state = cloneInitialState();
    state.disciples = [];
    state.lastSimulatedMonth = { year: 1068, month: 4 };

    simulateSectPopulationToMonth(state, { year: 1068, month: 6 });

    for (const characterName of ['Aei Ma', 'Pi Lip', 'Shiao Gian']) {
      const member = state.authoredMembers.find(
        (entry) => entry.memberType === 'character' && entry.characterName === characterName,
      );
      expect(member?.rank).toBe('innerDisciple');
      expect(
        state.populationEvents.some(
          (event) =>
            event.kind === 'rankAdvanced' &&
            event.discipleId === `character:${characterName}` &&
            event.fromRank === 'outerDisciple' &&
            event.toRank === 'innerDisciple',
        ),
      ).toBe(true);
    }

    expect(state.rank).toBe('outerDisciple');
    expect(
      state.authoredMembers.find(
        (entry) => entry.memberType === 'character' && entry.characterName === 'First Elder',
      )?.rank,
    ).toBe('elder');
    expect(
      state.authoredMembers.find(
        (entry) => entry.memberType === 'character' && entry.characterName === 'Forgelord',
      )?.status,
    ).toBe('absent');
  });

  it('restores and does not promote authored disciples whose rank is fixed', () => {
    const state = cloneInitialState();
    state.disciples = [];
    state.lastSimulatedMonth = { year: 1071, month: 12 };

    const curator = state.authoredMembers.find(
      (member) => member.memberType === 'character' && member.characterName === 'Vault Curator',
    );
    expect(curator?.memberType).toBe('character');
    if (!curator || curator.memberType !== 'character') {
      return;
    }
    curator.rank = 'innerDisciple';

    simulateSectPopulationToMonth(state, { year: 1072, month: 1 });

    const updatedCurator = state.authoredMembers.find(
      (member) => member.memberType === 'character' && member.characterName === 'Vault Curator',
    );
    expect(updatedCurator?.rank).toBe('coreDisciple');
    expect(
      state.populationEvents.some(
        (event) => event.kind === 'rankAdvanced' && event.discipleId === curator.id,
      ),
    ).toBe(false);
  });

  it('lets authored events mark named elders dead without generating a replacement', () => {
    const forgelordId = 'character:Forgelord';
    const state = reducer(
      createInitialSectState(),
      setAuthoredSectMemberStatus({
        memberId: forgelordId,
        status: 'dead',
        changedAt: { year: 1078, month: 4, day: 12 },
      }),
    );

    expect(state.authoredMembers.find((member) => member.id === forgelordId)?.status).toBe('dead');
    expect(
      state.authoredMembers.find((member) => member.id === forgelordId)?.statusChangedAt,
    ).toEqual({ year: 1078, month: 4, day: 12 });
    expect(state.disciples.map((disciple) => disciple.rank)).not.toContain('elder');
  });

  it('does not process the same calendar month twice', () => {
    const once = reducer(
      createInitialSectState(),
      advanceSectPopulationMonth({ year: 1069, month: 1 }),
    );
    const twice = reducer(once, advanceSectPopulationMonth({ year: 1069, month: 1 }));

    expect(twice).toEqual(once);
  });

  it('keeps missing disciples out of the cultivation history until they return', () => {
    const state = cloneInitialState();
    const disciple = state.disciples.find((entry) => entry.rank === 'outerDisciple');
    if (!disciple) throw new Error('The initial sect roster needs an Outer Disciple.');

    disciple.realm = 'soulAscension';
    disciple.realmProgress = 'Middle';
    disciple.monthsAtProgress = 0;
    disciple.monthsRequiredForProgress = Number.MAX_SAFE_INTEGER;
    state.disciples = [disciple];

    const initialMonth = 1066 * 12;
    const mineLossMonth = Array.from({ length: 100_000 }, (_, offset) => initialMonth + offset + 1).find(
      (month) => {
        const mortality = getSectMonthlyDutyMortality(disciple);
        const died =
          new Prando(
            `${SECT_POPULATION_SEED}:duty-mortality:${month}:${disciple.id}`,
          ).next() < mortality;
        const causeIsMine =
          new Prando(`${SECT_POPULATION_SEED}:duty-cause:${month}:${disciple.id}`).next() < 0.55;
        const presumedDead =
          new Prando(`${SECT_POPULATION_SEED}:missing:${month}:${disciple.id}`).next() < 0.12;
        return died && causeIsMine && presumedDead;
      },
    );
    if (mineLossMonth === undefined) throw new Error('Could not find a deterministic mine loss month.');

    const previousMonth = mineLossMonth - 1;
    state.lastSimulatedMonth = {
      year: Math.floor(previousMonth / 12),
      month: (previousMonth % 12) + 1,
    };
    state.populationEvents.push({
      id: 'test-history-marker',
      kind: 'misc',
      discipleId: 'sect',
      discipleName: 'Nine Mountain Sect',
      at: { year: state.lastSimulatedMonth.year, month: state.lastSimulatedMonth.month, day: 1 },
    });

    const lossStamp = {
      year: Math.floor(mineLossMonth / 12),
      month: (mineLossMonth % 12) + 1,
    };
    simulateSectPopulationToMonth(state, lossStamp);

    expect(state.populationEvents.some((event) => event.kind === 'lost' && event.discipleId === disciple.id)).toBe(
      true,
    );
    expect(state.missingDisciples?.some((entry) => entry.disciple.id === disciple.id)).toBe(true);

    const escapeMonth = Array.from({ length: 1000 }, (_, offset) => mineLossMonth + offset + 1).find(
      (month) =>
        new Prando(
          `${SECT_POPULATION_SEED}:missing-escape:${month}:${disciple.id}`,
        ).next() < 0.0125,
    );
    if (escapeMonth === undefined) throw new Error('Could not find a deterministic escape month.');

    disciple.monthsRequiredForProgress = 1;
    disciple.monthsAtProgress = 0;
    const escapeStamp = {
      year: Math.floor(escapeMonth / 12),
      month: (escapeMonth % 12) + 1,
    };
    simulateSectPopulationToMonth(state, escapeStamp);

    expect(state.disciples.some((entry) => entry.id === disciple.id)).toBe(true);
    expect(state.missingDisciples?.some((entry) => entry.disciple.id === disciple.id)).toBe(false);
    expect(
      state.populationEvents.some(
        (event) => event.kind === 'returned' && event.discipleId === disciple.id && event.presumedDeathRescinded,
      ),
    ).toBe(true);
    expect(
      state.populationEvents.some(
        (event) => event.kind === 'realmAdvanced' && event.discipleId === disciple.id,
      ),
    ).toBe(false);

    const monthAfterReturn = escapeMonth + 1;
    simulateSectPopulationToMonth(state, {
      year: Math.floor(monthAfterReturn / 12),
      month: (monthAfterReturn % 12) + 1,
    });
    expect(
      state.populationEvents.some(
        (event) => event.kind === 'realmAdvanced' && event.discipleId === disciple.id,
      ),
    ).toBe(true);
  });

  it('records missing disciples after dangerous duty and breakthrough incidents', () => {
    const dutyState = cloneInitialState();
    const dutyDisciple = dutyState.disciples.find((entry) => entry.rank === 'outerDisciple');
    if (!dutyDisciple) throw new Error('The initial sect roster needs an Outer Disciple.');
    dutyDisciple.realm = 'soulAscension';
    dutyDisciple.realmProgress = 'Middle';
    dutyDisciple.monthsAtProgress = 0;
    dutyDisciple.monthsRequiredForProgress = Number.MAX_SAFE_INTEGER;
    dutyState.disciples = [dutyDisciple];

    const initialMonth = 1066 * 12;
    const dutyLossMonth = Array.from({ length: 100_000 }, (_, offset) => initialMonth + offset + 1).find(
      (month) => {
        const died =
          new Prando(
            `${SECT_POPULATION_SEED}:duty-mortality:${month}:${dutyDisciple.id}`,
          ).next() < getSectMonthlyDutyMortality(dutyDisciple);
        const dutyCause =
          new Prando(`${SECT_POPULATION_SEED}:duty-cause:${month}:${dutyDisciple.id}`).next() >=
          0.55;
        const presumedDead =
          new Prando(`${SECT_POPULATION_SEED}:missing:${month}:${dutyDisciple.id}`).next() < 0.04;
        return died && dutyCause && presumedDead;
      },
    );
    if (dutyLossMonth === undefined) throw new Error('Could not find a deterministic duty loss month.');

    dutyState.lastSimulatedMonth = {
      year: Math.floor((dutyLossMonth - 1) / 12),
      month: ((dutyLossMonth - 1) % 12) + 1,
    };
    simulateSectPopulationToMonth(dutyState, {
      year: Math.floor(dutyLossMonth / 12),
      month: (dutyLossMonth % 12) + 1,
    });
    expect(
      dutyState.populationEvents.some(
        (event) =>
          event.kind === 'lost' &&
          event.discipleId === dutyDisciple.id &&
          event.deathCause === 'duty',
      ),
    ).toBe(true);

    const breakthroughState = cloneInitialState();
    const breakthroughDisciple = breakthroughState.disciples.find(
      (entry) => entry.rank === 'outerDisciple',
    );
    if (!breakthroughDisciple) throw new Error('The initial sect roster needs an Outer Disciple.');
    breakthroughDisciple.realm = 'bodyForging';
    breakthroughDisciple.realmProgress = 'Late';
    breakthroughDisciple.monthsAtProgress = 0;
    breakthroughDisciple.monthsRequiredForProgress = 1;
    breakthroughState.disciples = [breakthroughDisciple];

    const breakthroughLossMonth = Array.from(
      { length: 100_000 },
      (_, offset) => initialMonth + offset + 1,
    ).find((month) => {
      const year = Math.floor(month / 12);
      const monthOfYear = (month % 12) + 1;
      const died =
        new Prando(
          `${SECT_POPULATION_SEED}:breakthrough:${year}:${monthOfYear}:${breakthroughDisciple.id}`,
        ).next() <
        0.03;
      const presumedDead =
        new Prando(
          `${SECT_POPULATION_SEED}:missing:${month}:${breakthroughDisciple.id}:breakthrough`,
        ).next() < 0.06;
      return died && presumedDead;
    });
    if (breakthroughLossMonth === undefined) {
      throw new Error('Could not find a deterministic breakthrough loss month.');
    }

    breakthroughState.lastSimulatedMonth = {
      year: Math.floor((breakthroughLossMonth - 1) / 12),
      month: ((breakthroughLossMonth - 1) % 12) + 1,
    };
    simulateSectPopulationToMonth(breakthroughState, {
      year: Math.floor(breakthroughLossMonth / 12),
      month: (breakthroughLossMonth % 12) + 1,
    });
    expect(
      breakthroughState.populationEvents.some(
        (event) =>
          event.kind === 'lost' &&
          event.discipleId === breakthroughDisciple.id &&
          event.deathCause === 'breakthrough',
      ),
    ).toBe(true);
    expect(
      breakthroughState.missingDisciples?.some(
        (entry) => entry.disciple.id === breakthroughDisciple.id,
      ),
    ).toBe(true);
  });

  it('computes a batched catch-up without mutating the current Redux state', () => {
    const current = cloneInitialState();
    const snapshot = structuredClone(current);
    const caughtUp = createCaughtUpSectState(current, { year: 1076, month: 1 });

    expect(current).toEqual(snapshot);
    expect(caughtUp.lastSimulatedMonth).toEqual({ year: 1076, month: 1 });
    expect(caughtUp).not.toEqual(current);
  });

  it('backfills a legacy sect population across a three-year calendar advance', () => {
    const state = cloneInitialState();
    Reflect.deleteProperty(state, 'simulationVersion');
    Reflect.deleteProperty(state, 'disciples');
    Reflect.deleteProperty(state, 'lastSimulatedMonth');

    simulateSectPopulationToMonth(state, { year: 1069, month: 1 });

    const tournament = state.promotionTournaments?.find(
      (entry) => entry.ruleId === 'outer-to-inner' && entry.year === 1068,
    );
    expect(tournament?.resolvedAt).toEqual({ year: 1068, month: 5, day: 30 });
    expect(
      state.populationEvents.filter(
        (event) =>
          event.kind === 'rankAdvanced' &&
          event.fromRank === 'outerDisciple' &&
          event.toRank === 'innerDisciple',
      ),
    ).toHaveLength(8);
  });

  it('repairs a legacy population bootstrapped after its first tournament', () => {
    const state = cloneInitialState();
    Reflect.deleteProperty(state, 'simulationVersion');
    state.lastSimulatedMonth = { year: 1069, month: 1 };

    simulateSectPopulationToMonth(state, { year: 1069, month: 1 });

    expect(
      state.promotionTournaments?.find(
        (entry) => entry.ruleId === 'outer-to-inner' && entry.year === 1068,
      )?.resolvedAt,
    ).toEqual({ year: 1068, month: 5, day: 30 });
  });

  it('produces the same result as advancing through individual monthly reducers', () => {
    let monthly = cloneInitialState();
    for (let year = 1066; year <= 1076; year += 1) {
      const firstMonth = year === 1066 ? 2 : 1;
      for (let month = firstMonth; month <= 12; month += 1) {
        monthly = reducer(monthly, advanceSectPopulationMonth({ year, month }));
      }
    }
    monthly = reducer(monthly, advanceSectPopulationMonth({ year: 1077, month: 1 }));

    const batched = createCaughtUpSectState(cloneInitialState(), { year: 1077, month: 1 });
    expect(batched).toEqual(monthly);
  });
});
