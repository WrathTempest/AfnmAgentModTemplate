/** Behaviour tests for issue #9772. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  addTournamentConfig,
  addTournamentReward,
  allTournamentConfigs,
  modTournamentConfigs,
  tournamentConfig,
} from '../data/tournament/configs';
import { cumulativeRewardsForRank } from '../data/tournament/tournamentStanding';

const MOD_BRACKET_ID = 'mod-test-jade-bracket';

describe('modapi tournament config surface (issue #9772)', () => {
  beforeEach(() => {
    modTournamentConfigs.length = 0;
  });

  afterEach(() => {
    modTournamentConfigs.length = 0;
  });

  it('every surfaced config has a unique id, a roster, and the declared realm', () => {
    const list = allTournamentConfigs();
    expect(list.length).toBeGreaterThan(0);

    const ids = new Set<string>();
    for (const config of list) {
      expect(ids.has(config.id), `duplicate id: ${config.id}`).toBe(false);
      ids.add(config.id);
      expect(typeof config.roster, config.id).toBe('function');
      expect(config.realm, config.id).toBeTruthy();
    }
  });

  it('registers a modded tournament config and routes it through the live roster/reward pipeline', () => {
    const rosterSpy = () => [];
    const newConfig = {
      id: MOD_BRACKET_ID,
      title: 'Jade Pavilion Invitational',
      realm: 'coreFormation' as const,
      participantBuffs: [],
      rewards: [
        { placementMin: 4, money: 100, items: [{ name: 'Mod Test Bronze', stacks: 1 }] },
        { placementMin: 1, money: 500, items: [{ name: 'Mod Test Gold', stacks: 1 }] },
      ],
      roster: rosterSpy,
    };

    addTournamentConfig(newConfig);

    expect(newConfig.roster()).toEqual([]);

    const championHaul = cumulativeRewardsForRank(1, newConfig.rewards!);
    expect(championHaul.money).toBe(600);
    expect(championHaul.items.map((i) => i.name).sort()).toEqual([
      'Mod Test Bronze',
      'Mod Test Gold',
    ]);

    const topFourHaul = cumulativeRewardsForRank(4, newConfig.rewards!);
    expect(topFourHaul.money).toBe(100);
    expect(topFourHaul.items.map((i) => i.name)).toEqual(['Mod Test Bronze']);
  });

  it('rejects a modded tournament id that collides with an existing one', () => {
    expect(() =>
      addTournamentConfig({
        id: 'shen-henda-arena-1',
        title: 'Duplicate',
        realm: 'bodyForging',
        participantBuffs: [],
        roster: () => [],
      }),
    ).toThrow(/already registered/);
  });

  it('appends a reward tier that flows through to the running payout', () => {
    const arena = tournamentConfig('shen-henda-arena-1');
    if (!arena?.rewards) {
      throw new Error('Test prerequisite failed: shen-henda-arena-1 has no rewards.');
    }
    const before = arena.rewards.length;

    addTournamentReward('shen-henda-arena-1', {
      placementMin: 3,
      money: 999,
      items: [{ name: 'Mod Test Trinket', stacks: 1 }],
    });

    expect(arena.rewards.length).toBe(before + 1);
    const augmented = arena.rewards;
    const champion = cumulativeRewardsForRank(1, augmented);
    expect(champion.items.find((i) => i.name === 'Mod Test Trinket')?.stacks).toBe(1);

    const topFour = cumulativeRewardsForRank(4, augmented);
    expect(topFour.items.some((i) => i.name === 'Mod Test Trinket')).toBe(false);

    const topTwo = cumulativeRewardsForRank(2, augmented);
    expect(topTwo.items.some((i) => i.name === 'Mod Test Trinket')).toBe(true);
  });

  it('throws when appending a reward to an unknown tournament id', () => {
    expect(() =>
      addTournamentReward('mod-test-nonexistent', {
        placementMin: 1,
        money: 1,
        items: [],
      }),
    ).toThrow(/Unknown tournamentId/);
  });
});
