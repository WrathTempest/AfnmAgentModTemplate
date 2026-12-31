import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/shanwonui.png';
import offensiveImage from '../../../assets/monster/shanwonui-offensive.png';
import hitImage from '../../../assets/monster/shanwonui-hit.png';
import { Technique } from '../../../types/technique';

import backkickIcon from '../../../assets/monster/techniques/attack2.png';
import retractIcon from '../../../assets/monster/techniques/block2.png';
import goreIcon from '../../../assets/monster/techniques/attack1.png';
import { shanwonuiShell } from '../../items/treasure/shanwonuiShell';
import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';

const backkick: Technique = {
  name: 'Back Kick',
  icon: backkickIcon,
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

const retractIntoShell: Technique = {
  name: 'Retract Into Shell',
  icon: retractIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.075,
        stat: 'maxhp',
      },
    },
  ],
};

const gore: Technique = {
  name: 'Gore',
  icon: goreIcon,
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

export const shanwonui: EnemyEntity = {
  name: 'Shanwonui',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlBark',
  stances: [
    {
      name: 'attack',
      techniques: [gore, gore, gore, gore],
    },
    {
      name: 'block',
      techniques: [backkick, retractIntoShell, retractIntoShell, retractIntoShell],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'block',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: shanwonuiShell,
      chance: 1,
      amount: 1,
    },
    {
      item: smallBone,
      chance: 0.4,
      amount: 3,
    },
    {
      item: thinFur,
      chance: 0.4,
      amount: 3,
    },
    {
      item: smallClaw,
      chance: 0.4,
      amount: 3,
    },
  ],
};
