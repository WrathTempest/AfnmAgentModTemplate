import { Quest } from '../../../types';

/**
 * Plot outline:
 * Use flame to enter shattered crucible ruin
 * Find broken pillar within
 * Unlock Soul shard delve -> requires reaching last stage
 * Repair pillar 'patch'
 * Linked to Firmaments Enigma quest. Required to progress it. Unlocks lore about the death of the creator, and the demonic sects
 */
export const theBlazingPillar: Quest = {
  name: 'The Blazing Pillar',
  description:
    'The Celadon Flame has tasked you with investigating a legacy of Dong Tiang, in the depths of the Northern Wastes.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      completionCondition: '0',
      hint: 'Not available in this game version',
    },
  ],
  rewards: [],
};
