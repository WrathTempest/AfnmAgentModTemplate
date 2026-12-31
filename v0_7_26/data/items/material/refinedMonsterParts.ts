import { CraftingItem } from '../../../types';

import boneAshIcon from '../../../assets/item/material/vividBoneAsh.png';
import clawAshIcon from '../../../assets/item/material/vividClawAsh.png';
import scaleAshIcon from '../../../assets/item/material/vividScaleAsh.png';
import boneShardIcon from '../../../assets/item/material/vividBoneShard.png';
import clawShardIcon from '../../../assets/item/material/vividClawShard.png';
import scaleShardIcon from '../../../assets/item/material/vividScaleShard.png';
import boneEssenceIcon from '../../../assets/item/material/vividBoneEssence.png';
import clawEssenceIcon from '../../../assets/item/material/vividClawEssence.png';
import scaleEssenceIcon from '../../../assets/item/material/vividScaleEssence.png';
import furEssenceIcon from '../../../assets/item/material/vividFurEssence.png';
import hideEssenceIcon from '../../../assets/item/material/vividHideEssence.png';

// --- ASH FORMS (ground via Millstone Herb) ---
// Used in: pills, alchemy

export const vividBoneAsh: CraftingItem = {
  kind: 'material',
  name: 'Vivid Bone Ash',
  description:
    'Bone ground fine from a Life Flourishing spirit beast. Dense with power and with a faint mineral smell, it is said that the ash of a single bone can be used to empower an entire batch of pills.',
  icon: boneAshIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividClawAsh: CraftingItem = {
  kind: 'material',
  name: 'Vivid Claw Ash',
  description:
    'Claw ground fine from a Life Flourishing spirit beast. Razor sharp even in ash form, careless handling can leave the crafter little more than a bloodied mess.',
  icon: clawAshIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividScaleAsh: CraftingItem = {
  kind: 'material',
  name: 'Vivid Scale Ash',
  description:
    'Scale ground fine from a Life Flourishing spirit beast, with an iridescent shimmer visible in the grain. Even a thin layer of the ash can add a significant amount of toughness to pills or concoctions, making it highly prized by alchemists.',
  icon: scaleAshIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

// --- SHARD FORMS (compressed via Lattice Root) ---
// Used in: talismans, formation parts, structural armor

export const vividBoneShard: CraftingItem = {
  kind: 'material',
  name: 'Vivid Bone Shard',
  description:
    "Bone compressed into a white-grey crystal fragment by the Lattice Root process. It is cold in the hand and stays cold, regardless of how long it is held. The bone's original marbling has condensed into fine interior lines that run the length of the fragment.",
  icon: boneShardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividClawShard: CraftingItem = {
  kind: 'material',
  name: 'Vivid Claw Shard',
  description:
    'Claw compressed into an amber-yellow crystal by the Lattice Root process. The original cutting plane of the claw survives as a natural edge along one face, leaving it sharper than any blade.',
  icon: clawShardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividScaleShard: CraftingItem = {
  kind: 'material',
  name: 'Vivid Scale Shard',
  description:
    'Scale compressed into a flat-faceted crystal by the Lattice Root process. Iridescent colors shift across its surface as it catches the light, creating a mesmerizing effect.',
  icon: scaleShardIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

// --- ESSENCE FORMS (rendered via Marrow Vine) ---
// Used in: concoctions, equipment treatment, reagents

export const vividBoneEssence: CraftingItem = {
  kind: 'material',
  name: 'Vivid Bone Essence',
  description:
    'A pale, thin oil rendered from Life Flourishing bone. Shining with a vivid qi, it instantly imparts a powerful force of life into anything it is crafted into.',
  icon: boneEssenceIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividClawEssence: CraftingItem = {
  kind: 'material',
  name: 'Vivid Claw Essence',
  description:
    'A yellow-tinted oil rendered from Life Flourishing claw, with a sharp smell that fades quickly once the bottle is opened. Of all the forms claw can be refined into, this is the only one that fully neutralises the cutting property, leaving only a raw essence of violence behind.',
  icon: clawEssenceIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividScaleEssence: CraftingItem = {
  kind: 'material',
  name: 'Vivid Scale Essence',
  description:
    'A slightly viscous oil rendered from Life Flourishing scale. A single drop can be used to treat the surface of a piece of equipment, imbuing it with a faint iridescent shimmer that mesmerises the eyes.',
  icon: scaleEssenceIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividFurEssence: CraftingItem = {
  kind: 'material',
  name: 'Vivid Fur Essence',
  description:
    'A warm amber oil rendered from Vivid Fur, slightly hazy in the bottle. The oil is perpetually warm to the touch no matter the surrounding temperature, allowing for the blending of strange and esoteric crafts.',
  icon: furEssenceIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const vividHideEssence: CraftingItem = {
  kind: 'material',
  name: 'Vivid Hide Essence',
  description:
    'A dark, dense oil rendered from Vivid Hide with a strong earthy smell that settles after a few minutes in open air. When used to treat the surface of a piece of equipment, it creates a tough, almost impervious layer that can be polished to a high sheen.',
  icon: hideEssenceIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const refinedMonsterParts = [
  vividBoneAsh,
  vividClawAsh,
  vividScaleAsh,
  vividBoneShard,
  vividClawShard,
  vividScaleShard,
  vividBoneEssence,
  vividClawEssence,
  vividScaleEssence,
  vividFurEssence,
  vividHideEssence,
];
