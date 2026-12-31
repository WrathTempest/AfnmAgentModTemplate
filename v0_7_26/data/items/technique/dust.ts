import { TechniqueEnhancementDust } from '../../../types/item';

import icon from '../../../assets/item/technique/dust.png';

export const enhancementDust: TechniqueEnhancementDust = {
  subKind: 'enhance',
  element: 'none',
  kind: 'technique',
  name: 'Enhancement Dust',
  description:
    'The qi-infused remnants of a powdered technique crystal. Can be absorbed by a cultivator to enhance a technique and increase its effectiveness.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'any',
  valueTier: 0.35,
};
