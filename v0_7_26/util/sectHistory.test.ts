import { describe, expect, it } from 'vitest';
import type { SectState } from '../types/sect';
import { buildSectHistory } from './sectHistory';

const stamp = (year: number, month = 1, day = 1) => ({ year, month, day });

describe('buildSectHistory', () => {
  it('merges simulation events with authored deaths and player promotions in newest-first order', () => {
    const state: SectState = {
      rank: 'innerDisciple',
      promotedAt: { innerDisciple: stamp(1068, 5, 30) },
      disciples: [],
      authoredMembers: [
        {
          memberType: 'player',
          id: 'player',
          status: 'active',
          statusChangedAt: stamp(1066),
          role: 'disciple',
          joinedAt: stamp(1066),
        },
        {
          memberType: 'character',
          id: 'character:Forgelord',
          characterName: 'Forgelord',
          status: 'dead',
          statusChangedAt: stamp(1069, 3, 12),
          role: 'elder',
          rank: 'elder',
          rankProgression: 'fixed',
          elderSeat: 4,
          joinedAt: stamp(1066),
          rankedAt: stamp(1066),
        },
      ],
      nextDiscipleSequence: 0,
      populationEvents: [
        {
          id: '1067-1-inducted-test',
          kind: 'inducted',
          discipleId: 'test',
          discipleName: 'Li Test',
          at: stamp(1067),
          toRank: 'outerDisciple',
        },
      ],
    };

    const history = buildSectHistory(state, 'Test Player');

    expect(history.map((entry) => entry.kind)).toEqual([
      'died',
      'rankAdvanced',
      'inducted',
      'joined',
    ]);
    expect(history[0]).toMatchObject({ memberName: 'Forgelord', kind: 'died' });
    expect(history[1]).toMatchObject({
      memberName: 'Test Player',
      fromRank: 'outerDisciple',
      toRank: 'innerDisciple',
    });
  });

  it('omits roster initialization and pregame events but keeps later story changes', () => {
    const state: SectState = {
      rank: 'outerDisciple',
      disciples: [],
      authoredMembers: [
        {
          memberType: 'player',
          id: 'player',
          role: 'disciple',
          status: 'active',
          joinedAt: stamp(1066),
          statusChangedAt: stamp(1066),
        },
        {
          memberType: 'character',
          id: 'character:Forgelord',
          characterName: 'Forgelord',
          role: 'elder',
          rank: 'elder',
          rankProgression: 'fixed',
          status: 'absent',
          joinedAt: stamp(1066),
          rankedAt: stamp(1066),
          statusChangedAt: stamp(1066),
        },
        {
          memberType: 'character',
          id: 'character:Needle Fairy',
          characterName: 'Needle Fairy',
          role: 'elder',
          rank: 'elder',
          rankProgression: 'fixed',
          status: 'absent',
          joinedAt: stamp(1066),
          rankedAt: stamp(1066),
          statusChangedAt: stamp(1067),
        },
        {
          memberType: 'character',
          id: 'character:Aei Ma',
          characterName: 'Aei Ma',
          role: 'disciple',
          rank: 'outerDisciple',
          rankProgression: 'simulated',
          status: 'active',
          joinedAt: stamp(1066),
          rankedAt: stamp(1066),
          statusChangedAt: stamp(1066),
        },
      ],
      nextDiscipleSequence: 0,
      populationEvents: [
        {
          id: 'old',
          kind: 'inducted',
          discipleId: 'old',
          discipleName: 'Old Member',
          at: stamp(1065),
        },
      ],
    };
    expect(
      buildSectHistory(state, 'Player').map((entry) => [entry.kind, entry.memberName]),
    ).toEqual([
      ['absent', 'Needle Fairy'],
      ['joined', 'Player'],
    ]);
    state.authoredMembers[1].status = 'dead';
    state.authoredMembers[1].statusChangedAt = stamp(1068);
    expect(buildSectHistory(state, 'Player')[0]).toMatchObject({
      kind: 'died',
      memberName: 'Forgelord',
    });
  });

  it('does not duplicate an authored tournament promotion already in the simulation log', () => {
    const promotedAt = stamp(1072, 5, 30);
    const state: SectState = {
      rank: 'outerDisciple',
      disciples: [],
      authoredMembers: [
        {
          memberType: 'character',
          id: 'character:Aei Ma',
          characterName: 'Aei Ma',
          status: 'active',
          statusChangedAt: stamp(1066),
          role: 'disciple',
          rank: 'innerDisciple',
          rankProgression: 'simulated',
          joinedAt: stamp(1066),
          rankedAt: promotedAt,
        },
      ],
      nextDiscipleSequence: 0,
      populationEvents: [
        {
          id: 'stored-promotion',
          kind: 'rankAdvanced',
          discipleId: 'character:Aei Ma',
          discipleName: 'Aei Ma',
          at: promotedAt,
          fromRank: 'outerDisciple',
          toRank: 'innerDisciple',
        },
      ],
    };

    expect(
      buildSectHistory(state, 'Test Player').filter(
        (entry) => entry.kind === 'rankAdvanced' && entry.memberId === 'character:Aei Ma',
      ),
    ).toHaveLength(1);
  });
  it('recovers old tournament placings and retains recorded placings after cards expire', () => {
    const at = stamp(1068, 5, 30);
    const state: SectState = {
      rank: 'innerDisciple',
      promotedAt: { innerDisciple: at },
      disciples: [],
      authoredMembers: [],
      nextDiscipleSequence: 0,
      populationEvents: [
        {
          id: 'promotion',
          kind: 'rankAdvanced',
          discipleId: 'npc',
          discipleName: 'Li Wen',
          at,
          toRank: 'innerDisciple',
        },
      ],
      promotionTournaments: [
        {
          id: 'outer-to-inner:1068',
          ruleId: 'outer-to-inner',
          year: 1068,
          month: 5,
          seed: 1,
          participantIds: ['npc'],
          simulatedPromotedMemberIds: ['npc'],
          promotedMemberIds: ['npc'],
          playerParticipated: true,
          playerPlacement: 1,
          resolvedAt: at,
        },
      ],
    };
    const history = buildSectHistory(state, 'Player');
    expect(history.find((entry) => entry.memberId === 'player')?.tournamentPlacement).toBe(1);
    expect(history.find((entry) => entry.memberId === 'npc')?.tournamentPlacement).toBe(2);
    state.populationEvents[0].tournamentPlacement = 2;
    state.promotionPlacements = { innerDisciple: 1 };
    state.promotionTournaments = [];
    expect(buildSectHistory(state, 'Player')).toEqual(history);
  });
});
