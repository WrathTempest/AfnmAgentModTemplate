import { lifeFragment } from '../../items/treasure/lifeFragment';
// LF variant of gravitationalAnomaly. Same Lockpicker core (Crushing
// Weight on the player, Consume Gravity transmutes player stacks into
// Singularity power). Extended stances. New twist: Spatial Anchor. When
// Singularity reaches 6 stacks, drops a permanent vulnerability buff on
// the player that does not decay. Late-fight burst becomes savage.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import gravityWellIcon from '../../../assets/monster/techniques/buff5.png';
import crushingWeightIcon from '../../../assets/monster/techniques/buff8.png';
import eventHorizonIcon from '../../../assets/monster/techniques/attackBig4.png';
import gravitySpikeIcon from '../../../assets/monster/techniques/attack2.png';
import spatialDistortionIcon from '../../../assets/monster/techniques/attack7.png';
import gravityPulseIcon from '../../../assets/monster/techniques/attackBig.png';
import singularityIcon from '../../../assets/monster/techniques/buff10.png';
import gravitySurgeIcon from '../../../assets/monster/techniques/attack1.png';
import anchorIcon from '../../../assets/monster/techniques/buff6.png';

import image from '../../../assets/monster/gravitationalAnomaly.png';
import defensiveImage from '../../../assets/monster/gravitationalAnomaly-defensive.png';
import offensiveImage from '../../../assets/monster/gravitationalAnomaly-offensive.png';
import hitImage from '../../../assets/monster/gravitationalAnomaly-hit.png';

const crushingWeight: Buff = {
  name: 'Crushing Weight',
  icon: crushingWeightIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 60, stat: undefined },
    },
    vulnerability: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const overwhelmingWeight: Buff = {
  name: 'Overwhelming Weight',
  icon: crushingWeightIcon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    { kind: 'damageSelf', amount: { value: 0.2, stat: 'power', scaling: 'stacks' } },
  ],
  stacks: 1,
};

const singularity: Buff = {
  name: 'Singularity',
  icon: singularityIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 1, stat: 'power' },
    },
  },
  stacks: 1,
};

// LF twist: permanent player vulnerability that does not decay.
const spatialAnchor: Buff = {
  name: 'Spatial Anchor',
  icon: anchorIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 15, stat: undefined, scaling: 'stacks' },
  },
  stacks: 1,
};

const gravityWell: Technique = {
  name: 'Gravity Well',
  icon: gravityWellIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.9, stat: 'power' } },
    { kind: 'buffTarget', buff: crushingWeight, amount: { value: 1, stat: undefined } },
  ],
};

const gravitySpike: Technique = {
  name: 'Gravity Spike',
  icon: gravitySpikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.4, stat: 'power' } }],
};

const spatialDistortion: Technique = {
  name: 'Spatial Distortion',
  icon: spatialDistortionIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.6, stat: 'power' }, damageType: 'disruption' },
    { kind: 'buffTarget', buff: crushingWeight, amount: { value: 1, stat: undefined } },
  ],
};

const gravityPulse: Technique = {
  name: 'Gravity Pulse',
  icon: gravityPulseIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.2, stat: 'power' } },
    { kind: 'buffTarget', buff: crushingWeight, amount: { value: 1, stat: undefined } },
  ],
};

const consumeGravity: Technique = {
  name: 'Consume Gravity',
  icon: singularityIcon,
  type: 'none',
  effects: [
    { kind: 'heal', amount: { value: 2.5, stat: 'power' } },
    { kind: 'consumeTarget', buff: crushingWeight, amount: { value: 4, stat: undefined } },
    { kind: 'buffSelf', buff: singularity, amount: { value: 1, stat: undefined } },
  ],
};

const gravitySurge: Technique = {
  name: 'Gravity Surge',
  icon: gravitySurgeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.2, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.25, stat: 'power', scaling: singularity.name } },
  ],
};

// LF-only: anchors the player at Singularity threshold.
const dropAnchor: Technique = {
  name: 'Spatial Anchor',
  icon: anchorIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.5, stat: 'power' } },
    { kind: 'buffTarget', buff: spatialAnchor, amount: { value: 1, stat: undefined } },
  ],
};

const collapsingStar: Technique = {
  name: 'Collapsing Star',
  icon: eventHorizonIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power', scaling: singularity.name } },
    {
      kind: 'consumeSelf',
      buff: singularity,
      amount: { value: 1, stat: undefined, scaling: singularity.name },
    },
    { kind: 'buffTarget', buff: overwhelmingWeight, amount: { value: 1, stat: undefined } },
  ],
};

export const lfGravitationalAnomaly: EnemyEntity = {
  name: 'Gravitational Anomaly',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'mediumhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'crushing',
      techniques: [
        gravityWell,
        gravitySpike,
        spatialDistortion,
        gravityWell,
        gravitySpike,
        gravityPulse,
        gravityWell,
        gravitySpike,
      ],
    },
    {
      name: 'consuming',
      techniques: [
        consumeGravity,
        gravitySpike,
        spatialDistortion,
        gravitySurge,
        consumeGravity,
        gravitySurge,
        gravityPulse,
        gravitySurge,
      ],
    },
    {
      name: 'anchored',
      techniques: [
        dropAnchor,
        gravityPulse,
        gravityPulse,
        spatialDistortion,
        dropAnchor,
        collapsingStar,
        gravitySurge,
        collapsingStar,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'crushing' },
    { kind: 'single', stance: 'crushing' },
    { kind: 'single', stance: 'consuming' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(singularity.name)} >= 6 || hp < maxhp*0.3`,
      stance: 'anchored',
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
