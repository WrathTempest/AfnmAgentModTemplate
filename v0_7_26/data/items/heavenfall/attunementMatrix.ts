import type { TreasureItem } from '../../../types/item';
import icon from '../../../assets/item/heavenfall/attunementMatrix.png';

export const attunementMatrix: TreasureItem = {
  kind: 'treasure', name: 'Attunement Matrix',
  description: 'Thin jade plates slide within a bronze frame. Their channels overlap when the frame closes, forming a single pattern through all its layers.',
  icon, realm: 'lifeFlourishing', rarity: 'transcendent', stacks: 1,
  // Required for the attunement research quest and has no replacement source.
  valueTier: 0,
};
