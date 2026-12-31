import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { vividFur } from '../../items/material/fur';
import { vividHide } from '../../items/material/hide';
import { spiritCoreMap } from '../../items/material/spiritCore';

import xuBaiImage from '../../../assets/monster/xuBai.png';
import offensiveIcon from '../../../assets/monster/xuBai-offensive.png';
import hitIcon from '../../../assets/monster/xuBai-hit.png';

import dreamFogIcon from '../../../assets/techniques/buffs/WanderingFlame.png';
import inhaleIcon from '../../../assets/monster/techniques/buff7.png';
import nightmareIcon from '../../../assets/monster/techniques/attack3.png';
import devourIcon from '../../../assets/monster/techniques/attackBig4.png';

// Archetype: Lockpicker
// Concept: A tapir is said to eat dreams. The Xu Bai applies Dream Fog to
// the player, deepening it with every breath. Dream Fog stacks deal nothing
// directly, only make the player more vulnerable. Then the Devour
// technique consumes the entire Fog at once for a stack-scaled strike
// that ignores no armour but lands at twice the size by then. Counterplay:
// the Fog wears off slowly; defensive stances can hold through the devour.

const dreamFog: Buff = {
  name: 'Dream Fog',
  icon: dreamFogIcon,
  canStack: true,
  stats: { vulnerability: { value: 5, stat: undefined, scaling: 'stacks' } },
  stacks: 1,
};

const inhale: Technique = {
  name: 'Inhale',
  icon: inhaleIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power' } },
    { kind: 'buffTarget', buff: dreamFog, amount: { value: 1, stat: undefined } },
  ],
};

const nightmareStrike: Technique = {
  name: 'Nightmare Strike',
  icon: nightmareIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.0, stat: 'power' } }],
};

const devour: Technique = {
  name: 'Devour Dreams',
  icon: devourIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.25, stat: 'power', scaling: 'target.' + dreamFog.name } },
    {
      kind: 'consumeTarget',
      buff: dreamFog,
      amount: { value: 1, stat: undefined, scaling: 'target.' + dreamFog.name },
    },
  ],
};

export const xuBai: EnemyEntity = {
  name: 'Xu Bai',
  image: xuBaiImage, // this guy a TAPIR
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'breathe',
      techniques: [
        inhale,
        nightmareStrike,
        nightmareStrike,
        inhale,
        nightmareStrike,
        nightmareStrike,
        inhale,
        nightmareStrike,
      ],
    },
    {
      name: 'devour',
      techniques: [
        nightmareStrike,
        nightmareStrike,
        nightmareStrike,
        nightmareStrike,
        nightmareStrike,
        nightmareStrike,
        nightmareStrike,
        devour,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'breathe' },
    { kind: 'single', stance: 'devour' },
  ],
  rotationOverrides: [],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: spiritCoreMap.lifeFlourishing, amount: 1, chance: 1 },
    { item: vividHide, amount: 1, chance: 0.5 },
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
