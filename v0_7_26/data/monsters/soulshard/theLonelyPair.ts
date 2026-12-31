import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Dual State Duality + Phase Shift.
// Concept: The Cinderbond's shattered consciousness, still trying to reach
// for the Bifang she lost.
// - Reaching stance: she tries to call her companion back, builds Reaching
//   stacks at modest damage.
// - Bonded stance: at 10 Reaching stacks the manifestation succeeds for a
//   moment. She and the bird flicker into a paired form together; massive
//   scaling damage that consumes the stacks and applies Lost to the player.
// - Alone stance: at 30% HP the bird-form fails permanently. No more
//   manifestations. Pure grief-aggression with stacking Lost debuff.
// Counterplay: in Reaching, burst to outpace the slow build; in Bonded,
// brace through the paired payoff; below 30%, manage Lost stacks.
import { EnemyEntity } from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/TheLonelyPair.png';
import offensiveImage from '../../../assets/monster/TheLonelyPair-offensive.png';
import hitImage from '../../../assets/monster/TheLonelyPair-hit.png';

import reachingIcon from '../../../assets/monster/techniques/buff1.png';
import callIcon from '../../../assets/monster/techniques/buff2.png';
import strikeIcon from '../../../assets/monster/techniques/attack3.png';
import pairedIcon from '../../../assets/monster/techniques/attackBig.png';
import lostIcon from '../../../assets/monster/techniques/attackBig3.png';
import grievingIcon from '../../../assets/monster/techniques/attack4.png';

const reaching: Buff = {
  name: 'Reaching',
  icon: reachingIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const lost: Buff = {
  name: 'Lost',
  icon: lostIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const callTheBird: Technique = {
  name: 'Call the Bird',
  icon: callIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: reaching,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const honedStrike: Technique = {
  name: 'Honed Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: reaching,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const pairedStrike: Technique = {
  name: 'Paired Strike',
  icon: pairedIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: reaching.name,
      },
    },
  ],
};

const manifestPair: Technique = {
  name: 'Manifest the Pair',
  icon: pairedIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: reaching.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: reaching,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: lost,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const grievingStrike: Technique = {
  name: 'Grieving Strike',
  icon: grievingIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.4,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: lost,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const aloneCry: Technique = {
  name: 'Alone Cry',
  icon: lostIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.7,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: lost,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const theLonelyPair: EnemyEntity = {
  name: 'The Lonely Pair',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.4,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++',
  shardMult: 0,
  stances: [
    {
      name: 'reaching',
      techniques: [
        callTheBird,
        honedStrike,
        callTheBird,
        honedStrike,
        honedStrike,
        callTheBird,
        honedStrike,
        honedStrike,
      ],
    },
    {
      name: 'bonded',
      techniques: [
        pairedStrike,
        manifestPair,
        pairedStrike,
        honedStrike,
        pairedStrike,
        manifestPair,
        pairedStrike,
        pairedStrike,
      ],
    },
    {
      name: 'alone',
      techniques: [
        grievingStrike,
        aloneCry,
        grievingStrike,
        grievingStrike,
        aloneCry,
        grievingStrike,
        aloneCry,
        grievingStrike,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'reaching' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'alone',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(reaching.name)} >= 10`,
      stance: 'bonded',
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
