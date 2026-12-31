import { afterEach, describe, expect, it } from 'vitest';
import { rootReducer, type RootState } from '../store';
import { createInitialSectState } from '../store/slices/sectSlice';
import { createSectSimulationContext } from '../store/slices/sectSlice';
import { handleTournament } from '../store/slices/event/stepHandlers/handleTournament';
import {
  createSectPromotionTournamentFighters,
  getPlayedSectPromotionResult,
  getSectPromotionTournament,
} from './sectPromotionTournament';
import {
  preparePromotionTournaments,
  resolveSectPromotionTournament,
  simulateSectPopulationToMonth,
} from './sectSimulation';
import { getCharacterStats } from './getCharacterStats';
import { fighterSchool } from '../data/guidance/guidanceLibrary';
import { getExpectedPower } from './entityUtils';
import { createEnemyCombatEntity } from './createEnemyCombatEntity';
import { characterMap } from '../data/characters/characters';
import { aeiMa } from '../data/characters/aeiMa/aeiMa';
import { piLip } from '../data/characters/piLip/piLip';
import { shiaoGian } from '../data/characters/shiaoGian/shiaoGian';
import { feiNaLi } from '../data/characters/feiNaLi/feiNaLi';
import { nineMountainOuterPromotion } from '../data/tournament/configs/nineMountainOuterPromotion';
import { nineMountainInnerPromotion } from '../data/tournament/configs/nineMountainInnerPromotion';
import {
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  sectPromotionMissionPointsFlag,
  SECT_PROMOTION_REQUIRED_MISSION_POINTS,
} from '../data/sect/sectPromotionSchedule';
import { clearTournamentEntrants, tournamentEntrants } from '../data/tournament/tournamentEntrants';
import type { SectCharacterMember, SectPromotionTournament } from '../types/sect';
import type { TournamentRound, TournamentStep } from '../types';
import { assignThirdPlace } from '../data/tournament/tournamentStanding';
import { configureStore } from '@reduxjs/toolkit';
import { completeTournament } from '../store/slices/event/eventSlice';
import tournamentReducer, { initTournament } from '../store/slices/tournamentSlice';
import { getTechniqueSlots } from './getTechniqueSlots';
import { markDidEncounter } from '../store/slices/charactersSlice';

const at = { year: 1068, month: 5, day: 1 };
const freshState = (): RootState => {
  const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  state.sect = createInitialSectState();
  state.sect.lastSimulatedMonth = at;
  state.calendar = { ...state.calendar, ...at };
  // Promotion participants have progressed beyond their noncombat tutorial definitions.
  for (const character of [aeiMa, piLip, shiaoGian]) {
    markDidEncounter(state.characters, character.name);
    const defIndex = character.definitions.findIndex((definition) => definition.stats.length > 0);
    if (defIndex < 0) throw new Error(`Missing combat definition for ${character.name}`);
    state.characters.characterData[character.name].defIndex = defIndex;
  }
  return state;
};
const step: TournamentStep = {
  kind: 'tournament',
  tournamentId: nineMountainOuterPromotion.id,
  victory: [],
  defeat: [],
};
const eligibleFlags = {
  [sectPromotionMissionPointsFlag(outerToInnerPromotionRule)]:
    SECT_PROMOTION_REQUIRED_MISSION_POINTS,
};

afterEach(clearTournamentEntrants);

