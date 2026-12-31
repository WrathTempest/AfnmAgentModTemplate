import { TreasureItem } from '../../../types';
import icon from '../../../assets/item/treasure/longTrialAsh.png';
import iconPass from '../../../assets/item/treasure/longTrialPill.png';

export const longTrialAsh: TreasureItem = {
  kind: 'treasure',
  name: 'Pile of Ash',
  description:
    'A failed result when refining a pill. Your ingredients overheated and control lacking, resulting in complete combustion and loss.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'any',
};

export const worthyTrialPill: TreasureItem = {
  kind: 'treasure',
  name: 'Trial Pill',
  description:
    "An inert pill, seemingly with no use or benefits. Used throughout Linghe at varying levels of refinement difficulties as a means to assess a disciple's progress on the path of alchemy.",
  icon: iconPass,
  stacks: 1,
  rarity: 'empowered',
  realm: 'any',
};

export const worthyTrialPillPlus: TreasureItem = {
  kind: 'treasure',
  name: 'Perfected Trial Pill',
  description:
    "An inert pill, seemingly with no use or benefits. Used throughout Linghe at varying levels of refinement difficulties as a means to assess a disciple's progress on the path of alchemy.",
  icon: iconPass,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};

export const worthyTrialPills = [worthyTrialPill, worthyTrialPillPlus];

export const longTrialBasicPill: TreasureItem = {
  kind: 'treasure',
  name: "Eccentric Long's Pill",
  description:
    'A mysterious and beautiful pill, refined at the behest of a recluse eccentric who only goes by the name Long. Attempting his trial has you try to condense this pristine pill, or waste the effort, time, and resources necessary to attempt it.',
  icon: iconPass,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'any',
};

export const longTrialPill: TreasureItem = {
  kind: 'treasure',
  name: "Eccentric Long's Perfected Pill",
  description:
    'A mysterious and beautiful pill, refined at the behest of a recluse eccentric who only goes by the name Long. Attempting his trial has you try to condense this pristine pill, or waste the effort, time, and resources necessary to attempt it.',
  icon: iconPass,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'any',
};

export const longTrialItems = [longTrialAsh, longTrialBasicPill, longTrialPill];
