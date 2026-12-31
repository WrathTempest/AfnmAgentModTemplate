import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function directRewardRoom(pool: string): DelveRoomConfig {
  return {
    id: 'directReward',
    displayName: 'Offering',
    description: 'A remnant added to the Figment encounter, claimed on victory.',
    steps: [{ kind: 'reward', rewards: [{ pool, increasedRarity: false }] }],
  };
}
