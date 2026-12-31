import { lifeFragment } from '../../items/treasure/lifeFragment';
import type { Buff, EnemyEntity, StanceRule, Technique } from '../../../types';
import image from '../../../assets/monster/heavenfall/seal-executioner.png';
import strikeIcon from '../../../assets/monster/techniques/attack2.png';
import sealIcon from '../../../assets/monster/techniques/buff3.png';
import cleaveIcon from '../../../assets/monster/techniques/attackBig3.png';
import ventIcon from '../../../assets/monster/techniques/buff1.png';
import sunderIcon from '../../../assets/monster/techniques/attackBig2.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import sealExecutionerOffensiveImageAsset from '../../../assets/monster/heavenfall/seal-executioner-offensive.png';
import sealExecutionerHitImageAsset from '../../../assets/monster/heavenfall/seal-executioner-hit.png';

const executionSeal: Buff = {
  name: 'Execution Seal',
  icon: sealIcon,
  canStack: true,
  stacks: 1,
  maxStacks: 6,
  stats: { vulnerability: { value: 4, stat: undefined, scaling: 'stacks' } },
};
const openHousing: Buff = {
  name: 'Open Housing',
  icon: ventIcon,
  canStack: false,
  stacks: 1,
  stats: {
    vulnerability: { value: 50, stat: undefined },
    weakness: { value: 40, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
};
const cleave: Technique = {
  name: 'Bronze Cleaver',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.8, stat: 'power' } }],
};
const inscribe: Technique = {
  name: 'Branding Stroke',
  icon: sealIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.8, stat: 'power' } },
    { kind: 'buffTarget', buff: executionSeal, amount: { value: 1, stat: undefined } },
  ],
};
const execute: Technique = {
  name: 'Sixfold Execution',
  icon: cleaveIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 2.4, stat: 'power', scaling: 'target.' + executionSeal.name },
    },
    {
      kind: 'consumeTarget',
      buff: executionSeal,
      amount: { value: 1, stat: undefined, scaling: 'target.' + executionSeal.name },
    },
  ],
};
const vent: Technique = {
  name: 'Vent the Housing',
  icon: ventIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: openHousing, amount: { value: 1, stat: undefined } }],
};

const severGuard: Technique = {
  name: 'Sever the Guard',
  icon: sunderIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3.2, stat: 'power' }, damageType: 'disruption' }],
};

const executionRotation: StanceRule[] = [
  { kind: 'single', stance: 'Inscription' },
  { kind: 'single', stance: 'Execution' },
  { kind: 'single', stance: 'Cooling' },
];

const finalSentence: EnemyEntity = {
  name: 'Seal Executioner, Final Sentence',
  image,
  imageScale: 1.5,
  hitImage: { image: sealExecutionerHitImageAsset, scale: 1.2067, imageOffset: { x: 0, y: 0 } },
  offensiveImage: {
    image: sealExecutionerOffensiveImageAsset,
    scale: 1.22,
    imageOffset: { x: 54, y: 54 },
  },
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  stances: [
    {
      name: 'Inscription',
      techniques: [inscribe, cleave, inscribe, cleave, inscribe, cleave, severGuard, execute],
    },
    {
      name: 'Execution',
      techniques: [inscribe, cleave, inscribe, inscribe, cleave, inscribe, severGuard, execute],
    },
    {
      name: 'Cooling',
      techniques: [vent, inscribe, cleave, cleave, inscribe, cleave, cleave, cleave],
    },
  ],
  stanceRotation: executionRotation,
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};

const unsealedExecutioner: EnemyEntity = {
  name: 'Seal Executioner, Broken Restraints',
  image,
  imageScale: 1.5,
  hitImage: { image: sealExecutionerHitImageAsset },
  offensiveImage: { image: sealExecutionerOffensiveImageAsset },
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  stances: [
    {
      name: 'Inscription',
      techniques: [cleave, inscribe, cleave, inscribe, cleave, inscribe, cleave, severGuard],
    },
    {
      name: 'Execution',
      techniques: [cleave, inscribe, cleave, inscribe, cleave, inscribe, severGuard, execute],
    },
    {
      name: 'Cooling',
      techniques: [vent, cleave, cleave, severGuard, cleave, cleave, cleave, cleave],
    },
  ],
  stanceRotation: executionRotation,
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};

// Three health bars. The first builds three seals, then three more before the
// slot-eight execution. The second strips barrier before executing. The last
// executes in both attack rounds, and even its cooling round leaves two seals.
// Every execution consumes a freshly built batch, with at least three seals.
// Visuals: Seal Executioner, massive bronze and jade guardian, circular seals in chest and shoulders, oversized cleaver, heavy stone limbs, ancient automaton
export const sealExecutioner: EnemyEntity = {
  name: 'Seal Executioner',
  image,
  hitImage: { image: sealExecutionerHitImageAsset },
  offensiveImage: { image: sealExecutionerOffensiveImageAsset },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+',
  phases: [unsealedExecutioner, finalSentence],
  stances: [
    {
      name: 'Inscription',
      techniques: [cleave, inscribe, cleave, inscribe, cleave, inscribe, cleave, cleave],
    },
    {
      name: 'Execution',
      techniques: [cleave, inscribe, cleave, inscribe, cleave, inscribe, cleave, execute],
    },
    { name: 'Cooling', techniques: [vent, cleave, cleave, cleave, cleave, cleave, cleave, cleave] },
  ],
  stanceRotation: executionRotation,
  rotationOverrides: [],
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 3, chance: 1 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
