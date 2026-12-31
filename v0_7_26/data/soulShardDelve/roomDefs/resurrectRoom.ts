import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function resurrectRoom(pool: string): DelveRoomConfig {
  return {
    id: 'resurrect',
    displayName: 'Tethered',
    description: 'Fight an aspect and a shade. Each rises once from a killing blow. Put both down for good.',
    steps: [
      { kind: 'tetheredCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: true }] },
    ],
  };
}
