import { lifeFragment } from '../../items/treasure/lifeFragment';
// Archetype: HP Phase Shift (one-shot manifestation).
// Concept: A Bifang spirit that cannot quite hold its true form. Above 40%
// HP it is a flickering half-thing, pecking and shielding in low-pressure
// jabs that drag the fight out. When pushed below 40% HP it briefly
// succeeds in cohering: a single cycle of True Form, eight techniques of
// raw solar pressure, and then the form fails and it falls back to
// faltering for the rest of the fight.
// Counterplay: pace your damage so you cross 40% HP with barrier or a
// defensive stance ready; or push through the True Form burst knowing it
// only fires once.
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/bifangManifestation.png';
import defensiveImage from '../../../assets/monster/bifangManifestation-defensive.png';
import offensiveImage from '../../../assets/monster/bifangManifestation-offensive.png';
import hitImage from '../../../assets/monster/bifangManifestation-hit.png';

import pecksIcon from '../../../assets/monster/techniques/attack3.png';
import wingIcon from '../../../assets/monster/techniques/attack4.png';
import cryIcon from '../../../assets/monster/techniques/buff3.png';
import manifestIcon from '../../../assets/monster/techniques/attackBig.png';
import sweepIcon from '../../../assets/monster/techniques/attackBig3.png';

const featherFlame: Technique = {
  name: 'Feather Flame',
  icon: pecksIcon,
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

const brittleCry: Technique = {
  name: 'Brittle Cry',
  icon: cryIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 2.0,
        stat: 'power',
      },
    },
  ],
};

const wingLash: Technique = {
  name: 'Wing Lash',
  icon: wingIcon,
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

const manifestStrike: Technique = {
  name: 'Manifest Strike',
  icon: manifestIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3.5,
        stat: 'power',
      },
    },
  ],
};

const solarSweep: Technique = {
  name: 'Solar Sweep',
  icon: sweepIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4,
        stat: 'power',
      },
    },
  ],
};

const trueReach: Technique = {
  name: 'True Reach',
  icon: wingIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

export const falteringBifang: EnemyEntity = {
  name: 'Faltering Bifang',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.3,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  shardMult: 0,
  stances: [
    {
      name: 'faltering',
      techniques: [
        featherFlame,
        brittleCry,
        wingLash,
        featherFlame,
        brittleCry,
        wingLash,
        featherFlame,
        wingLash,
      ],
    },
    {
      name: 'trueForm',
      techniques: [
        trueReach,
        manifestStrike,
        trueReach,
        solarSweep,
        trueReach,
        manifestStrike,
        trueReach,
        solarSweep,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'faltering' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.4',
      stance: 'trueForm',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