describe('played sect promotion field', () => {
  it('seeds every eligible authored character later than the opening matches', () => {
    const state = freshState();
    preparePromotionTournaments(state.sect, at, createSectSimulationContext(state));
    const card = getSectPromotionTournament(state.sect, nineMountainOuterPromotion.id, at.year);
    if (!card) throw new Error('Missing promotion card');
    const fighters = createSectPromotionTournamentFighters(
      state,
      nineMountainOuterPromotion,
      card,
      {},
    );
    const authoredCharacterMembers = card.participantIds
      .slice(0, outerToInnerPromotionRule.entrantCount - 1)
      .flatMap((memberId) => {
        const member = state.sect.authoredMembers.find(
          (entry) => entry.memberType === 'character' && entry.id === memberId,
        );
        return member?.memberType === 'character' &&
          member.rank === outerToInnerPromotionRule.from &&
          member.status === 'active'
          ? [member]
          : [];
      });
    expect(authoredCharacterMembers.length).toBeGreaterThan(0);
    for (const member of authoredCharacterMembers) {
      const character = characterMap[member.characterName];
      if (!character) throw new Error(`Missing character definition: ${member.characterName}`);
      const fighter = fighters.find((entry) => entry.name === member.id);
      expect(fighter).toBeDefined();
      const authored = getCharacterStats(character, state.characters, {});
      expect(fighter?.displayName).toBe(authored.displayName);
      expect(fighter?.image).toBe(authored.image);
      expect(fighter?.stances).toEqual(authored.stances);
    }
    expect(fighters).toHaveLength(31);
    for (const fighter of fighters) {
      expect(fighter.stances.length, fighter.name).toBeGreaterThan(0);
      for (const stance of fighter.stances) {
        expect(stance.techniques.length, `${fighter.name}: ${stance.name}`).toBe(
          getTechniqueSlots(fighter.realm),
        );
      }
    }
    expect(fighters.every((fighter) => card.participantIds.includes(fighter.name))).toBe(true);
    expect(
      createSectPromotionTournamentFighters(state, nineMountainOuterPromotion, card, {}),
    ).toEqual(fighters);
    expect(
      tournamentEntrants({
        tournamentId: step.tournamentId,
        seed: card.seed,
        characterFighters: fighters,
      }),
    ).toEqual(fighters);
    const authoredCharacterIds = authoredCharacterMembers.map((member) => member.id);
    const bracket = tournamentReducer(
      undefined,
      initTournament({
        tournamentId: nineMountainOuterPromotion.id,
        seed: card.seed,
        characterFighters: fighters,
      }),
    );
    const authoredCharacterOpeningMatches = authoredCharacterIds.map(
      (id) =>
        bracket.currentRound?.matches.findIndex(
          (match) => match.firstKey === id || match.secondKey === id,
        ) ?? -1,
    );
    expect(authoredCharacterOpeningMatches.every((index) => index >= 8)).toBe(true);
    expect(new Set(authoredCharacterOpeningMatches).size).toBe(authoredCharacterIds.length);
    clearTournamentEntrants();
    expect(tournamentEntrants({ tournamentId: step.tournamentId, seed: card.seed })).toEqual([]);
  });

  it('seeds higher-realm generated disciples into the player’s later bracket path', () => {
    const state = freshState();
    preparePromotionTournaments(state.sect, at, createSectSimulationContext(state));
    const card = getSectPromotionTournament(state.sect, nineMountainOuterPromotion.id, at.year);
    if (!card) throw new Error('Missing promotion card');

    const npcIds = card.participantIds.slice(0, outerToInnerPromotionRule.entrantCount - 1);
    const generatedMembers = state.sect.disciples.filter(
      (member) => member.rank === outerToInnerPromotionRule.from && npcIds.includes(member.id),
    );
    const higherRealmIds = generatedMembers.slice(0, 2).map((member) => member.id);
    expect(higherRealmIds).toHaveLength(2);
    for (const member of generatedMembers) {
      member.realm = higherRealmIds.includes(member.id) ? 'qiCondensation' : 'bodyForging';
      member.realmProgress = 'Early';
    }

    const fighters = createSectPromotionTournamentFighters(
      state,
      nineMountainOuterPromotion,
      card,
      {},
    );
    const bracket = tournamentReducer(
      undefined,
      initTournament({
        tournamentId: nineMountainOuterPromotion.id,
        seed: card.seed,
        characterFighters: fighters,
      }),
    );
    const higherRealmOpeningMatches = higherRealmIds.map(
      (id) =>
        bracket.currentRound?.matches.findIndex(
          (match) => match.firstKey === id || match.secondKey === id,
        ) ?? -1,
    );

    expect(fighters.filter((fighter) => higherRealmIds.includes(fighter.name))).toHaveLength(2);
    for (const member of generatedMembers) {
      const fighter = fighters.find((entry) => entry.name === member.id);
      if (!fighter) throw new Error(`Missing generated fighter: ${member.id}`);
      expect(fighterSchool(fighter)).toBe(member.school);
      if (member.realm === 'bodyForging') {
        expect(createEnemyCombatEntity(fighter, {}).stats.power).toBeCloseTo(
          getExpectedPower(fighter.realm, fighter.realmProgress) * 1.5,
        );
      } else {
        expect(fighter.playerStyleStances?.length).toBeGreaterThan(1);
      }
    }
    expect(higherRealmOpeningMatches.every((index) => index >= 8)).toBe(true);
    expect(higherRealmOpeningMatches).not.toContain(0);
  });

  it('persists the started field and refuses re-entry or wrong-rank entry', () => {
    const state = freshState();
    expect(handleTournament(state, step, eligibleFlags)).toBe(false);
    const card = getSectPromotionTournament(state.sect, step.tournamentId, at.year);
    expect(card?.startedAt).toEqual(at);
    expect(card?.participantIds).toEqual(
      state.tournament.characterFighters?.map((fighter) => fighter.name),
    );
    expect(state.tournament.sectPromotionYear).toBe(at.year);
    const resumed = structuredClone(state);
    expect(handleTournament(resumed, step, eligibleFlags)).toBe(true);
    expect(getSectPromotionTournament(resumed.sect, step.tournamentId, at.year)).toEqual(card);
    const wrongRank = freshState();
    wrongRank.sect.rank = 'innerDisciple';
    expect(handleTournament(wrongRank, step, eligibleFlags)).toBe(true);
    expect(wrongRank.tournament.tournamentId).toBeUndefined();
  });

  it('does not substitute a background result for an in-progress card', () => {
    const state = freshState();
    handleTournament(state, step, eligibleFlags);
    simulateSectPopulationToMonth(state.sect, { year: 1068, month: 6 });
    expect(
      getSectPromotionTournament(state.sect, step.tournamentId, at.year)?.resolvedAt,
    ).toBeUndefined();
  });
});

