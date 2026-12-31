import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividFur } from '../../items/material/fur';
import { vividScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';

import huoerImage from '../../../assets/monster/huoer.png';
import offensiveIcon from '../../../assets/monster/huoer-offensive.png';
import hitIcon from '../../../assets/monster/huoer-hit.png';

import skyIcon from '../../../assets/techniques/buffs/flameInfusion.png';
import seaIcon from '../../../assets/techniques/buffs/JadewoodEssence.png';
import skyStrikeIcon from '../../../assets/monster/techniques/attack5.png';
import seaStrikeIcon from '../../../assets/monster/techniques/attack4.png';
import circleIcon from '../../../assets/monster/techniques/attack3.png';
import unifyIcon from '../../../assets/monster/techniques/attackBig3.png';

// Archetype: Dual State Duality
// Concept: A kunpeng is two creatures at once. Sky Form builds Sky Aspect
// stacks granting power. Sea Form builds Sea Aspect stacks granting damage
// reduction. The rotation alternates between them. When either aspect
// passes four stacks, the override fires Unification: a single strike that
// scales off BOTH aspects at once, then resets them. Stalling in one form
// lets the other detonate.

const skyAspect: Buff = {
  name: 'Sky Aspect',
  icon: skyIcon,
  canStack: true,
  stats: { power: { value: 0.03, stat: 'power', scaling: 'stacks' } },
  stacks: 1,
};

const seaAspect: Buff = {
  name: 'Sea Aspect',
  icon: seaIcon,
  canStack: true,
  stats: {
    dr: { value: 4, stat: undefined, scaling: 'stacks', max: { value: 40, stat: undefined } },
  },
  stacks: 1,
};

const skyStrike: Technique = {
  name: 'Sky Strike',
  icon: skyStrikeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.3, stat: 'power' } },
    { kind: 'buffSelf', buff: skyAspect, amount: { value: 1, stat: undefined } },
  ],
};

const seaPlunge: Technique = {
  name: 'Sea Plunge',
  icon: seaStrikeIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.9, stat: 'power' } },
    { kind: 'buffSelf', buff: seaAspect, amount: { value: 1, stat: undefined } },
  ],
};

const circle: Technique = {
  name: 'Circling Glide',
  icon: circleIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const unification: Technique = {
  name: 'Unification',
  icon: unifyIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.3, stat: 'power', scaling: skyAspect.name } },
    { kind: 'damage', amount: { value: 0.3, stat: 'power', scaling: seaAspect.name } },
    {
      kind: 'consumeSelf',
      buff: skyAspect,
      amount: { value: 1, stat: undefined, scaling: skyAspect.name },
    },
    {
      kind: 'consumeSelf',
      buff: seaAspect,
      amount: { value: 1, stat: undefined, scaling: seaAspect.name },
    },
  ],
};

export const huoer: EnemyEntity = {
  name: 'Huoer',
  image: huoerImage, // this guy a KUNPENG
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'sky',
      techniques: [skyStrike, circle, circle, skyStrike, circle, seaPlunge, skyStrike, circle],
    },
    {
      name: 'sea',
      techniques: [seaPlunge, circle, circle, seaPlunge, circle, skyStrike, seaPlunge, circle],
    },
    {
      name: 'unify',
      techniques: [circle, circle, circle, circle, circle, circle, circle, unification],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'sky' },
    { kind: 'single', stance: 'sea' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(skyAspect.name)} >= 6 && ${flag(seaAspect.name)} >= 6`,
      stance: 'unify',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividScale, amount: 1, chance: 0.5 },
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
