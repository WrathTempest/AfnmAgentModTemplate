import { describe, expect, it } from 'vitest';
import type { SectPromotionTournament } from '../types/sect';
import type { TournamentRound } from '../types/tournament';
import { innerToCorePromotionRule } from '../data/sect/sectPromotionSchedule';
import { getPlayedSectPromotionResult } from './sectPromotionTournament';

describe('issue #14617', () => {
  it('records a tournament champion when the third-place bout has no result', () => {
    const tournament: SectPromotionTournament = {
      id: 'inner-to-core:1230',
      ruleId: innerToCorePromotionRule.id,
      year: 1230,
      month: 5,
      seed: 1,
      participantIds: ['a', 'b', 'c'],
      simulatedPromotedMemberIds: ['a', 'b', 'c'],
      startedAt: { year: 1230, month: 5, day: 8 },
    };
    const rounds: TournamentRound[] = [
      {
        matches: [
          { isPlayer: true, secondKey: 'a', victor: 'first' },
          { isPlayer: false, firstKey: 'b', secondKey: 'c', victor: 'first' },
        ],
      },
      { matches: [{ isPlayer: true, secondKey: 'b', victor: 'first' }] },
    ];

    const result = getPlayedSectPromotionResult(tournament, innerToCorePromotionRule, rounds);

    expect(result?.placement).toBe(1);
    expect(result?.promotedMemberIds).toContain('b');
    expect(result?.promotedMemberIds).toHaveLength(2);
  });
});
