import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/twistedRatascar.png';
import offensiveImage from '../../../assets/monster/twistedRatascar-offensive.png';
import hitImage from '../../../assets/monster/twistedRatascar-hit.png';

import scratchIcon from '../../../assets/monster/techniques/attack1.png';
import corruptIcon from '../../../assets/monster/techniques/buff4.png';
import corruptedScratchIcon from '../../../assets/monster/techniques/attack2.png';
import splitIcon from '../../../assets/monster/techniques/buff9.png';
import firmamentSplitIcon from '../../../assets/monster/techniques/buff1.png';
import swarmIcon from '../../../assets/monster/techniques/buff3.png';
import mergeIcon from '../../../assets/monster/techniques/buff10.png';
import chitterIcon from '../../../assets/monster/techniques/buff5.png';
import chitteringMadnessIcon from '../../../assets/monster/techniques/buff2.png';
import strikeIcon from '../../../assets/monster/techniques/attackBig3.png';

import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { marbledClaw } from '../../items/material/claw';
import { marbledFur } from '../../items/material/fur';
import { marbledHide } from '../../items/material/hide';
import { pillarFragment } from '../../items/treasure/pillarFragment';

const firmamentReplicas: Buff = {
  name: 'Firmament Replicas',
  icon: splitIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
      max: {
        value: 1,
        stat: 'power',
      },
    },
  },
  stacks: 1,
};

const corruptionBlight: Buff = {
  name: 'Corruption Blight',
  icon: corruptIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.03,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const swarmMadness: Buff = {
  name: 'Swarm Madness',
  icon: chitterIcon,
  canStack: true,
  stats: {
    critchance: {
      value: -2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const scratch: Technique = {
  name: 'Scratch',
  icon: scratchIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
  ],
};

const corruptedScratch: Technique = {
  name: 'Corrupted Scratch',
  icon: corruptedScratchIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: corruptionBlight,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const firmamentSplit: Technique = {
  name: 'Firmament Split',
  icon: firmamentSplitIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: firmamentReplicas,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const swarmFrenzy: Technique = {
  name: 'Swarm Frenzy',
  icon: swarmIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: firmamentReplicas,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
      },
    },
  ],
};

const mergeReplicas: Technique = {
  name: 'Merge Replicas',
  icon: mergeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: firmamentReplicas.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: firmamentReplicas,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const chitteringMadness: Technique = {
  name: 'Chittering Madness',
  icon: chitteringMadnessIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: swarmMadness,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const collectiveStrike: Technique = {
  name: 'Collective Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'power',
        scaling: firmamentReplicas.name,
      },
    },
  ],
};

export const twistedRatascar: EnemyEntity = {
  name: 'Twisted Ratascar',
  image: image,
  imageScale: 1.2,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  battleLength: 'long',
  difficulty: 'mediumhard',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'corrupted_swarm',
      techniques: [
        scratch,
        firmamentSplit,
        corruptedScratch,
        swarmFrenzy,
        chitteringMadness,
        mergeReplicas,
        collectiveStrike,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'corrupted_swarm' }],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 1,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledFur,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.2,
    },
  ],
};
