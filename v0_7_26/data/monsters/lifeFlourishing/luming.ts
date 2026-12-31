import { lifeFragment } from '../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import { vividClaw } from '../../items/material/claw';
import { vividFur } from '../../items/material/fur';

import lumingImage from '../../../assets/monster/luming.png';
import offensiveIcon from '../../../assets/monster/luming-offensive.png';
import hitIcon from '../../../assets/monster/luming-hit.png';

import rageIcon from '../../../assets/techniques/buffs/FieryInfusion.png';
import biteIcon from '../../../assets/monster/techniques/attack3.png';
import maulIcon from '../../../assets/monster/techniques/attack5.png';
import berserkIcon from '../../../assets/monster/techniques/attackBig3.png';

// Archetype: Stack Threshold Escalation
// Concept: A badger that bleeds Honey-Drunk Rage from a chosen handful of
// strikes per round. Once nine stacks have accrued the badger flips into
// Berserk and never steps back. The rage buff itself only nudges power
// up so the climb is felt; the headline threat is the stance flip.
// Counterplay: burst it before round three, or out-tank the berserk kit.

const honeyDrunkRage: Buff = {
  name: 'Honey-Drunk Rage',
  icon: rageIcon,
  canStack: true,
  stats: { power: { value: 0.01, stat: 'power', scaling: 'stacks' } },
  stacks: 1,
};

const bite: Technique = {
  name: 'Snapping Bite',
  icon: biteIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.8, stat: 'power' } }],
};

const maul: Technique = {
  name: 'Maul',
  icon: maulIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.4, stat: 'power' } },
    { kind: 'buffSelf', buff: honeyDrunkRage, amount: { value: 1, stat: undefined } },
  ],
};

const berserkRend: Technique = {
  name: 'Berserk Rend',
  icon: berserkIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
};

export const luming: EnemyEntity = {
  name: 'Luming',
  image: lumingImage, // this guy a BADGER
  offensiveImage: { image: offensiveIcon },
  hitImage: { image: hitIcon },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'hard',
  battleLength: 'long',
  stances: [
    {
      name: 'pace',
      techniques: [bite, maul, bite, bite, maul, bite, bite, maul],
    },
    {
      name: 'berserk',
      techniques: [
        berserkRend,
        maul,
        berserkRend,
        bite,
        berserkRend,
        bite,
        berserkRend,
        berserkRend,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'pace' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(honeyDrunkRage.name)} >= 15`,
      stance: 'berserk',
      repeatable: true,
    },
  ],
  spawnRoar: 'GrowlBark',
  drops: [
    { item: vividFur, amount: 1, chance: 0.5 },
    { item: vividClaw, amount: 1, chance: 0.5 },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};