describe('promotion entry field validation', () => {
  it('omits named disciples without combat stances from both the card and the bracket', () => {
    const state = freshState();
    state.sect.rank = 'innerDisciple';
    state.sect.disciples.forEach((disciple, index) => {
      disciple.rank = index < 30 ? 'innerDisciple' : 'outerDisciple';
    });

    const nonCombatantId = `character:${feiNaLi.name}`;
    let nonCombatant = state.sect.authoredMembers.find(
      (member) => member.memberType === 'character' && member.id === nonCombatantId,
    );
    if (!nonCombatant || nonCombatant.memberType !== 'character') {
      const newMember: SectCharacterMember = {
        memberType: 'character',
        id: nonCombatantId,
        characterName: feiNaLi.name,
        status: 'active',
        statusChangedAt: at,
        role: 'disciple',
        rank: 'innerDisciple',
        rankProgression: 'simulated',
        joinedAt: at,
        rankedAt: at,
      };
      state.sect.authoredMembers.push(newMember);
      nonCombatant = newMember;
    }
    nonCombatant.status = 'active';
    nonCombatant.role = 'disciple';
    nonCombatant.rank = 'innerDisciple';
    nonCombatant.rankProgression = 'simulated';

    for (const member of state.sect.authoredMembers) {
      if (
        member.memberType === 'character' &&
        member.id !== nonCombatantId &&
        member.rank === 'innerDisciple'
      ) {
        member.rank = 'outerDisciple';
      }
    }

    const context = createSectSimulationContext(state);
    preparePromotionTournaments(state.sect, at, context);
    const preparedCard = getSectPromotionTournament(
      state.sect,
      nineMountainInnerPromotion.id,
      at.year,
    );
    if (!preparedCard) throw new Error('Missing core promotion card');
    expect(preparedCard.participantIds).toContain(nonCombatantId);
    expect(preparedCard.participantIds).toHaveLength(innerToCorePromotionRule.entrantCount - 1);

    expect(
      handleTournament(
        state,
        {
          kind: 'tournament',
          tournamentId: nineMountainInnerPromotion.id,
          victory: [],
          defeat: [],
        },
        {
          [sectPromotionMissionPointsFlag(innerToCorePromotionRule)]:
            SECT_PROMOTION_REQUIRED_MISSION_POINTS,
        },
      ),
    ).toBe(false);

    const startedCard = getSectPromotionTournament(
      state.sect,
      nineMountainInnerPromotion.id,
      at.year,
    );
    const fighters = state.tournament.characterFighters ?? [];
    expect(startedCard?.participantIds).toEqual(fighters.map((fighter) => fighter.name));
    expect(startedCard?.participantIds).not.toContain(nonCombatantId);
    expect(
      tournamentEntrants({
        tournamentId: nineMountainInnerPromotion.id,
        seed: startedCard?.seed,
        characterFighters: fighters,
      }).map((fighter) => fighter.name),
    ).toEqual(startedCard?.participantIds);
  });
});

