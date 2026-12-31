import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../types';

import image from '../../../assets/monster/forgelordRemains.png';
import defensiveImage from '../../../assets/monster/forgelordRemains-defensive.png';
import aggressiveImage from '../../../assets/monster/forgelordRemains-aggressive.png';
import hitImage from '../../../assets/monster/forgelordRemains-hit.png';

import gatherQiIcon from '../../../assets/monster/techniques/buff1.png';
import unstableHammerIcon from '../../../assets/monster/techniques/attack1.png';
import wildForgeFireIcon from '../../../assets/monster/techniques/attack2.png';
import shatteringStrikeIcon from '../../../assets/monster/techniques/attack3.png';
import { calculateEnemyHp, calculateEnemyPower } from '../../../util/battleLengthToTTK';
import { madForgespirit } from '../coreFormation/madForgeSpirit';

const gatherQi: Technique = {
  name: 'Gather Qi',
  icon: gatherQiIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

const unstableHammer: Technique = {
  name: 'Unstable Hammer',
  icon: unstableHammerIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'chance',
        percentage: 50,
      },
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      condition: {
        kind: 'chance',
        percentage: 50,
      },
      amount: {
        value: 0.6,
        stat: 'power',
      },
    },
  ],
};

const wildForgeFire: Technique = {
  name: 'Wild Forge Fire',
  icon: wildForgeFireIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.2,
        stat: 'power',
      },
    },
  ],
};

const shatteringStrike: Technique = {
  name: 'Shattering Strike',
  icon: shatteringStrikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Shattered',
        icon: shatteringStrikeIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 30,
            stat: undefined,
            scaling: 'stacks',
          },
        },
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

const forgelordBalanceProfile: Pick<
  EnemyEntity,
  'realm' | 'realmProgress' | 'difficulty' | 'battleLength'
> = {
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'verylong',
};

const lateCoreFormationProfile: Pick<
  EnemyEntity,
  'realm' | 'realmProgress' | 'difficulty' | 'battleLength'
> = {
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
};

const earlyPillarCreationProfile: Pick<
  EnemyEntity,
  'realm' | 'realmProgress' | 'difficulty' | 'battleLength'
> = {
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'verylong',
};

const forgelordBalance = {
  hp: calculateEnemyHp(forgelordBalanceProfile),
  power: calculateEnemyPower(forgelordBalanceProfile),
};

const targetBalance = {
  hp:
    (calculateEnemyHp(lateCoreFormationProfile) +
      calculateEnemyHp(earlyPillarCreationProfile)) /
    2,
  power:
    (calculateEnemyPower(lateCoreFormationProfile) +
      calculateEnemyPower(earlyPillarCreationProfile)) /
    2,
};

export const forgelordRemains: EnemyEntity = {
  name: 'Forgelord Remains',
  image: image,
  defensiveImage: { image: defensiveImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: forgelordBalanceProfile.realm,
  realmProgress: forgelordBalanceProfile.realmProgress,
  difficulty: forgelordBalanceProfile.difficulty,
  battleLength: forgelordBalanceProfile.battleLength,
  statMultipliers: {
    hp: targetBalance.hp / forgelordBalance.hp,
    power: targetBalance.power / forgelordBalance.power,
  },
  stances: [
    {
      name: 'attack1',
      techniques: [
        gatherQi,
        wildForgeFire,
        unstableHammer,
        unstableHammer,
        wildForgeFire,
        shatteringStrike,
        gatherQi,
        unstableHammer,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        gatherQi,
        gatherQi,
        shatteringStrike,
        wildForgeFire,
        unstableHammer,
        shatteringStrike,
        wildForgeFire,
        wildForgeFire,
      ],
    },
    {
      name: 'attack3',
      techniques: [
        gatherQi,
        gatherQi,
        gatherQi,
        unstableHammer,
        unstableHammer,
        gatherQi,
        gatherQi,
        unstableHammer,
      ],
    },
    {
      name: 'attack4',
      techniques: [
        gatherQi,
        gatherQi,
        shatteringStrike,
        shatteringStrike,
        unstableHammer,
        gatherQi,
        gatherQi,
        shatteringStrike,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
    {
      kind: 'single',
      stance: 'attack3',
    },
    {
      kind: 'single',
      stance: 'attack4',
    },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
  party: [madForgespirit],
};
