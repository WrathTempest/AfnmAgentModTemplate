import { CraftingItem } from '../../../../types';
import fracturedFengOrchidIconAsset from '../../../../assets/item/material/FracturedFengOrchid.png';

export const fracturedFengOrchid: CraftingItem = {
  kind: 'material',
  name: 'Fractured Feng Orchid',
  description:
    'A delicate and beautiful flower that symbolizes tragedy and betrayal. A man famously spent a decade dismantling his estranged family through increasingly bloody acts of revenge, always leaving a bundle of these flowers in the wake of his destruction.',
  icon: fracturedFengOrchidIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
