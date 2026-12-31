import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/MemoryGland.png';

export const memoryGland: CraftingItem = {
  kind: 'material',
  name: 'Memory Gland',
  description:
    'Life Flourishing requires forcing a new reality into existence using ones soul as a catalyst. However, a cultivator cannot do this themselves, as they have no way to enter their own soul. So, it is through the formation of life, true beings within this new reality that the cultivator can achieve their goals and shape the mundane from the chaos of qi that is the firmament. This, however, triggers the eldritch force of the cosmos to fight back, and the titanic struggle that ensues is just as likely to claim the life of the would-be-ascender as it is to succeed.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};
