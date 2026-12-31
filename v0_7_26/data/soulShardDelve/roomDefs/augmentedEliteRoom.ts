import { DelveRoomConfig } from '../../../types/soulShardDelve';

export function augmentedEliteRoom(pool: string): DelveRoomConfig {
  return {
    id: 'augmentedElite',
    displayName: "Keeper's Shadow",
    description: 'Fight an aspect that grows stronger with every round it survives.',
    steps: [
      { kind: 'augmentedEliteCombat' },
      { kind: 'reward', rewards: [{ pool, increasedRarity: false }] },
    ],
  };
}
