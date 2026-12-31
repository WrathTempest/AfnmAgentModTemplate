import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: Self-Destroyer.
// Concept: The smallest Bifang manifestation, qi just barely cohered into
// something bird-shaped. Reaches for Bifang form and burns out trying.
// Single stance, every action carries self-damage; one is the canonical
// 50/50 land-or-backfire.
// Counterplay: outlast it, or burst before it accumulates.
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/CinderMote.png';
import offensiveImage from '../../../assets/monster/CinderMote-offensive.png';
import hitImage from '../../../assets/monster/CinderMote-hit.png';

import reachIcon from '../../../assets/monster/techniques/attack1.png';
import flickerIcon from '../../../assets/monster/techniques/attack2.png';
import smoulderIcon from '../../../assets/monster/techniques/buff1.png';
import { tr } from '../../../util/translation';

const reach: Technique = {
  name: 'Reach',
  displayName: tr('Reach', undefined, 'technique'),
  icon: reachIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.08,
        stat: 'power',
      },
    },
  ],
};

const flicker: Technique = {
  name: 'Flicker',
  icon: flickerIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'chance',
        percentage: 50,
      },
      amount: {
        value: 1,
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
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const smoulder: Technique = {
  name: 'Smoulder',
  icon: smoulderIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'damageSelf',
      amount: {
        value: 0.03,
        stat: 'power',
      },
    },
  ],
};

export const cinderMote: EnemyEntity = {
  name: 'Cinder Mote',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.7,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'reaching',
      techniques: [reach, flicker, reach, smoulder, reach, flicker, reach, smoulder],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'reaching' }],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
