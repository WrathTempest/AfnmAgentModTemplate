import { Buff, BuffEffect, Technique, TechniqueElement, elementToName } from '../../../types';
import { tr } from '../../../util/translation';
import { flag } from '../../../util/flag';

import icon from '../../../assets/techniques/none/MyriadGenesis.png';

import bloodIcon from '../../../assets/blessing/bloodAttunement.png';
import blossomIcon from '../../../assets/blessing/blossomAttunement.png';
import celestialIcon from '../../../assets/blessing/celestialAttunement.png';
import cloudIcon from '../../../assets/blessing/cloudAttunement.png';
import fistIcon from '../../../assets/blessing/fistAttunement.png';
import weaponIcon from '../../../assets/blessing/weaponAttunement.png';

import { clouds } from '../cloud/cloud';
import { bloodReinforcement } from '../blood/blood';
import { flow } from '../fist/flow';
import { metalShard } from '../weapon/weapon';
import { blossomFlag, fragrantBlossom } from '../blossom/blossom';
import { sunlight, moonlight } from '../celestial/celestial';

// Reward technique from the Maker shard delve. The Maker built a whole realm from many
// forms, and this origin fragment rewards the same breadth. Each school you use grants a
// Mark of that school; the Marks are persistent buffs, so the set carries across rounds
// even as the opener itself refreshes. Once you hold a Mark of all six schools, your
// next technique consumes them all and deepens your Aspect of that technique's school, a
// passive that feeds that school's own resource. You can only ever spend by going wide,
// and a wide build completes the set again and again, snowballing every school it runs.
// Distinct from Prismatic Chain's no-repeat ramp and the Sixfold Resonance Stance's
// per-round riders.
const MARK_FLAG = 'myriadMark';
const ASPECT_GRANTED_FLAG = 'myriadAspectGranted';
const ASPECT_GROUP = 'Myriad Aspect';

// Marker buff used as a per-technique gate for the mark spend. Granted inside
// the `use.<school>` listeners when an Aspect is granted, read by the
// Myriad Genesis buff's `afterTechniqueEffects` to decide whether to consume
// the mark set, and cleaned up by the spend itself. Tracking the spend this
// way prevents a neutral technique (which fires no `use.<school>` triggers)
// from silently consuming a complete set for no Aspect (review #8304).
const aspectGrantedMarker: Buff = {
  name: 'Myriad Aspect Granted',
  icon,
  canStack: false,
  stats: undefined,
  flag: ASPECT_GRANTED_FLAG,
  stacks: 1,
  deweight: true,
  onRoundEffects: [{ kind: 'negate' }],
};

