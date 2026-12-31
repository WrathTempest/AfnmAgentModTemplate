import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function swarmRoom(pool: string): DelveRoomConfig {
  return {
    id: 'swarm',
    displayName: 'Swarm',
    description: 'Fight three shades at once to gain a remnant.',
    steps: [
      { kind: 'swarmCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: false }] },
    ],
  };
}
