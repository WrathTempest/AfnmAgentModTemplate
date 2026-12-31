import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Technique } from '../../../../types/technique';
import { Buff } from '../../../../types/buff';

import image from '../../../../assets/monster/FrayedScion.png';
import hitImage from '../../../../assets/monster/FrayedScion-hit.png';

import frayIcon from '../../../../assets/monster/techniques/attack2.png';
import feedIcon from '../../../../assets/monster/techniques/attack3.png';
import tearIcon from '../../../../assets/monster/techniques/attackBig4.png';

// LF-tier mob for the Maker shard delve, the second rhythm in a mob room. Where the
// Gnawling builds its own brood, the Frayed Scion works the player: every Fray lays a
// stack of Unravel that saps the player's strength, then it feeds on that fraying to
// heal itself, and Tear Loose cashes the whole stack for a heavy hit at the end of the
// tear stance. Counterplay is to end the fight before the Unravel stack is large, or to
// out-damage the heal. Reuses the wild-ratascar sprite.
const unravel: Buff = {
  name: 'Unravel',
  icon: frayIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
      max: { value: 60, stat: undefined },
    },
  },
  stacks: 1,
};

const fray: Technique = {
  name: 'Fray',
  icon: frayIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power' } },
    { kind: 'buffTarget', buff: unravel, amount: { value: 1, stat: undefined } },
  ],
};

const feedOnTheFrayed: Technique = {
  name: 'Feed on the Frayed',
  icon: feedIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.2, stat: 'power', scaling: 'target.' + unravel.name } },
    { kind: 'heal', amount: { value: 0.15, stat: 'power', scaling: 'target.' + unravel.name } },
  ],
};

const tearLoose: Technique = {
  name: 'Tear Loose',
  icon: tearIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.35, stat: 'power', scaling: 'target.' + unravel.name } },
    {
      kind: 'consumeTarget',
      buff: unravel,
      amount: { value: 1, stat: undefined, scaling: 'target.' + unravel.name },
    },
  ],
};

// Visuals: Frayed Scion, a lean ratascar coming apart at the seams, mangy bark-brown fur peeling in strips, threads of light leaking from the gaps, hunched and twitching, frayed rat, unravelling ratascar, threadbare vermin
export const frayedScion: EnemyEntity = {
  name: 'Frayed Scion',
  image,
  hitImage: { image: hitImage },
  imageScale: 1.1,
  realm: 'lifeFlourishing',
  realmProgress: 'Middle',
  difficulty: 'veryhard++',
  battleLength: 'long',
  spawnRoar: 'GrowlFrog',
  stances: [
    {
      name: 'fray',
      techniques: [fray, fray, feedOnTheFrayed, fray, feedOnTheFrayed, fray, fray, feedOnTheFrayed],
    },
    {
      name: 'tear',
      techniques: [
        fray,
        feedOnTheFrayed,
        fray,
        feedOnTheFrayed,
        fray,
        fray,
        feedOnTheFrayed,
        tearLoose,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'fray' },
    { kind: 'single', stance: 'tear' },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
