import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function cursedRewardRoom(pool: string): DelveRoomConfig {
  return {
    id: 'cursedReward',
    displayName: 'Cursed Offering',
    description:
      'Choose one of three curses to carry for the rest of the delve, then gain a remnant.',
    steps: [
      { kind: 'curse', count: 3 },
      { kind: 'reward', rewards: [{ pool, increasedRarity: false }] },
    ],
  };
}
