import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function dualRoom(pool: string): DelveRoomConfig {
  return {
    id: 'dual',
    displayName: 'Twin Keepers',
    description: 'Fight two aspects at once to gain a remnant.',
    steps: [
      { kind: 'dualCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: true }] },
    ],
  };
}
