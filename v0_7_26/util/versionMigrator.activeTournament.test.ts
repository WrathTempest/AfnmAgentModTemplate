import { describe, expect, it } from 'vitest';

import { tournamentEntrants } from '../data/tournament/tournamentEntrants';
import { innerToCorePromotionRule } from '../data/sect/sectPromotionSchedule';
import { rootReducer, type RootState } from '../store';
import { buildTournamentCraftRecipe } from '../data/tournament/tournamentCraftRecipe';
import {
  migrateTournamentToConfigReference,
  migrateVersion,
  restoreOrphanedSectPromotionTournament,
} from './versionMigrator';

const tournamentId = 'diao-gian-liangtiao-1';
const seed = 14129;

it('updates the judges mark on a saved tournament craft without restarting the round', async () => {
  const saved = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  saved.version.version = '0.7.23';
  saved.crafting.recipe = buildTournamentCraftRecipe('control', 'forge', 'coreFormation', 1, 8);
  saved.tournament.craftChallenge = {
    harmony: 'forge',
    pill: 'control',
    roundIndex: 5,
    opponentKey: 'finalist',
    opponent: { harmony: 'forge', quality: 7 },
  };
  const migrated = await migrateVersion(saved, '0.7.23');
  expect(migrated?.crafting.recipe?.customThreshold?.threshold).toBe(6);
  expect(migrated?.tournament.craftChallenge).toEqual(saved.tournament.craftChallenge);
});

describe('migrating an active tournament with fighter keys from an older draw', () => {
  it('remaps the saved player opponent to a fighter in the current draw', () => {
    const state = {
      tournament: {
        tournamentId,
        seed,
        previousRounds: [
          {
            matches: [
              { isPlayer: true, secondKey: 'legacy-fighter-a', victor: 'first' },
              {
                isPlayer: false,
                firstKey: 'legacy-fighter-b',
                secondKey: 'legacy-fighter-c',
                victor: 'second',
              },
              {
                isPlayer: false,
                firstKey: 'legacy-fighter-d',
                secondKey: 'legacy-fighter-e',
                victor: 'first',
              },
              {
                isPlayer: false,
                firstKey: 'legacy-fighter-f',
                secondKey: 'legacy-fighter-g',
                victor: 'first',
              },
            ],
          },
        ],
        currentRound: {
          matches: [
            { isPlayer: true, secondKey: 'legacy-fighter-d' },
            { isPlayer: false, firstKey: 'legacy-fighter-f', secondKey: 'legacy-fighter-h' },
          ],
        },
        fighterHealth: { 'legacy-fighter-d': { hp: 40, maxHp: 100 } },
        tournamentBuffs: { 'legacy-fighter-d': { damage: 2 } },
      },
    } as unknown as RootState;

    const currentEntrants = tournamentEntrants(state.tournament);

    migrateTournamentToConfigReference(state);

    const currentOpponent = state.tournament.currentRound?.matches[0].secondKey;
    expect(currentEntrants.some((fighter) => fighter.name === currentOpponent)).toBe(true);
    expect(state.tournament.fighterHealth?.[currentOpponent ?? '']).toEqual({
      hp: 40,
      maxHp: 100,
    });
    expect(state.tournament.tournamentBuffs?.[currentOpponent ?? '']).toEqual({ damage: 2 });
  });
});

describe('recovering a cleared sect promotion bracket', () => {
  const entryFlag = 'sectPromotionEntered_innerDisciple';
  const unfinishedCard = () => ({
    id: 'inner-to-core:1086',
    ruleId: 'inner-to-core',
    year: 1086,
    month: 5,
    seed: 1,
    participantIds: ['player-entry'],
    simulatedPromotedMemberIds: [],
    startedAt: { year: 1086, month: 5, day: 1 },
  });
  const eventSteps = [
    { kind: 'flag', flag: entryFlag, value: 'year', global: true },
    {
      kind: 'tournament',
      tournamentId: innerToCorePromotionRule.tournamentId,
      victory: [],
      defeat: [],
    },
  ];

  it('returns an unresolved event to its tournament entry step', () => {
    const state = {
      tournament: {},
      calendar: { year: 1086 },
      gameData: { flags: { [entryFlag]: 1086 } },
      gameEvent: {
        gameEvent: { location: 'Third Mountain', steps: eventSteps },
        eventStepStack: [eventSteps],
        indexStack: [1],
        textHistory: [{ text: '&gt; <i style="color: grey">Tournament...</i>' }],
      },
      sect: { promotionTournaments: [unfinishedCard()] },
    } as unknown as RootState;

    expect(restoreOrphanedSectPromotionTournament(state)).toBe(true);
    expect(state.gameEvent.indexStack).toEqual([3]);
    expect(state.gameData.flags[entryFlag]).toBeUndefined();
    expect(state.sect.promotionTournaments?.[0].startedAt).toBeUndefined();
    expect(state.gameEvent.textHistory).toEqual([]);
    const entryChoice = state.gameEvent.eventStepStack[0][3];
    if (entryChoice?.kind !== 'choice') throw new Error('Missing refreshed registration choice');
    expect(
      entryChoice.choices.flatMap((choice) => choice.children).find((step) => step.kind === 'tournament'),
    ).toMatchObject({ placementBranches: expect.any(Array) });
    expect(restoreOrphanedSectPromotionTournament(state)).toBe(false);
  });

  it('leaves an active tournament run alone', () => {
    const state = {
      tournament: { tournamentId: innerToCorePromotionRule.tournamentId },
      calendar: { year: 1086 },
      gameData: { flags: { [entryFlag]: 1086 } },
      gameEvent: {
        gameEvent: { location: 'Third Mountain', steps: eventSteps },
        eventStepStack: [eventSteps],
        indexStack: [1],
        textHistory: [{ text: '&gt; <i style="color: grey">Tournament...</i>' }],
      },
      sect: { promotionTournaments: [unfinishedCard()] },
    } as unknown as RootState;

    expect(restoreOrphanedSectPromotionTournament(state)).toBe(false);
    expect(state.gameEvent.indexStack).toEqual([1]);
    expect(state.sect.promotionTournaments?.[0].startedAt).toEqual({
      year: 1086,
      month: 5,
      day: 1,
    });
  });
});
