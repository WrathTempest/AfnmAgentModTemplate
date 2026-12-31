import { CraftingItem } from '../../../types/item';

import ancientArtefactShardIcon from '../../../assets/item/material/ancientArtefactShard.png';
import ancientArmourShardIcon from '../../../assets/item/material/ancientArmourShard.png';

export const ancientArtefactShardII: CraftingItem = {
  kind: 'material',
  name: 'Ancient Artefact Shard (II)',
  description:
    'A shard of the artefact of some ancient cultivator. Useless in its current form, but still holds enough of its original power that it could be crafted anew.',
  icon: ancientArtefactShardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const ancientArmourShardII: CraftingItem = {
  kind: 'material',
  name: 'Ancient Armour Shard (II)',
  description:
    'A shard of the armour of some ancient cultivator. Useless in its current form, but still holds enough of its original power that it could be crafted anew.',
  icon: ancientArmourShardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const ancientArtefactShardIII: CraftingItem = {
  kind: 'material',
  name: 'Ancient Artefact Shard (III)',
  description:
    'A shard of the artefact of some ancient cultivator. Useless in its current form, but still holds enough of its original power that it could be crafted anew.',
  icon: ancientArtefactShardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const ancientArmourShardIII: CraftingItem = {
  kind: 'material',
  name: 'Ancient Armour Shard (III)',
  description:
    'A shard of the armour of some ancient cultivator. Useless in its current form, but still holds enough of its original power that it could be crafted anew.',
  icon: ancientArmourShardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const ancientShards = [
  ancientArtefactShardII,
  ancientArmourShardII,
  ancientArtefactShardIII,
  ancientArmourShardIII,
];