describe('Core third-place assignment', () => {
  const rounds: TournamentRound[] = [
    {
      matches: [
        { isPlayer: true, secondKey: 'a', victor: 'second' },
        { isPlayer: false, firstKey: 'b', secondKey: 'c', victor: 'first' },
      ],
    },
    { matches: [{ isPlayer: false, firstKey: 'a', secondKey: 'b', victor: 'first' }] },
  ];
  const card: SectPromotionTournament = {
    id: 'inner-to-core:1068',
    ruleId: 'inner-to-core',
    year: 1068,
    month: 5,
    seed: 1,
    participantIds: ['a', 'b', 'c'],
    simulatedPromotedMemberIds: ['c', 'b', 'a'],
    startedAt: at,
  };

  it('assigns third and fourth place from the semifinal losers using the tournament seed', () => {
    const assignment = assignThirdPlace(rounds, card.seed);
    if (!assignment) throw new Error('Missing third-place assignment');
    expect(assignment.matches[0]).toMatchObject({ isPlayer: true, secondKey: 'c' });
    expect(assignment.matches[0].victor).toBeDefined();
    const playerEarnedThird = assignment.matches[0].victor === 'first';
    expect(
      getPlayedSectPromotionResult(card, innerToCorePromotionRule, rounds, assignment),
    ).toEqual({
      placement: playerEarnedThird ? 3 : 4,
      promotedMemberIds: playerEarnedThird ? ['a', 'b'] : ['a', 'b', 'c'],
    });
    expect(assignThirdPlace(rounds, card.seed)).toEqual(assignment);
  });

  it('reconstructs the seeded bronze result and rejects incomplete, substituted, and resolved fields', () => {
    expect(
      getPlayedSectPromotionResult(card, innerToCorePromotionRule, rounds.slice(0, 1)),
    ).toBeUndefined();
    const assignment = assignThirdPlace(rounds, card.seed);
    if (!assignment) throw new Error('Missing third-place assignment');
    expect(getPlayedSectPromotionResult(card, innerToCorePromotionRule, rounds)).toEqual(
      getPlayedSectPromotionResult(card, innerToCorePromotionRule, rounds, assignment),
    );
    expect(
      getPlayedSectPromotionResult(
        { ...card, participantIds: ['a', 'b', 'impostor'] },
        innerToCorePromotionRule,
        rounds,
        assignment,
      ),
    ).toBeUndefined();
    expect(
      getPlayedSectPromotionResult(
        { ...card, resolvedAt: at },
        innerToCorePromotionRule,
        rounds,
        assignment,
      ),
    ).toBeUndefined();
  });
});

