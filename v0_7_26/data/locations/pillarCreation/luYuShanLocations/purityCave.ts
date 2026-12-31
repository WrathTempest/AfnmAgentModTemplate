import { GameLocation } from '../../../../types';

import bg from '../../../../assets/locations/bg/purityCave.png';
import icon from '../../../../assets/locations/icon/purityCave.png';
import { shenzhi } from '../../../monsters/pillarCreation/shenzhi';
import { daluHuoxin } from '../../../monsters/pillarCreation/daluHuoxin';
import { furiousFengjiao } from '../../../monsters/pillarCreation/fengjiao';
import { purityFlameAcquired } from '../../../quests/questFlags';
import { purityCaveName } from '../../locationNames';

export const purityCave: GameLocation = {
  name: purityCaveName,
  battleArena: 'lavaRock',
  description:
    'A tucked away and tiny cave, its entrance almost entirely obscured. The unique energies flowing through this mountain range provide the perfect conditions for a heavenly flame to be born within.',
  image: bg,
  icon: icon,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  screenEffect: 'smoke',
  music: 'Tomb',
  ambience: 'LavaFlow',
  position: { x: -474, y: -5547 },
  size: 'small',
  unlocks: [],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: shenzhi,
      intro: [
        {
          kind: 'text',
          text: 'The superheated ground trembles and you nearly lose your balance as the earth splits and a towering golem assembles from the rubble. The Shenzhi slams the ground before charging towards you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: daluHuoxin,
      intro: [
        {
          kind: 'text',
          text: 'As you pause for a short break the temperature begins to rise sharply. Looking around you notice the surroundings have turned red hot, and lava has begun to pool in small hole. As you inspect further, from with the lava a tendril shoots out towards you.',
        },
      ],
    },
  ],
  mapEvents: [
    {
      event: [
        {
          kind: 'text',
          text: "The heatwaves coming from the cave are overbearing and stifling. Each step your resistance falters more and more, and just as you believe you are at your limit, the source appears before you. A Fengjiao is raging wildly within the deepest part of the cave, its aura many times stronger than what you've seen them capable of before. You ready yourself for a brutal fight, just as it turns and its fury lands solely on you.",
        },
        {
          kind: 'combat',
          enemies: [furiousFengjiao],
          victory: [
            {
              kind: 'text',
              text: `The Fengjiao falls before you.`,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: `The rampaging Fengjiao proves too much for you, and you are forced to flee.`,
            },
          ],
        },
      ],
      image: furiousFengjiao.image,
      name: furiousFengjiao.name,
      condition: `${purityFlameAcquired} == 1`,
      cooldown: { min: 8, max: 16 },
      persist: 4,
      realm: 'pillarCreation',
    },
  ],

  worldMap: { generation: 'variant' },
};
