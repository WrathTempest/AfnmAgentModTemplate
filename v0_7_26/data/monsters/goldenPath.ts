import { EnemyEntity, Realm, realms, Technique } from '../../types';

import image from '../../assets/monster/founderEcho.png';
import defensiveImage from '../../assets/monster/founderEcho-defensive.png';
import aggressiveImage from '../../assets/monster/founderEcho-aggressive.png';
import hitImage from '../../assets/monster/founderEcho-hit.png';
import attackIcon from '../../assets/monster/techniques/attack1.png';

const attack: Technique = {
  name: 'Attack',
  icon: attackIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
      },
    },
  ],
};

const goldenPathSpirits = realms.map(
  (realm, i): EnemyEntity => ({
    name: 'Golden Path Spirit',
    image,
    defensiveImage: { image: defensiveImage },
    aggressiveImage: { image: aggressiveImage },
    hitImage: { image: hitImage },
    imageScale: 1,
    realm: realm,
    realmProgress: 'Late',
    difficulty: 'hard',
    battleLength: 'verylong',
    shardMult: 0,
    stances: [
      {
        name: 'attack',
        techniques: Array(2 + i).fill(attack),
      },
    ],
    stanceRotation: [
      {
        kind: 'single',
        stance: 'attack',
      },
    ],
    rotationOverrides: [],
    drops: [],
  }),
);

export const goldenPathSpiritMap: Record<Realm, EnemyEntity> = goldenPathSpirits.reduce(
  (acc, spirit) => {
    acc[spirit.realm] = spirit;
    return acc;
  },
  {} as Record<Realm, EnemyEntity>,
);