describe('unattended promotion', () => {
  it('uses realm and stage for named entrants, without granting companions automatic promotion', () => {
    const state = freshState();
    for (const disciple of state.sect.disciples) {
      if (disciple.rank !== 'outerDisciple') continue;
      disciple.realm = 'meridianOpening';
      disciple.realmProgress = 'Late';
    }
    const strong = {
      realm: 'qiCondensation',
      realmProgress: 'Late',
    } as const;
    const weak = {
      realm: 'bodyForging',
      realmProgress: 'Early',
    } as const;
    const context = {
      authoredPromotionProfiles: {
        [aeiMa.name]: strong,
        [piLip.name]: strong,
        [shiaoGian.name]: weak,
      },
    };
    const second = structuredClone(state.sect);
    preparePromotionTournaments(state.sect, at, context);
    preparePromotionTournaments(second, at, context);
    expect(state.sect.promotionTournaments).toEqual(second.promotionTournaments);
    simulateSectPopulationToMonth(state.sect, { year: 1068, month: 6 }, context);
    for (const character of [aeiMa, piLip]) {
      expect(
        state.sect.authoredMembers.find(
          (entry) => entry.memberType === 'character' && entry.characterName === character.name,
        ),
      ).toMatchObject({ rank: 'innerDisciple' });
    }
    expect(
      state.sect.authoredMembers.find(
        (entry) => entry.memberType === 'character' && entry.characterName === shiaoGian.name,
      ),
    ).toMatchObject({ rank: 'outerDisciple' });
    const card = getSectPromotionTournament(
      state.sect,
      outerToInnerPromotionRule.tournamentId,
      at.year,
    );
    expect(card?.playerParticipated).toBe(false);
    expect(state.sect.rank).toBe('outerDisciple');
    const before = structuredClone(card);
    if (!card) throw new Error('Missing promotion card');
    expect(
      resolveSectPromotionTournament(state.sect, card, at, {
        promotedMemberIds: [],
        playerParticipated: false,
      }),
    ).toBe(false);
    expect(card).toEqual(before);
  });
});

