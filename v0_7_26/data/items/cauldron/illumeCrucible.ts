import { CauldronItem } from '../../../types';
import { getCraftingEquipmentStats } from '../../../util/bonusPoolPerRealm';
import iconAsset from '../../../assets/item/cauldron/IllumeCrucible.png';

export const illumeCrucible: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 0.85,
      control: 0.51,
      intensity: 0.09,
    },
    'cauldron',
  ),
  name: 'Illume Crucible',
  description:
    'Used by transcendent alchemists during formal gatherings to refine rare ingredients into elixirs, incense, and pills. The process was lauded as the art of illumination, where one brought forth the “pure expression” of a material\'s nature rather than transforming it. By focusing all of their efforts on "merging" with the cauldron and flame, one was said to be able to transcend the common refinement methods. While quite the grandiose statement, this cauldron does indeed provide substantial assistance in guiding and controlling ingredients once placed within.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const illumeCruciblePlus: CauldronItem = {
  kind: 'cauldron',
  stats: getCraftingEquipmentStats(
    'pillarCreation',
    'Late',
    {
      pool: 1.1,
      control: 0.72,
      intensity: 0.12,
    },
    'cauldron',
  ),
  name: 'Illume Crucible+',
  description:
    'Used by transcendent alchemists during formal gatherings to refine rare ingredients into elixirs, incense, and pills. The process was lauded as the art of illumination, where one brought forth the “pure expression” of a material\'s nature rather than transforming it. By focusing all of their efforts on "merging" with the cauldron and flame, one was said to be able to transcend the common refinement methods. While quite the grandiose statement, this cauldron does indeed provide substantial assistance in guiding and controlling ingredients once placed within.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const illumeCrucibles = [illumeCrucible, illumeCruciblePlus];
