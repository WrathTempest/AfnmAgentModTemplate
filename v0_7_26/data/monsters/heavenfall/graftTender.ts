import type { Buff, EnemyEntity, Technique } from '../../../types';
import image from '../../../assets/monster/heavenfall/graft-tender.png';
import cutIcon from '../../../assets/monster/techniques/attack2.png';
import thornIcon from '../../../assets/monster/techniques/buff3.png';
import healIcon from '../../../assets/monster/techniques/buffBig.png';
import stripIcon from '../../../assets/monster/techniques/buff5.png';
import { lifeFragment } from '../../items/treasure/lifeFragment';
import { vividBone } from '../../items/material/bone';
import { vividHide } from '../../items/material/hide';
import graftTenderHitImageAsset from '../../../assets/monster/heavenfall/graft-tender-hit.png';
import graftTenderOffensiveImageAsset from '../../../assets/monster/heavenfall/graft-tender-offensive.png';

const thornGrafts: Buff = {
  name: 'Thorn Grafts',
  icon: thornIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltipFragments: {
    fragments: [
      {
        condition: '1',
        tooltip:
          '<br />Each time you take damage, deal {triggered.damage.amount} damage to the attacker.',
      },
    ],
  },
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [{ kind: 'damage', amount: { value: 0.65, stat: 'power' } }],
    },
  ],
  onRoundEffects: [{ kind: 'negate' }],
};
const openGrafts: Buff = {
  name: 'Open Grafts',
  icon: stripIcon,
  canStack: false,
  stacks: 1,
  stats: {
    vulnerability: { value: 50, stat: undefined },
    weakness: { value: 20, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
};
const uncontrolledGrowth: Buff = {
  name: 'Uncontrolled Growth',
  icon: healIcon,
  canStack: true,
  stacks: 1,
  maxStacks: 6,
  stats: { power: { value: 0.03, stat: 'power', scaling: 'stacks' } },
  onRoundEffects: [
    { kind: 'heal', amount: { value: 0.01, stat: 'maxhp', scaling: 'stacks' } },
    { kind: 'add', amount: { value: 1, stat: undefined } },
  ],
};
const pruningShears: Technique = {
  name: 'Pruning Shears',
  icon: cutIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.6, stat: 'power' } }],
};
const graftThorns: Technique = {
  name: 'Graft Thorns',
  icon: thornIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: thornGrafts, amount: { value: 1, stat: undefined } }],
};
const stripGrafts: Technique = {
  name: 'Strip the Grafts',
  icon: stripIcon,
  type: 'none',
  effects: [
    {
      kind: 'consumeSelf',
      buff: thornGrafts,
      amount: { value: 1, stat: undefined, scaling: thornGrafts.name },
    },
    { kind: 'buffSelf', buff: openGrafts, amount: { value: 1, stat: undefined } },
  ],
};
const regrow: Technique = {
  name: 'Regrow the Grafts',
  icon: healIcon,
  type: 'none',
  effects: [{ kind: 'heal', amount: { value: 0.06, stat: 'maxhp' } }],
};

const graftTenderOvergrown: EnemyEntity = {
  name: 'Graft Tender, Overgrown Heart',
  image,
  imageScale: 1.15,
  offensiveImage: { image: graftTenderOffensiveImageAsset },
  hitImage: { image: graftTenderHitImageAsset },
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'verylong+',
  spawnCondition: { hpMult: 1, buffs: [uncontrolledGrowth] },
  stances: [
    {
      name: 'Pruning',
      techniques: [
        graftThorns,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
      ],
    },
    {
      name: 'Open Grafts',
      techniques: [
        stripGrafts,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
      ],
    },
    {
      name: 'Regrowth',
      techniques: [
        regrow,
        pruningShears,
        pruningShears,
        graftThorns,
        pruningShears,
        pruningShears,
        pruningShears,
        regrow,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Pruning' },
    { kind: 'single', stance: 'Open Grafts' },
    { kind: 'single', stance: 'Regrowth' },
  ],
  rotationOverrides: [],
  drops: [],
};

// Attack into the exposed grafts, rather than feeding the thorn-covered rounds.
// The second health bar regrows faster each round, making those burst windows
// increasingly important. Its final regrowth also raises a fresh thorn canopy.
// Visuals: Graft Tender, slender bronze construct, wide conical hat, oversized pruning shears, jade chest reservoir, bronze gardener, pruning puppet, ancient automaton
export const graftTender: EnemyEntity = {
  name: 'Graft Tender',
  image,
  offensiveImage: {
    image: graftTenderOffensiveImageAsset,
    scale: 1.2261,
    imageOffset: { x: 64, y: 45 },
  },
  hitImage: { image: graftTenderHitImageAsset, scale: 1, imageOffset: { x: 0, y: 0 } },

  imageScale: 1.15,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'verylong+',
  phases: [graftTenderOvergrown],
  stances: [
    {
      name: 'Pruning',
      techniques: [
        graftThorns,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
      ],
    },
    {
      name: 'Open Grafts',
      techniques: [
        stripGrafts,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
      ],
    },
    {
      name: 'Regrowth',
      techniques: [
        regrow,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        pruningShears,
        regrow,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Pruning' },
    { kind: 'single', stance: 'Open Grafts' },
    { kind: 'single', stance: 'Regrowth' },
  ],
  rotationOverrides: [],
  drops: [
    { item: lifeFragment, amount: 1, chance: 0.7 },
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: vividHide, amount: 1, chance: 0.5 },
  ],
  imageOffset: { x: 26, y: 35 },
};
