import { GameLocation } from '../../../types/location';
import { jingdiRoostName } from '../locationNames';

import icon from '../../../assets/locations/icon/jingdiRoost.png';
import bg from '../../../assets/locations/bg/jingdiRoost.png';
import { nuyaoSpellsinger } from '../../monsters/qiCondensation/nuyaoSpellsinger';
import { yingshenWindcaller } from '../../monsters/qiCondensation/yingshenWindcaller';
import { alpha } from '../../../util/alphaBuff';
import { nuyaoHeart } from '../../items/treasure/nuyaoHeart';
import { yingshenDown } from '../../items/treasure/yingshenDown';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';

export const jingdiRoost: GameLocation = {
  name: jingdiRoostName,
  battleArena: 'nestLedge',
  description:
    'The top of Jingdi Rise serves as the nest of the strongest beasts, the roost of those kings-amongst-beasts. Entering its windswept heights is a near death sentence for all but the most prepared explorers, but the great rewards promised by the parts of those majestic beasts sends cultivator after cultivator rushing to their deaths.',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  screenEffect: 'driftingLeaves',
  music: 'North',
  ambience: 'Wind',
  size: 'small',
  position: { x: 1351, y: -1948 },
  unlocks: [],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: nuyaoSpellsinger,
      intro: [
        {
          kind: 'text',
          text: 'A mournful song whispers through the trees of the Jingdi Roost, before a captivating female figure emerges from the mist. The body of a woman, the wings of a bird, and with a strange expressionless face that seems more mouth than anything else, it approaches you, singing its strange song. Qi mingles with the aria, hammering into your brain, trying to crush all resistance and life from you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: yingshenWindcaller,
      intro: [
        {
          kind: 'text',
          text: 'A sudden howl of wind sends leaves and branches flying, before a female figure slams into the ground before you. Raging air pulses out from her, crashing into you like the front of some colossal-yet-localised storm. She opens her mouth and a screech splits the air, before she raises her hand towards you and sends even more winds blasting forth.',
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'jingdiRoostMatriarchsEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You reach the summit's center to find a nest built over generations. Layered, dense, old. Two matriarchs occupy it, a Nuyao Spellsinger and a Yingshen Windcaller. They have shared this peak long enough that their qi has grown to fill the air, carrying both the pressure of wind and the undertone of their song. Neither moves unless something forces the issue.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Withdraw for now',
              children: [
                {
                  kind: 'text',
                  text: 'You back from the summit. The wind closes behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Challenge the matriarchs',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(nuyaoSpellsinger), alpha(yingshenWindcaller)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'Both matriarchs fall. The roost goes quiet. The nest holds what they carried here over decades: materials dense with stored qi, gathered season by season.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Late') * 0.6),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: nuyaoHeart.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: yingshenDown.name,
                      },
                      amount: '3',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'qiCondensation', 'Late'),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Their wind and song combine into something the space does not let you answer. You pull back from the summit.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
