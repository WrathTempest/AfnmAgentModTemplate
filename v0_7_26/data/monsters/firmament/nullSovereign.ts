import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';

import sovereignStrikeIcon from '../../../assets/monster/techniques/attack1.png';
import nullPressureIcon from '../../../assets/monster/techniques/attack2.png';
import voidEdgeIcon from '../../../assets/monster/techniques/attackBig.png';
import sovereignDecreeIcon from '../../../assets/monster/techniques/attackBig2.png';
import collapseBurstIcon from '../../../assets/monster/techniques/attackBig3.png';
import voidSurgeIcon from '../../../assets/monster/techniques/attackBig4.png';

import image from '../../../assets/monster/NullSovereign.png';
import hitImage from '../../../assets/monster/NullSovereign-hit.png';

// Each stack grants +8% power. At 27 stacks (round 9) the Sovereign's Wrath phase activates.
const nullDominion: Buff = {
  name: 'Null Dominion',
  icon: voidEdgeIcon,
  canStack: true,
  stats: {
    power: { value: 0.03, stat: 'power', scaling: 'stacks' },
  },
  stacks: 1,
};

// Base attacks that build Null Dominion each hit
const sovereignStrike: Technique = {
  name: 'Sovereign Strike',
  icon: sovereignStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.0, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: nullDominion,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const nullPressure: Technique = {
  name: 'Null Pressure',
  icon: nullPressureIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
    },
  ],
};

// Scales with Dominion stacks accumulated so far
const voidEdge: Technique = {
  name: 'Void Edge',
  icon: voidEdgeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power' },
    },
    {
      kind: 'damage',
      amount: { value: 0.1, stat: 'power', scaling: nullDominion.name },
    },
  ],
};

const sovereignDecree: Technique = {
  name: 'Sovereign Decree',
  icon: sovereignDecreeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power' },
    },
    {
      kind: 'damage',
      amount: { value: 0.15, stat: 'power', scaling: nullDominion.name },
    },
  ],
};

// Collapse phase: pure devastation at the cost of self-damage
const collapseBurst: Technique = {
  name: 'Collapse Burst',
  icon: collapseBurstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.5, stat: 'power' },
    },
    {
      kind: 'damageSelf',
      amount: { value: 0.2, stat: 'power' },
    },
  ],
};

const voidSurge: Technique = {
  name: 'Void Surge',
  icon: voidSurgeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.2, stat: 'power', scaling: nullDominion.name },
    },
    {
      kind: 'damageSelf',
      amount: { value: 0.1, stat: 'power' },
    },
  ],
};

// Visuals: Null Sovereign, a towering void-armored colossus, plates of crystallised null-space, dark crown of shattered crystal, void-eye cluster, null sovereign, void colossus, firmament lord
export const nullSovereign: EnemyEntity = {
  name: 'Null Sovereign',
  image,
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong+',
  stances: [
    {
      // Only sovereignStrike builds Dominion (+1 each, 4 per stance). Threshold 27 reached ~round 7.
      name: 'Dominion Rising',
      techniques: [
        sovereignStrike,
        nullPressure,
        sovereignStrike,
        nullPressure,
        sovereignStrike,
        nullPressure,
        sovereignStrike,
        voidEdge,
      ],
    },
    {
      // Active when Dominion >= 27. sovereignStrike still builds; Dominion keeps climbing slowly.
      name: "Sovereign's Wrath",
      techniques: [
        sovereignStrike,
        voidEdge,
        sovereignStrike,
        sovereignDecree,
        sovereignStrike,
        voidEdge,
        sovereignStrike,
        sovereignDecree,
      ],
    },
    {
      // Final phase below 35% HP. Burns itself alive for massive damage spikes.
      name: 'Void Collapse',
      techniques: [
        collapseBurst,
        collapseBurst,
        voidSurge,
        collapseBurst,
        collapseBurst,
        voidSurge,
        collapseBurst,
        voidSurge,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'Dominion Rising' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.35',
      stance: 'Void Collapse',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(nullDominion.name)} >= 27`,
      stance: "Sovereign's Wrath",
      repeatable: true,
    },
  ],
  drops: [],
};
