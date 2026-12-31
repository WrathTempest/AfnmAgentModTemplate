import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function reinforcementRoom(pool: string): DelveRoomConfig {
  return {
    id: 'reinforcement',
    displayName: 'Risen Shade',
    description: 'Fight an aspect guarded by a shade that rises again when struck down.',
    steps: [
      { kind: 'reinforcementCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: true }] },
    ],
  };
}
