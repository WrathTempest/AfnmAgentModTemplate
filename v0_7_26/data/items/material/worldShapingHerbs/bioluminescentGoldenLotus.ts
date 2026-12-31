import { TreasureItem } from '../../../../types';
import bioluminescentGoldenLotusIconAsset from '../../../../assets/item/treasure/BioluminescentGoldenLotus.png';

export const bioluminescentGoldenLotus: TreasureItem = {
  kind: 'treasure',
  name: 'Bioluminescent Golden Lotus',
  description:
    "The glaring light cast by this lotus in full bloom is enough to cover a sprawling sect hall in light. Strangely, objects blocking it's light cast no shadows, as if the lotus permits no darkness in it's vicinity.",
  icon: bioluminescentGoldenLotusIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
