import type { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import image from '../../../assets/monster/heavenfall/pavilion-sentinel.png';
import peckIcon from '../../../assets/monster/techniques/attack1.png';
import windIcon from '../../../assets/monster/techniques/buff3.png';
import diveIcon from '../../../assets/monster/techniques/attackBig2.png';
import foldIcon from '../../../assets/monster/techniques/block2.png';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import pavilionSentinelHitImageAsset from '../../../assets/monster/heavenfall/pavilion-sentinel-hit.png';
import pavilionSentinelOffensiveImageAsset from '../../../assets/monster/heavenfall/pavilion-sentinel-offensive.png';

const grounded: Buff = {
  name: 'Grounded Crane',
  icon: foldIcon,
  canStack: false,
  stacks: 1,
  stats: {
    vulnerability: { value: 35, stat: undefined },
    weakness: { value: 30, stat: undefined },
  },
};

const jadeWing: Buff = {
  name: 'Jade Wing',
  icon: windIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  guardianIntercept: {
    percent: { value: 50, stat: undefined },
    maxHp: { value: 0.2, stat: 'maxhp' },
    onDestroyed: [{ kind: 'buffSelf', buff: grounded, amount: { value: 1, stat: undefined } }],
  },
};

const needleBeak: Technique = {
  name: 'Needle Beak',
  icon: peckIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.4, stat: 'power' } }],
};

const takeFlight: Technique = {
  name: 'Take Flight',
  icon: windIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: grounded,
      amount: { value: 1, stat: undefined, scaling: grounded.name },
    },
    { kind: 'buffSelf', buff: jadeWing, amount: { value: 1, stat: undefined } },
  ],
};

const fallingNeedle: Technique = {
  name: 'Falling Needle',
  icon: diveIcon,
  type: 'none',
  tooltip: 'Deal {damage.amount} damage if <name>Jade Wing</name> is intact.',
  effects: [
    {
      kind: 'damage',
      condition: { kind: 'condition', condition: `${flag(jadeWing.name)} > 0` },
      amount: { value: 8, stat: 'power' },
    },
  ],
};

const foldWings: Technique = {
  name: 'Land and Fold Wings',
  icon: foldIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: jadeWing,
      amount: { value: 1, stat: undefined, scaling: jadeWing.name },
    },
    { kind: 'buffSelf', buff: grounded, amount: { value: 1, stat: undefined } },
  ],
};

// Break the wing's health pool before slot seven of the second round to cancel
// the dive and ground the crane early. It stays exposed until its next takeoff.
// Visuals: Pavilion Sentinel, slender mechanical crane, jade feathers and gold joints, needle beak, long taloned legs, jade crane, ancient automaton, crane guardian
export const pavilionSentinel: EnemyEntity = {
  name: 'Pavilion Sentinel',
  image,
  offensiveImage: {
    image: pavilionSentinelOffensiveImageAsset,
    scale: 1,
    imageOffset: { x: 0, y: 0 },
  },
  hitImage: { image: pavilionSentinelHitImageAsset, scale: 1, imageOffset: { x: -35, y: 31 } },
  imageScale: 1.2,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Rising Wind',
      techniques: [
        takeFlight,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
      ],
    },
    {
      name: 'Diving Crane',
      techniques: [
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
        fallingNeedle,
      ],
    },
    {
      name: 'Grounded Recovery',
      techniques: [
        foldWings,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
        needleBeak,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Rising Wind' },
    { kind: 'single', stance: 'Diving Crane' },
    { kind: 'single', stance: 'Grounded Recovery' },
  ],
  rotationOverrides: [],
  drops: [
    { item: pillarFragment, amount: 1, chance: 0.7 },
    { item: marbledBone, amount: 1, chance: 0.5 },
    { item: marbledClaw, amount: 1, chance: 0.5 },
  ],
  imageOffset: { x: -40, y: 26 },
};
