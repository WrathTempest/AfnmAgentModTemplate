import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/twistedGorashi.png';
import offensiveImage from '../../../assets/monster/twistedGorashi-offensive.png';
import hitImage from '../../../assets/monster/twistedGorashi-hit.png';

import rendIcon from '../../../assets/monster/techniques/attack2.png';
import frenzyIcon from '../../../assets/monster/techniques/buff3.png';
import buildFrenzyIcon from '../../../assets/monster/techniques/buff4.png';
import voidIcon from '../../../assets/monster/techniques/attack7.png';
import surgeIcon from '../../../assets/monster/techniques/buff8.png';
import tearIcon from '../../../assets/monster/techniques/attackBig.png';
import regenIcon from '../../../assets/monster/techniques/buff6.png';
import collapseIcon from '../../../assets/monster/techniques/attackBig2.png';

import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { marbledBone } from '../../items/material/bone';
import { marbledFur } from '../../items/material/fur';
import { marbledClaw } from '../../items/material/claw';
import { marbledHide } from '../../items/material/hide';

const firmamentFrenzy: Buff = {
  name: 'Firmament Frenzy',
  icon: frenzyIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.15,
      stat: 'power',
      scaling: 'stacks',
    },
    vulnerability: {
      value: 15,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 5,
        mode: 'more',
      },
      amount: {
        value: 0.05,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
};

const rend: Technique = {
  name: 'Rend',
  icon: rendIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

const buildFrenzy: Technique = {
  name: 'Firmament Frenzy',
  icon: buildFrenzyIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: firmamentFrenzy,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const voidRend: Technique = {
  name: 'Void Rend',
  icon: voidIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.15,
        stat: 'power',
        scaling: firmamentFrenzy.name,
      },
    },
  ],
};

const corruptedSurge: Technique = {
  name: 'Corrupted Surge',
  icon: surgeIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: firmamentFrenzy,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
  ],
};

const realityTear: Technique = {
  name: 'Reality Tear',
  icon: tearIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: firmamentFrenzy.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: firmamentFrenzy,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const twistedRegeneration: Technique = {
  name: 'Twisted Regeneration',
  icon: regenIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: firmamentFrenzy.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: firmamentFrenzy,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const existenceCollapse: Technique = {
  name: 'Existence Collapse',
  icon: collapseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: firmamentFrenzy,
        count: 8,
        mode: 'more',
      },
      amount: {
        value: 4,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: firmamentFrenzy,
        count: 8,
        mode: 'less',
      },
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'consumeSelf',
      buff: firmamentFrenzy,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

export const twistedGorashi: EnemyEntity = {
  name: 'Twisted Gorashi',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  battleLength: 'long',
  difficulty: 'hard',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'twisted_rampage',
      techniques: [
        rend,
        buildFrenzy,
        voidRend,
        corruptedSurge,
        realityTear,
        twistedRegeneration,
        existenceCollapse,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'twisted_rampage' }],
  rotationOverrides: [],
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 1,
    },
    {
      item: marbledBone,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledBone,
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
