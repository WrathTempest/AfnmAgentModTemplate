import { CraftingItem } from '../../../../types';
import ivorySnowCapIconAsset from '../../../../assets/item/material/IvorySnowCap.png';

export const ivorySnowCap: CraftingItem = {
  kind: 'material',
  name: 'Ivory Snow Cap',
  description:
    "Claimed by historians to be one of Dong Tiang's greatest windfall. Without the windspread beneficial effects the Ivory Snow Cap provides, some bold historians claim alchemy would never have been given a second thought. The incredible amplification it provides for nearly any recipe made the hard fought gains of times olden look like nothing in comparison.",
  icon: ivorySnowCapIconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'worldShaping',
};
