import { CraftingItem } from '../../../types/item';

import glisteningClawIcon from '../../../assets/item/material/glisteningClaw.png';
import hardClawIcon from '../../../assets/item/material/hardClaw.png';
import marbledClawIcon from '../../../assets/item/material/marbledClaw.png';
import smallClawIcon from '../../../assets/item/material/smallClaw.png';
import vividClawIcon from '../../../assets/item/material/vividClaw.png';

export const smallClaw: CraftingItem = {
  kind: 'material',
  name: 'Small Claw',
  description:
    'A small claw from a spirit beast. Still sharp, so care must be taken when handling it.',
  icon: smallClawIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
};

export const hardClaw: CraftingItem = {
  kind: 'material',
  name: 'Hard Claw',
  description:
    'A hard claw from a spirit beast. Still sharp, so care must be taken when handling it.',
  icon: hardClawIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'qiCondensation',
};

export const marbledClaw: CraftingItem = {
  kind: 'material',
  name: 'Marbled Claw',
  description:
    'A claw from a spirit beast, partially qi-transformed. Even the smallest scratch carries the risk of qi-poisoning, so handle with care.',
  icon: marbledClawIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const glisteningClaw: CraftingItem = {
  kind: 'material',
  name: 'Glistening Claw',
  description:
    'A claw from a spirit beast, glistening with condensed qi. Even the smallest scratch carries the risk of qi-poisoning, so handle with care.',
  icon: glisteningClawIcon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'worldShaping',
};

export const vividClaw: CraftingItem = {
  kind: 'material',
  name: 'Vivid Claw',
  description:
    'A claw from a Life Flourishing spirit beast. The tip is sharper than any blade at this tier should be, and the surface carries a faint charge that raises the hairs on a nearby hand. Even the smallest scratch carries a significant risk of qi-poisoning.',
  icon: vividClawIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const claws = [smallClaw, hardClaw, marbledClaw, vividClaw, glisteningClaw];
