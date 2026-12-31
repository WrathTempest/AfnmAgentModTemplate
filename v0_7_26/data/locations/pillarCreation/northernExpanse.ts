import { GameLocation } from '../../../types';

import bg from '../../../assets/locations/bg/northernExpanse.png';
import icon from '../../../assets/locations/icon/northernExpanse.png';
import { liJiao } from '../../monsters/pillarCreation/liJiao';
import { longwen } from '../../monsters/pillarCreation/longwen';
import { northernExpanseName } from '../locationNames';

export const northernExpanse: GameLocation = {
  name: northernExpanseName,
  battleArena: 'dryScrub',
  description:
    'The first step into wilderness of the north. Beyond the Lu Yushan range, many empires fought countless wars supressing the nomadic and barbaric natives of this region.',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  size: 'small',
  screenEffect: 'mist',
  music: 'North',
  ambience: 'Wind',
  position: { x: -1782, y: -6597 },
  unlocks: [],
  enemies: [
    {
      enemy: liJiao,
      intro: [
        {
          kind: 'text',
          text: `Across the vast plains nothing obscures your vision barring the occasional boulder. Just as your gaze sweeps across one such boulder, a Li Jiao prances around one and freezes as it eyes you. Suddenly, it paws the ground before charging straight at you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
    {
      enemy: longwen,
      intro: [
        {
          kind: 'text',
          text: `With each step in the arid land of the Northern Expanse you feel the soft dirt begin to tremble. Pausing to determine the source, the ground bursts as a Longwen's claws reach up to strike you.`,
        },
      ],
      rarity: 'mundane',
      condition: '1',
    },
  ],
};