const aspectOfCloud: Buff = {
  name: 'Aspect of Cloud',
  icon: clouds.icon,
  canStack: true,
  stats: undefined,
  buffType: ASPECT_GROUP,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const aspectOfBlood: Buff = {
  name: 'Aspect of Blood',
  icon: bloodReinforcement.icon,
  canStack: true,
  stats: undefined,
  buffType: ASPECT_GROUP,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: { value: 5, stat: undefined, scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const aspectOfFist: Buff = {
  name: 'Aspect of Fist',
  icon: flow.icon,
  canStack: true,
  stats: undefined,
  buffType: ASPECT_GROUP,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const aspectOfWeapon: Buff = {
  name: 'Aspect of Weapon',
  icon: metalShard.icon,
  canStack: true,
  stats: undefined,
  buffType: ASPECT_GROUP,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

export const aspectOfBlossom: Buff = {
  name: 'Aspect of Blossom',
  icon: fragrantBlossom.icon,
  canStack: true,
  stats: undefined,
  buffType: ASPECT_GROUP,
  beforeTechniqueEffects: [
    {
      kind: 'modifyBuffGroup',
      group: blossomFlag,
      amount: { value: 1, stat: undefined, scaling: 'stacks' },
      mode: 'lowest',
    },
  ],
  stacks: 1,
};

const aspectOfCelestial: Buff = {
  name: 'Aspect of Celestial',
  icon: sunlight.icon,
  canStack: true,
  stats: undefined,
  buffType: ASPECT_GROUP,
  tooltip:
    'At the start of each round, gain <num>3</num> stacks of <name>Sunlight</name> or <name>Moonlight</name> per stack of this Aspect, whichever is higher. On a tie, only <name>Sunlight</name> is gained.',
  // `stacks` here resolves to this Aspect's stack count during round start.
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} >= ${flag(moonlight.name)}`,
      },
      amount: { value: 3, stat: undefined, scaling: 'stacks' },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      condition: {
        kind: 'condition',
        condition: `${flag(moonlight.name)} > ${flag(sunlight.name)}`,
      },
      amount: { value: 3, stat: undefined, scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const schools: { element: TechniqueElement; markIcon: string; aspect: Buff }[] = [
  { element: 'fist', markIcon: fistIcon, aspect: aspectOfFist },
  { element: 'blood', markIcon: bloodIcon, aspect: aspectOfBlood },
  { element: 'weapon', markIcon: weaponIcon, aspect: aspectOfWeapon },
  { element: 'celestial', markIcon: celestialIcon, aspect: aspectOfCelestial },
  { element: 'cloud', markIcon: cloudIcon, aspect: aspectOfCloud },
  { element: 'blossom', markIcon: blossomIcon, aspect: aspectOfBlossom },
];

const FULL_CONDITION = `unique_${MARK_FLAG} >= 6`;
const BUILDING_CONDITION = `unique_${MARK_FLAG} < 6`;
const AFTER_SPEND_CONDITION = `unique_${ASPECT_GRANTED_FLAG} >= 1`;

const buildTrigger = (
  element: TechniqueElement,
  markIcon: string,
  aspect: Buff,
): { trigger: string; effects: BuffEffect[] } => {
  const mark: Buff = {
    name: `Mark of ${elementToName[element]}`,
    displayName: tr(`Mark of ${elementToName[element]}`),
    icon: markIcon,
    canStack: false,
    stats: undefined,
    flag: MARK_FLAG,
    stacks: 1,
  };
  return {
    trigger: 'use.' + element,
    effects: [
      // Set complete: deepen this school's Aspect. The mark spend is deferred
      // to `afterTechniqueEffects` below so a dual-school completing technique
      // (e.g. Hemorrhagic Overload, type: ['fist', 'blood']) sees the full
      // set for BOTH its `use.<school>` triggers; spending the marks inside
      // the first trigger made the second one fall into BUILDING_CONDITION and
      // grant a Mark instead of its Aspect (issue #8259).
      {
        kind: 'buffSelf',
        buff: aspect,
        amount: { value: 1, stat: undefined },
        condition: { kind: 'condition', condition: FULL_CONDITION },
      },
      // Tag the technique as having granted an Aspect so the deferred spend
      // knows it has work to do. Without this gate, a neutral technique
      // (type: none) that fires no `use.<school>` trigger would still run the
      // `afterTechniqueEffects` spend and consume a complete set for nothing
      // (review #8304).
      {
        kind: 'buffSelf',
        buff: aspectGrantedMarker,
        amount: { value: 1, stat: undefined },
        condition: { kind: 'condition', condition: FULL_CONDITION },
        hideBuff: true,
      },
      // Otherwise, mark this school.
      {
        kind: 'buffSelf',
        buff: mark,
        amount: { value: 1, stat: undefined },
        condition: { kind: 'condition', condition: BUILDING_CONDITION },
        hideBuff: true,
      },
    ],
  };
};

export const myriadGenesis: Technique = {
  name: 'Myriad Genesis',
  icon,
  type: 'origin',
  realm: 'lifeFlourishing',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Myriad Genesis',
        icon,
        canStack: false,
        stats: undefined,
        type: 'origin',
        tooltip: `Each time you use a technique gain a <name>Mark</name> of its school. Once you hold a <name>Mark</name> of all <num>6</num> schools, your next technique consumes them all and grants <num>1</num> stack of the <name>Aspect</name> of its school. Removed at the end of the round.`,
        triggeredBuffEffects: schools.map((s) => buildTrigger(s.element, s.markIcon, s.aspect)),
        afterTechniqueEffects: [
          // Spend the marks once the completing technique has resolved, so any
          // additional `use.<school>` triggers from the same technique (dual
          // school, e.g. Hemorrhagic Overload) still see the full set when
          // they fire BEFORE this point. Gated on the Aspect-granted marker
          // so a neutral technique (no `use.<school>` trigger, no Aspect
          // granted) does not silently consume the set for nothing (review
          // #8304).
          {
            kind: 'modifyBuffGroup',
            group: MARK_FLAG,
            mode: 'all',
            amount: { value: -1, stat: undefined },
            condition: { kind: 'condition', condition: AFTER_SPEND_CONDITION },
          },
          // Clear the marker so the next technique starts with a fresh slate.
          // The marker's own `onRoundEffects` negate is a belt-and-braces
          // fallback in case a round ends while the marker is still present.
          {
            kind: 'modifyBuffGroup',
            group: ASPECT_GRANTED_FLAG,
            mode: 'all',
            amount: { value: -1, stat: undefined },
            condition: { kind: 'condition', condition: AFTER_SPEND_CONDITION },
          },
        ],
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
