import { formationVfx } from '../../vfx/techniques/formation';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/bifangManifestation.png';
import defensiveImage from '../../../assets/monster/bifangManifestation-defensive.png';
import offensiveImage from '../../../assets/monster/bifangManifestation-offensive.png';
import hitImage from '../../../assets/monster/bifangManifestation-hit.png';
import tentacleImage from '../../../assets/monster/bifangTentacle.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';

import flailIcon from '../../../assets/monster/techniques/attack4.png';
import manifestIcon from '../../../assets/monster/techniques/buff9.png';
import shakenIcon from '../../../assets/monster/techniques/buff5.png';

const tentacle: Buff = {
  vfx: [formationVfx],
  name: 'Tentacle',
  icon: tentacleImage,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: tentacleImage,
    position: 'arc',
  },
};

const shaken: Buff = {
  name: 'Shaken',
  icon: shakenIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
};

const flail: Technique = {
  name: 'Flail',
  icon: flailIcon,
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

const manifestTentacle: Technique = {
  name: 'Manifest Tentacle',
  icon: manifestIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: tentacle,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const roar: Technique = {
  name: 'Roar',
  icon: shakenIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: shaken,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const blazingBifangManifestation: EnemyEntity = {
  name: 'Blazing Bifang Manifestation',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.5,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++++',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack1',
      techniques: [manifestTentacle, roar, flail, flail, flail, flail],
    },
    {
      name: 'attack2',
      techniques: [manifestTentacle, flail, flail, flail, flail, flail],
    },
    {
      name: 'attack3',
      techniques: [roar, flail, flail, manifestTentacle, roar, flail],
    },
  ],
  stanceRotation: [
    {
      kind: 'random',
      stances: ['attack1', 'attack2', 'attack3'],
    },
  ],
  rotationOverrides: [],
  drops: [],
};
