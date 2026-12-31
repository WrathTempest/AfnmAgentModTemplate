/**
 * Numbered exploration links before the location-position change in 3262f5f58.
 * Each array entry is the destination of exploration1, exploration2, etc.
 * Removed links retain an empty slot so later numbers keep their old meaning.
 */
export const legacyNorthernWastesUnlocks: Record<string, readonly (string | undefined)[]> = {
  southernWasteEntranceName: ['wastelandNode16', 'wastelandNode19', 'Mechanized Ruins'],
  wastelandNode0: ['Wasteland Workshop', 'wastelandNode11', 'wastelandNode20'],
  wastelandNode1: ['Clockwork Forge Ruin', 'wastelandNode10', 'wastelandNode18'],
  wastelandNode10: ['wastelandNode1', 'wastelandNode6', 'wastelandNode8', 'Shadowed Oasis Ruin'],
  wastelandNode11: [
    'wastelandNode0',
    'wastelandNode22',
    'Collapsed Ruin',
    'Western Lu Yu Shan Pass',
  ],
  wastelandNode12: [
    'wastelandNode14',
    'Shugou Chasm',
    'Shattered Crucible Ruin',
    'wastelandNode13',
    'wastelandNode17',
  ],
  wastelandNode13: [
    'wastelandNode17',
    'Shattered Crucible Ruin',
    'Clockwork Forge Ruin',
    'wastelandNode12',
    'Eastern Lu Yu Shan Pass',
  ],
  wastelandNode14: ['wastelandNode6', 'wastelandNode12', 'Shugou Chasm', 'wastelandNode17'],
  wastelandNode15: ['wastelandNode3', 'wastelandNode9', 'Research Camp', 'wastelandNode19'],
  wastelandNode16: ['wastelandNode23', 'southernWasteEntranceName'],
  wastelandNode17: [
    'wastelandNode6',
    'wastelandNode13',
    'wastelandNode14',
    'Clockwork Forge Ruin',
    'wastelandNode12',
  ],
  wastelandNode18: ['wastelandNode1', 'wastelandNode8'],
  wastelandNode19: [
    'wastelandNode9',
    undefined,
    'southernWasteEntranceName',
    'Mechanized Ruins',
    'wastelandNode15',
  ],
  wastelandNode2: ['wastelandNode7', undefined, 'Beast-Filled Ruin'],
  wastelandNode20: [
    'wastelandNode4',
    'wastelandNode0',
    'Withered Bloom Ruin',
    'Wasteland Workshop',
    'Beast-Filled Ruin',
  ],
  wastelandNode21: ['wastelandNode5', 'wastelandNode22', 'Buzzing Ruins'],
  wastelandNode22: ['wastelandNode5', 'wastelandNode11', 'wastelandNode21'],
  wastelandNode23: ['wastelandNode16', 'wastelandNode5', undefined, 'Buzzing Ruins'],
  wastelandNode3: [undefined, 'wastelandNode7', 'wastelandNode9', 'wastelandNode15'],
  wastelandNode4: ['Research Camp', 'wastelandNode20', 'Beast-Filled Ruin', 'Wasteland Workshop'],
  wastelandNode5: ['wastelandNode21', 'wastelandNode22', 'Wasteland Workshop', 'wastelandNode23'],
  wastelandNode6: [
    'Shadowed Oasis Ruin',
    'wastelandNode14',
    'wastelandNode10',
    'wastelandNode17',
    undefined,
    'Clockwork Forge Ruin',
  ],
  wastelandNode7: ['wastelandNode2', 'wastelandNode3', 'Research Camp'],
  wastelandNode8: ['wastelandNode18', 'wastelandNode10', undefined, 'Mechanized Ruins'],
  wastelandNode9: ['wastelandNode3', 'wastelandNode15', 'wastelandNode19'],
};
