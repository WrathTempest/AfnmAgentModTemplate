import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function penaltyRoom(pool: string): DelveRoomConfig {
  return {
    id: 'penalty',
    displayName: 'Marked',
    description: 'Fight while carrying a dangerous curse to gain a remnant.',
    steps: [
      { kind: 'penaltyCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: true }] },
    ],
  };
}
