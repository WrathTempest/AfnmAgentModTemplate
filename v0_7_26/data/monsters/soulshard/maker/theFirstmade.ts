import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { flag } from '../../../../util/flag';
import { tr } from '../../../../util/translation';

import image from '../../../../assets/monster/twistedRatascar.png';
import offensiveImage from '../../../../assets/monster/twistedRatascar-offensive.png';
import hitImage from '../../../../assets/monster/twistedRatascar-hit.png';

import biteIcon from '../../../../assets/monster/techniques/attack4.png';
import makeIcon from '../../../../assets/monster/techniques/buff2.png';
import tearIcon from '../../../../assets/monster/techniques/attack3.png';
import madeIcon from '../../../../assets/monster/techniques/attack1.png';
import collapseIcon from '../../../../assets/monster/techniques/attackBig4.png';

// Boss of the Maker shard delve: the first creature the Maker ever made, the eldest of
// the First Elder's kind, left feral by millennia without him. Archetype: Dual State
// build-and-drain into a low-HP floor.
// - Create stance lays stacking Unmaking on the player and tears its own flesh to bank
//   Made Flesh power, the brood it keeps trying to rebuild.
// - Unmake stance cashes the player's Unmaking back as drain-and-heal and spends Made
//   Flesh in Made Strike.
// At 30% HP, or once Made Flesh reaches 12, it floors into Dissolution: heavy
// Made-Flesh and Unmaking scaled hits.
// Counterplay: race the Made Flesh climb, brace or cleanse through the Unmaking ticks,
// and carry barrier into the drain. Reuses the twisted-ratascar sprite at boss scale.
const unmaking: Buff = {
  name: 'Unmaking',
  icon: collapseIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 90, stat: undefined },
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: { value: 0.1, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const madeFlesh: Buff = {
  name: 'Made Flesh',
  icon: makeIcon,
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

const rendingBite: Technique = {
  name: 'Rending Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.1, stat: 'power' } },
    { kind: 'buffTarget', buff: unmaking, amount: { value: 1, stat: undefined } },
  ],
};

const makeMore: Technique = {
  name: 'Make More',
  icon: makeIcon,
  type: 'none',
  effects: [
    { kind: 'buffSelf', buff: madeFlesh, amount: { value: 2, stat: undefined } },
    { kind: 'damageSelf', amount: { value: 0.2, stat: 'power' } },
    { kind: 'buffTarget', buff: unmaking, amount: { value: 1, stat: undefined } },
  ],
};

const tearAsunder: Technique = {
  name: 'Tear Asunder',
  icon: tearIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.2, stat: 'power', scaling: 'target.' + unmaking.name } },
    { kind: 'heal', amount: { value: 0.2, stat: 'power', scaling: 'target.' + unmaking.name } },
    { kind: 'consumeTarget', buff: unmaking, amount: { value: 3, stat: undefined } },
  ],
};

const madeStrike: Technique = {
  name: 'Made Strike',
  icon: madeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.2, stat: 'power', scaling: madeFlesh.name } }],
};

const collapse: Technique = {
  name: 'Collapse',
  displayName: tr('Collapse', undefined, 'technique'),
  icon: collapseIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.2, stat: 'power', scaling: madeFlesh.name } },
    { kind: 'damage', amount: { value: 0.2, stat: 'power', scaling: 'target.' + unmaking.name } },
    { kind: 'consumeTarget', buff: unmaking, amount: { value: 4, stat: undefined } },
  ],
};

// Visuals: The Firstmade, a towering twisted ratascar the size of a man, marbled grey-and-jade hide cracked with leaking light, a long whip-tail, four hooked claws, a snarling overlong muzzle, elder ratascar, twisted rat colossus, firstborn vermin
export const theFirstmade: EnemyEntity = {
  name: 'The Firstmade',
  displayName: tr('The Firstmade', {}, 'enemy'),
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.3,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong',
  shardMult: 0,
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'create',
      techniques: [
        rendingBite,
        makeMore,
        rendingBite,
        makeMore,
        rendingBite,
        madeStrike,
        makeMore,
        rendingBite,
      ],
    },
    {
      name: 'unmake',
      techniques: [
        tearAsunder,
        madeStrike,
        tearAsunder,
        rendingBite,
        tearAsunder,
        madeStrike,
        tearAsunder,
        madeStrike,
      ],
    },
    {
      name: 'dissolution',
      techniques: [
        madeStrike,
        collapse,
        rendingBite,
        madeStrike,
        collapse,
        rendingBite,
        madeStrike,
        collapse,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'create' },
    { kind: 'single', stance: 'unmake' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'dissolution',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(madeFlesh.name)} >= 12`,
      stance: 'dissolution',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
