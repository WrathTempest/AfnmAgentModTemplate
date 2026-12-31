import { genericMan2 } from './generic/genericMan2';
import { Character } from '../../types/character';
import { tr } from '../../util/translation';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, tall, slender build, long face, prominent nose, long black hair, low ponytail, middle part, plain travelling clothes, light gray ankle-length open robe, medium gray inner tunic, narrow sleeves, tied cloth sash, loose gray trousers, cloth shoes, one hand tucked into sash, other arm relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

import { shenHendaCityName } from '../locations/locationNames';
import { getNumericReward } from '../../util/getNumericReward';
import { shenHendaHouseBoughtMonth } from '../quests/questFlags';

export const haggardNobleOfferMade = 'haggardNobleOfferMade';
export const haggardNobleHousePrice = getNumericReward(20000, 'qiCondensation', 'Late');

const characterName = 'Liu';
export const haggardNoble: Character = {
  ...genericMan2,
  gender: 'male',
  name: characterName,
  displayName: tr('Liu', {}, 'character'),
  allegiance: undefined,
  bio: 'A noble who has fallen on hard times. Out of money, he is constantly harassed by debt collectors, and has resorted to selling his house to repay those debts.',
  condition: `${haggardNobleOfferMade} == 1 && ${shenHendaHouseBoughtMonth} == 0`,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Early',
      stats: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: shenHendaCityName,
        },
      ],
      encounters: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: tr(
                        'Liu straightens against the wall and bows. "Senior {forename}. The house is still mine to sell, and the price is still {haggardNobleHousePrice} spirit stones. I will not insult you by changing either."',
                        {
                          haggardNobleHousePrice: `<num>${haggardNobleHousePrice}</num>`,
                        },
                      ),
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'smiling',
                      text: tr(
                        "Oh hey, you're back! Reconsidered buying my place? For the mere price of {haggardNobleHousePrice} spirit stones, you'll be getting the place for a steal. What do you say?",
                        {
                          haggardNobleHousePrice: `<num>${haggardNobleHousePrice}</num>`,
                        },
                      ),
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I'll take it."`,
                  condition: {
                    kind: 'money',
                    amount: haggardNobleHousePrice,
                  },
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: 'realm >= lifeFlourishing',
                          children: [
                            {
                              kind: 'speech',
                              character: characterName,
                              text: `Liu's hand slips from his ribs. He catches himself against the wall. "You came back." His voice catches. "Give me a moment, Senior. The deed is upstairs."`,
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: characterName,
                              pose: 'smiling',
                              text: `"Y-You will? Oh, thank you, thank you! You've saved me, stranger. I'll never forget this kindness." He says, his eyes shining with tears of relief. "I'll be out of your hair in no time, I promise. Just give me a moment to gather my things, and the place will be all yours."`,
                            },
                          ],
                        },
                      ],
                    },
                    {
                      kind: 'money',
                      amount: '-' + haggardNobleHousePrice,
                    },
                    {
                      kind: 'flag',
                      flag: shenHendaHouseBoughtMonth,
                      value: 'month',
                      global: true,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'housing-shenHenda',
                    },
                    {
                      kind: 'text',
                      text: 'With a grateful nod, Liu pushes himself to his feet and limps off into the pagoda, before emerging shortly later with a renewed spring in his step.',
                    },
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'offering',
                      text: `"Here, this is yours now." He says, handing you the deed to the property. "I hope you find happiness here. I am off to seek mine in the Azure Isles." With a final nod, he turns and walks off down the street, whistling a jaunty tune.`,
                    },
                  ],
                },
                {
                  text: `"I'll think about it."`,
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `"Of course, of course. Take your time, I understand. But please, don't take too long. Those two will be back, and I don't know how much longer I can keep them at bay."`,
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
