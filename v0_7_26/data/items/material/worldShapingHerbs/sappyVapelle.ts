import { CraftingItem } from '../../../../types';
import sappyVapelleIconAsset from '../../../../assets/item/material/SappyVapelle.png';

export const sappyVapelle: CraftingItem = {
  kind: 'material',
  name: 'Sappy Vapelle',
  description:
    "A messy herb that oozes a fragrant sap throughout nearly all of it's lifecycle. The sap contains next to no qi but is extremely sweet. As such, it isn't uncommon to find it cultivated by mortals due to it's simple needs. Many a cultivator have stumbled on villages that have burned the valuable herb after consumption in their ignorance.",
  icon: sappyVapelleIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'worldShaping',
};
