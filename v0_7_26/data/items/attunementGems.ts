import craftingIcon from '../../assets/item/heavenfall/craftingAttunementGem.png';
import icon from '../../assets/item/heavenfall/attunementGem.png';
import type { AttunementGemItem } from '../../types/item';

export const attunementGem: AttunementGemItem = {
  kind: 'attunement_gem',
  name: 'Attunement Gem',
  description:
    'Fine channels run beneath the polished surface of this gem. Qi passing through them repeats the same sequence of movements.',
  icon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'any',
  attunementGem: true,
};

export const craftingAttunementGem: AttunementGemItem = {
  ...attunementGem,
  name: 'Crafting Attunement Gem',
  icon: craftingIcon,
};
