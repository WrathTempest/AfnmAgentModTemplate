import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/malingzhu.png';
import offensiveImage from '../../../assets/monster/malingzhu-offensive.png';
import hitImage from '../../../assets/monster/malingzhu-hit.png';
import trampleImg from '../../../assets/monster/techniques/attackBig3.png';
import goreImg from '../../../assets/monster/techniques/attack2.png';
import prepareImg from '../../../assets/monster/techniques/block1.png';
import snortImg from '../../../assets/monster/techniques/buff2.png';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { malingzhuHoof } from '../../items/treasure/malingzhuHoof';
import { thickHide } from '../../items/material/hide';
import { hardClaw } from '../../items/material/claw';

const vulnerable: Buff = {
  name: 'Vulnerable',
  icon: prepareImg,
  canStack: false,
  stats: {
    vulnerability: {
      value: 50,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const gatherStrength: Technique = {
  name: 'Gather Strength',
  icon: snortImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const prepare: Technique = {
  name: 'Prepare to Charge',
  icon: prepareImg,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: vulnerable,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const trample: Technique = {
  name: 'Trample',
  icon: trampleImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

const gore: Technique = {
  name: 'Gore',
  icon: goreImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

export const maLingzhu: EnemyEntity = {
  name: 'Ma Lingzhu',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'prepare',
      techniques: [gatherStrength, gatherStrength, gatherStrength, gatherStrength, prepare],
    },
    {
      name: 'charge',
      techniques: [trample, trample, trample, trample, trample],
    },
    {
      name: 'gore',
      techniques: [gore, gore, gore, gore, gore],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'gore',
    },
    {
      kind: 'single',
      stance: 'prepare',
    },
    {
      kind: 'single',
      stance: 'charge',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: malingzhuHoof,
      chance: 1,
      amount: 1,
    },
    {
      item: thickHide,
      chance: 0.3,
      amount: 1,
    },
    {
      item: hardClaw,
      chance: 0.3,
      amount: 1,
    },
  ],
};
