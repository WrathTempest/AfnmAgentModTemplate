import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/fluxForgedEssence.png';

export const fluxForgedEssence: CraftingItem = {
  kind: 'material',
  name: 'Flux-Forged Essence',
  description:
    'A liquid metal that constantly shifts and changes, staying in everlasting flux. Harvested from the Arsenal Dynamo, this substance can take on the properties of any weapon it touches. Its malleability makes it invaluable in crafting adaptive armaments, but handling it requires exceptional skill and focus lest consume and overtake the crafter.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 5,
};
