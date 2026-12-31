import { CraftingItem } from '../../../types/item';

import icon from '../../../assets/item/material/mountainCoreStone.png';

export const mountainCoreStone: CraftingItem = {
  kind: 'material',
  name: 'Mountain Core Stone',
  description:
    'The heart of a hunk of living rock. Where such beasts as the Tianshan Junwang come from is a mystery. Like all spirit beasts, they simply appear one day, fully formed and eager to attack any cultivator on sight. All attempts to uncover their origins, their young, or any other information have failed. All that is known is that in places of qi, inevitably the beasts will appear.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};
