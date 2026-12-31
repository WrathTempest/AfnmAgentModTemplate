import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function trioRoom(pool: string): DelveRoomConfig {
  return {
    id: 'trio',
    displayName: 'Triad',
    description: 'Fight three aspects in sequence to gain a remnant.',
    steps: [
      { kind: 'trioCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: true }] },
    ],
  };
}
