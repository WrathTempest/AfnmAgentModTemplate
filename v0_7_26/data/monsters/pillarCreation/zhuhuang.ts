import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/Zhuhuang.png';
import offensiveImage from '../../../assets/monster/Zhuhuang-offensive.png';
import hitImage from '../../../assets/monster/Zhuhuang-hit.png';
import discardedAntlersIcon from '../../../assets/monster/techniques/buff1.png';
import wildKickIcon from '../../../assets/monster/techniques/attack1.png';
import deflectBlowsIcon from '../../../assets/monster/techniques/block1.png';
import shedAntlersIcon from '../../../assets/monster/techniques/buff2.png';
import reabsorbIcon from '../../../assets/monster/techniques/buffBig.png';
import mentalAssaultIcon from '../../../assets/monster/techniques/attackBig.png';

const antlerBuff: Buff = {
  name: 'Discarded Antlers',
  icon: discardedAntlersIcon,
  canStack: true,
  stats: undefined,
  maxStacks: 10,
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
  stacks: 1,
};

const wildKick: Technique = {
  name: 'Wild Kick',
  icon: wildKickIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const deflectBlows: Technique = {
  name: 'Deflect Blows',
  icon: deflectBlowsIcon,
  type: 'none',
  effects: [
    {
      kind: 'temporaryHealth',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

const shedAntlers: Technique = {
  name: 'Shed Antlers',
  icon: shedAntlersIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: antlerBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const reabsorb: Technique = {
  name: 'Reabsorb Discards',
  icon: reabsorbIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeTarget',
      buff: antlerBuff,
      amount: {
        value: 10,
        stat: undefined,
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'condition',
        condition: `${flag('Discarded Antlers')} == 10`,
      },
      amount: {
        value: 3.5,
        stat: 'power',
      },
    },
  ],
};

const mentalAssault: Technique = {
  name: 'Mental Assault',
  icon: mentalAssaultIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4.5,
        stat: 'power',
      },
      damageType: 'disruption',
    },
  ],
};

export const zhuhuang: EnemyEntity = {
  name: 'Zhuhuang',
  image,
  offensiveImage: { image: offensiveImage }, // this guy an ELK
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  stances: [
    {
      name: 'stacks',
      techniques: [
        wildKick,
        deflectBlows,
        shedAntlers,
        mentalAssault,
        shedAntlers,
        deflectBlows,
        wildKick,
      ],
    },
    {
      name: 'heal',
      techniques: [
        deflectBlows,
        deflectBlows,
        wildKick,
        reabsorb,
        mentalAssault,
        deflectBlows,
        wildKick,
      ],
    },
    {
      name: 'barrierHater',
      techniques: [
        mentalAssault,
        deflectBlows,
        mentalAssault,
        deflectBlows,
        mentalAssault,
        deflectBlows,
        mentalAssault,
      ],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'single',
      stance: `stacks`,
    },
    {
      kind: 'single',
      stance: 'heal',
      condition: `${flag('Discarded Antlers')} == 10`,
    },
    {
      kind: 'random',
      stances: ['stacks', 'stacks', 'barrierHater'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'target.barrier > target.maxbarrier',
      stance: 'barrierHater',
    },
  ],
  spawnRoar: 'GrowlBark', //come back and change these per creature
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.4,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.2,
    },
  ],
};
