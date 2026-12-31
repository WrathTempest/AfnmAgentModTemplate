import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';
import { vividClaw } from '../../items/material/claw';
import { vividScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';

import huyingImage from '../../../assets/monster/huying.png';
import offensiveIcon from '../../../assets/monster/huying-offensive.png';
import hitIcon from '../../../assets/monster/huying-hit.png';

import clawIcon from '../../../assets/monster/techniques/attack3.png';
import searIcon from '../../../assets/monster/techniques/attack5.png';
import breathIcon from '../../../assets/monster/techniques/attackBig2.png';
import shearIcon from '../../../assets/monster/techniques/attackBig4.png';

// Archetype: Responder (Barrier Punisher)
// Concept: The drake watches for shields. While the player has no large
// barrier it pokes with claws and the occasional fire bite. The moment the
// player carries a barrier larger than their maximum, the drake exhales:
// the override stance is all disruption damage, designed to char straight
// through every layer of warding. Counterplay: do not stockpile barrier
// against the drake. Smaller, more frequent shields slip past its trigger.

const claw: Technique = {
  name: 'Talon Strike',
  icon: clawIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const sear: Technique = {
  name: 'Searing Bite',
  icon: searIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.4, stat: 'power' } }],
};

const breath: Technique = {
  name: 'Drake Breath',
  icon: breathIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.2, stat: 'power' }, damageType: 'disruption' }],
};

const breathShear: Technique = {
  name: 'Shearing Exhale',
  icon: shearIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.0, stat: 'power' }, damageType: 'disruption' }],
};

export const huying: EnemyEntity = {
  name: 'Huying',
  image: huyingImage, // this guy a DRAKE
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'circle',
      techniques: [claw, sear, claw, sear, claw, sear, claw, sear],
    },
    {
      name: 'exhale',
      techniques: [breath, breath, breath, breath, breath, breath, breath, breathShear],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'circle' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'target.barrier > target.maxbarrier',
      stance: 'exhale',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlLoud',
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividScale, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
