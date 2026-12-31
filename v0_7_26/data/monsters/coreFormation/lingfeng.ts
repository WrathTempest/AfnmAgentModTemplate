import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import venomIcon from '../../../assets/monster/techniques/buff9.png';
import windAuraIcon from '../../../assets/monster/techniques/buff2.png';
import venomStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import slicingWindsIcon from '../../../assets/monster/techniques/attack2.png';
import quickLungeIcon from '../../../assets/monster/techniques/attack3.png';
import shroudIcon from '../../../assets/monster/techniques/buff3.png';
import { hardScale } from '../../items/material/scale';
import { hardClaw } from '../../items/material/claw';

import image from '../../../assets/monster/lingfeng.png';
import offensiveImage from '../../../assets/monster/lingfeng-offensive.png';
import hitImage from '../../../assets/monster/lingfeng-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { spiritCoreMap } from '../../items/material/spiritCore';

const windAuraBuff: Buff = {
  name: 'Wind Aura',
  icon: windAuraIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const venomDebuff: Buff = {
  name: 'Venom Strike',
  icon: venomIcon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const slicingWinds: Technique = {
  name: 'Slicing Winds',
  icon: slicingWindsIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: windAuraBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const venomStrike: Technique = {
  name: 'Venom Strike',
  icon: venomStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: venomDebuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const desertShroud: Technique = {
  name: 'Desert Shroud',
  icon: shroudIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const quickLunge: Technique = {
  name: 'Quick Lunge',
  icon: quickLungeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.0,
        stat: 'power',
      },
    },
  ],
};

export const lingfeng: EnemyEntity = {
  name: 'Lingfeng',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  spawnRoar: 'GrowlHigh',
  stances: [
    {
      name: 'windDancer',
      techniques: [slicingWinds, quickLunge, slicingWinds, quickLunge, slicingWinds, quickLunge],
    },
    {
      name: 'venomMaster',
      techniques: [venomStrike, quickLunge, venomStrike, quickLunge, venomStrike, quickLunge],
    },
    {
      name: 'desertGuardian',
      techniques: [desertShroud, slicingWinds, desertShroud, quickLunge, desertShroud, quickLunge],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'windDancer',
    },
    {
      kind: 'single',
      stance: 'venomMaster',
    },
    {
      kind: 'single',
      stance: 'desertGuardian',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
    {
      item: hardScale,
      chance: 0.6,
      amount: 2,
    },
    {
      item: hardClaw,
      chance: 0.5,
      amount: 3,
    },
  ],
};
