import retractIcon from '../../../assets/monster/techniques/block2.png';
import goreIcon from '../../../assets/monster/techniques/attack1.png';
import { Technique } from '../../../types/technique';
import { EnemyEntity } from '../../../types/entity';
import { tr } from '../../../util/translation';

import image from '../../../assets/monster/keshu.png';
import defensiveImage from '../../../assets/monster/keshu-defensive.png';
import aggressiveImage from '../../../assets/monster/keshu-aggressive.png';
import hitImage from '../../../assets/monster/keshu-hit.png';
import { hardClaw } from '../../items/material/claw';
import { keshuTuft } from '../../items/treasure/keshuTuft';
import { thickFur } from '../../items/material/fur';

const retractIntoShell: Technique = {
  name: 'Withdraw',
  displayName: tr('Withdraw', {}, 'technique'),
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

const scratch: Technique = {
  name: 'Scratch',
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

export const keshu: EnemyEntity = {
  name: 'Keshu',
  image: image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.7,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'mediumEasy',
  battleLength: 'medium',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'attack',
      techniques: [scratch, scratch, scratch, scratch, scratch],
    },
    {
      name: 'block',
      techniques: [scratch, scratch, retractIntoShell, retractIntoShell, retractIntoShell],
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
      item: keshuTuft,
      chance: 1,
      amount: 1,
    },
    {
      item: hardClaw,
      chance: 0.3,
      amount: 1,
    },
    {
      item: thickFur,
      chance: 0.3,
      amount: 1,
    },
  ],
};