describe('saved promotion completion', () => {
  it.each(['first', 'second'] as const)(
    'commits the played bronze result (%s) to the roster exactly once',
    (victor) => {
      const state = freshState();
      state.sect.rank = 'innerDisciple';
      const members = [aeiMa, piLip, shiaoGian].map((character) => {
        const member = state.sect.authoredMembers.find(
          (entry) => entry.memberType === 'character' && entry.characterName === character.name,
        );
        if (!member) throw new Error('Missing named disciple');
        member.rank = 'innerDisciple';
        return member;
      });
      const [a, b, c] = members.map((member) => member.id);
      const promotionStep: TournamentStep = {
        kind: 'tournament',
        tournamentId: innerToCorePromotionRule.tournamentId,
        victory: [{ kind: 'text', text: 'First place.' }],
        defeat: [{ kind: 'text', text: 'The standings are recorded.' }],
      };
      state.gameEvent.gameEvent = { location: 'Third Mountain', steps: [promotionStep] };
      state.gameEvent.eventStepStack = [[promotionStep]];
      state.gameEvent.indexStack = [0];
      state.tournament.tournamentId = promotionStep.tournamentId;
      state.tournament.sectPromotionYear = at.year;
      state.tournament.eventStateSnapshot = structuredClone(state.gameEvent);
      state.tournament.previousRounds = [
        {
          matches: [
            { isPlayer: true, secondKey: a, victor: 'second' },
            { isPlayer: false, firstKey: b, secondKey: c, victor: 'first' },
          ],
        },
        { matches: [{ isPlayer: false, firstKey: a, secondKey: b, victor: 'first' }] },
      ];
      state.tournament.thirdPlaceRound = { matches: [{ isPlayer: true, secondKey: c, victor }] };
      state.sect.promotionTournaments = [
        {
          id: 'inner-to-core:1068',
          ruleId: 'inner-to-core',
          year: at.year,
          month: at.month,
          seed: 123,
          participantIds: [a, b, c],
          simulatedPromotedMemberIds: [c, b, a],
          startedAt: at,
        },
      ];
      const store = configureStore({
        reducer: rootReducer,
        preloadedState: structuredClone(state),
        middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
      });
      // Deliberately pass a stale display placement: the saved bracket owns the result.
      store.dispatch(completeTournament('defeat', { placement: victor === 'first' ? 4 : 3 }));
      const result = store.getState();
      expect(result.sect.rank).toBe(victor === 'first' ? 'coreDisciple' : 'innerDisciple');
      for (const id of [a, b])
        expect(result.sect.authoredMembers.find((member) => member.id === id)?.rank).toBe(
          'coreDisciple',
        );
      expect(result.sect.authoredMembers.find((member) => member.id === c)?.rank).toBe(
        victor === 'first' ? 'innerDisciple' : 'coreDisciple',
      );
      expect(result.sect.promotionTournaments?.[0]).toMatchObject({
        playerParticipated: true,
        playerPlacement: victor === 'first' ? 3 : 4,
        promotedMemberIds: victor === 'first' ? [a, b] : [a, b, c],
        resolvedAt: at,
      });
      store.dispatch(completeTournament('victory', { placement: 1 }));
      expect(store.getState()).toEqual(result);
    },
  );
});

describe('promotion eligibility follows sect rank', () => {
  it('refuses tournament entry until the mission requirement is met', () => {
    const state = freshState();
    expect(
      handleTournament(state, step, {
        [sectPromotionMissionPointsFlag(outerToInnerPromotionRule)]:
          SECT_PROMOTION_REQUIRED_MISSION_POINTS - 1,
      }),
    ).toBe(true);
    expect(state.tournament.tournamentId).toBeUndefined();
  });

  it.each(['bodyForging', 'qiCondensation', 'coreFormation', 'pillarCreation'] as const)(
    'allows an Outer Disciple at %s to enter',
    (realm) => {
      const state = freshState();
      state.player.player.realm = realm;
      expect(handleTournament(state, step, eligibleFlags)).toBe(false);
      expect(state.tournament.tournamentId).toBe(step.tournamentId);
    },
  );

  it('keeps a higher-realm Outer Disciple in the played field and strongly favours them unattended', () => {
    const state = freshState();
    const higher = state.sect.disciples.find((member) => member.rank === 'outerDisciple');
    if (!higher) throw new Error('Missing Outer Disciple');
    higher.realm = 'coreFormation';
    higher.realmProgress = 'Early';
    for (const member of state.sect.disciples) {
      if (member.rank !== 'outerDisciple' || member.id === higher.id) continue;
      member.realm = 'bodyForging';
      member.realmProgress = 'Late';
    }
    const context = createSectSimulationContext(state);
    preparePromotionTournaments(state.sect, at, context);
    const card = getSectPromotionTournament(state.sect, step.tournamentId, at.year);
    if (!card) throw new Error('Missing promotion card');
    expect(card.simulatedPromotedMemberIds).toContain(higher.id);
    const fighter = createSectPromotionTournamentFighters(
      state,
      nineMountainOuterPromotion,
      card,
      {},
    ).find((entry) => entry.name === higher.id);
    expect(fighter?.realm).toBe('coreFormation');
    simulateSectPopulationToMonth(state.sect, { year: 1068, month: 6 }, context);
    expect(state.sect.disciples.find((member) => member.id === higher.id)?.rank).toBe(
      'innerDisciple',
    );
  });
});
