import { describe, it, expect } from 'vitest';
import { syncAuthoredSectMembers } from './sectAuthoredMembers';
import { kuangMinerName, tidaoFengName } from '../characters/characterNames';
import {
  tidaoFengFinalQuestAvailable,
} from '../quests/questFlags';
import type { SectState, SectPromotionTournament } from '../../types/sect';

const minerId = `character:${kuangMinerName}`;
const tidaoFengId = `character:${tidaoFengName}`;

describe("syncAuthoredSectMembers tidaoFeng banishment status sync", () => {
  it('marks Tidao Feng as departed when her banishment flag is set on an existing save', () => {
    const state: SectState = {
      rank: 'coreDisciple',
      disciples: [],
      authoredMembers: [
        {
          memberType: 'character',
          id: tidaoFengId,
          characterName: tidaoFengName,
          status: 'active',
          statusChangedAt: { year: 1130, month: 1, day: 1 },
          role: 'elder',
          rank: 'elder',
          rankProgression: 'fixed',
          elderSeat: 5,
          joinedAt: { year: 1100, month: 1, day: 1 },
          rankedAt: { year: 1110, month: 1, day: 1 },
        },
      ],
      nextDiscipleSequence: 0,
      populationEvents: [],
    };

    const changed = syncAuthoredSectMembers(
      state,
      { year: 1138, month: 9, day: 23 },
      { [tidaoFengFinalQuestAvailable]: 1 },
    );

    expect(changed).toBe(true);
    const tidaoFengMember = state.authoredMembers.find((member) => member.id === tidaoFengId);
    expect(tidaoFengMember?.status).toBe('departed');
  });
});

describe("syncAuthoredSectMembers miner retiree scrub", () => {
  it('does not throw when the tournament on the state is frozen', () => {
    const tournament: SectPromotionTournament = {
      id: 'outer-to-inner:1068',
      year: 1068,
      month: 5,
      ruleId: 'outer-to-inner',
      seed: 1,
      participantIds: [minerId, 'gen:1', 'gen:2'],
      simulatedPromotedMemberIds: [minerId, 'gen:1'],
      promotedMemberIds: [minerId],
    };
    Object.freeze(tournament);
    Object.freeze(tournament.participantIds);
    Object.freeze(tournament.simulatedPromotedMemberIds);
    Object.freeze(tournament.promotedMemberIds);

    const state: SectState = {
      rank: 'outerDisciple',
      disciples: [],
      authoredMembers: [
        {
          memberType: 'character',
          id: minerId,
          characterName: kuangMinerName,
          status: 'active',
          statusChangedAt: { year: 1067, month: 1, day: 1 },
          role: 'disciple',
          rank: 'outerDisciple',
          rankProgression: 'simulated',
          joinedAt: { year: 1067, month: 1, day: 1 },
        },
      ],
      nextDiscipleSequence: 0,
      populationEvents: [],
      promotionTournaments: [tournament],
    };

    expect(() =>
      syncAuthoredSectMembers(state, { year: 1068, month: 5, day: 1 }),
    ).not.toThrow();
    expect(state.authoredMembers.some((member) => member.id === minerId)).toBe(false);
    expect(tournament.participantIds).toEqual([minerId, 'gen:1', 'gen:2']);
    expect(state.promotionTournaments?.[0].participantIds).toEqual(['gen:1', 'gen:2']);
    expect(state.promotionTournaments?.[0].simulatedPromotedMemberIds).toEqual(['gen:1']);
    expect(state.promotionTournaments?.[0].promotedMemberIds).toEqual([]);
  });
});
