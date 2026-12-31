import { BreakthroughItem } from '../../../types/item';

import fleshAnnihalationPillIcon from '../../../assets/item/breakthrough/fleshAnnihalationPill.png';
import fleshIncinerationPillIcon from '../../../assets/item/breakthrough/fleshIncinerationPill.png';
import fleshMoldingPillIconAsset from '../../../assets/item/breakthrough/FleshMoldingPill.png';

export const fleshMoldingPill: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Flesh Molding Pill',
  description:
    'This volatile pill pulses with barely contained heat. It softens and painfully breaks down the chosen part of your body during your first forging. An infusion reagent guides the rebuilding of that part.',
  icon: fleshMoldingPillIconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
};

export const fleshIncinerationPill: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Flesh Incineration Pill',
  description:
    'Heat pulses through the shell of this pill. Used with an infusion reagent for your second forging, it burns away another chosen part of your body so that it can be rebuilt. Noble houses and sects control most of the supply.',
  icon: fleshIncinerationPillIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const fleshAnnihalationPill: BreakthroughItem = {
  kind: 'breakthrough',
  name: 'Flesh Annihilation Pill',
  description:
    'Brilliant energy shimmers beneath the carefully sealed shell of this pill. Used with an infusion reagent for your third and final forging, it reduces the chosen body part to dust before rebuilding it. Completing this forging prepares you for the Sparkling Body breakthrough.',
  icon: fleshAnnihalationPillIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
};

export const bodyForgingPill = [fleshMoldingPill, fleshIncinerationPill, fleshAnnihalationPill];
