import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function hordeRoom(pool: string): DelveRoomConfig {
  return {
    id: 'horde',
    displayName: 'Surge',
    description: 'Fight two shades then an aspect in sequence to gain a remnant.',
    steps: [
      { kind: 'hordeCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: false }] },
    ],
  };
}
