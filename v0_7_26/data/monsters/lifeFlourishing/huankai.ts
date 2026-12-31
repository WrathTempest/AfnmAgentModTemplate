import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';
import { vividBone } from '../../items/material/bone';
import { vividHide } from '../../items/material/hide';

import goreIcon from '../../../assets/monster/techniques/attack3.png';
import sunderIcon from '../../../assets/monster/techniques/attackBig2.png';
import sweepIcon from '../../../assets/monster/techniques/attack5.png';

import icon from '../../../assets/monster/huankai.png';
import offensiveIcon from '../../../assets/monster/huankai-offensive.png';
import hitIcon from '../../../assets/monster/huankai-hit.png';

// Archetype: Disruption Breaker
// Concept: A great-antlered stag. The antlers carry disruption damage that
// bypasses standard mitigation, gouging straight through barriers a player
// is leaning on. Most of the Huankai's strikes are ordinary physical
// damage; the antler gore opens the wound first, then the sweep follows
// through. Counterplay: do not lean on big barriers against it.

const antlerGore: Technique = {
  name: 'Antler Gore',
  icon: goreIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' }, damageType: 'disruption' }],
};

const antlerSunder: Technique = {
  name: 'Antler Sunder',
  icon: sunderIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.6, stat: 'power' }, damageType: 'disruption' }],
};

const hoofSweep: Technique = {
  name: 'Hoof Sweep',
  icon: sweepIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

export const huankai: EnemyEntity = {
  name: 'Huankai',
  image: icon, // this guy a DEER
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard',
  battleLength: 'long',
  stances: [
    {
      name: 'charge',
      techniques: [
        antlerGore,
        hoofSweep,
        antlerGore,
        hoofSweep,
        antlerGore,
        hoofSweep,
        antlerGore,
        antlerSunder,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'charge' }],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividBone, amount: 1, chance: 0.5 },
    { item: vividHide, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
