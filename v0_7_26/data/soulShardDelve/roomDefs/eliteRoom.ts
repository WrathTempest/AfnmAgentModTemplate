import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function eliteRoom(pool: string): DelveRoomConfig {
  return {
    id: 'elite',
    displayName: 'Keeper',
    description: 'Defeat an aspect to gain a remnant.',
    steps: [
      { kind: 'eliteCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: false }] },
    ],
  };
}
