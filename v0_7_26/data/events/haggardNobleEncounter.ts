import { GameEvent, TriggeredEvent } from '../../types/event';
import { tr } from '../../util/translation';
import {
  haggardNoble,
  haggardNobleHousePrice,
  haggardNobleOfferMade,
} from '../characters/haggardNoble';
import { thug } from '../characters/thug';
import { shenHendaArrivalMonth } from '../flags/monthFlags';
import { shenHendaCityName, shenHendaCityStreetName } from '../locations/locationNames';
import { shenHendaHouseBoughtMonth } from '../quests/questFlags';
import { shenTianCourtIntroSeen } from './shenTianCourtIntro';

const haggardNobleEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: 'As you walk through the streets of the city, you find yourself in a district of towering pagodas. The buildings here are finished in dark foreign cedar and gilded copper fittings, and the air carries a faint warmth that has nothing to do with the sun, qi bleeding out through the walls in slow pulses that press against your skin.',
    },
    {
      kind: 'text',
      text: 'Suddenly, a crash sounds out from a great golden pagoda to your side. From the seventh floor a person falls, crashing through the awning of a nearby shop and landing in a heap on the street with an agonized groan. A moment later, a pair of figures in black robes appear at the shattered window, looking down at the fallen figure, before leaping out on flying blades and soaring down to land beside the crumpled man.',
    },
    { kind: 'setMultiCharacter', left: [thug.name], right: [haggardNoble.name] },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'stern',
      text: `"We told you, Liu. Ya can't run from us. You've had yer time to pay up, and we ain't seen a single shining thing from ya. We are done with yer games."`,
    },
    {
      kind: 'text',
      text: 'The man on the floor forces himself to sitting, raising his hands towards the figures and his face twisted with a pleading expression.',
    },
    {
      kind: 'speech',
      character: haggardNoble.name,
      pose: 'weary',
      text: `"Please, just a bit more time. I can get you the stones, I swear it. I just need to-" His words end in a wheeze as one of the figures kicks him in the chest, sending him sprawling back to the ground.`,
    },
    {
      kind: 'speech',
      character: thug.name,
      pose: 'stern',
      text: `"No. More. Games. Sell yer house, it's all ya got left. Get us that money, or we'll be back for yer head."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: thug.name,
              pose: 'angry',
              text: `One thug draws his boot back, then sees you. His foot settles on the street. Both men bring fists to their chests. "Senior. This debt is no concern of yours. We were leaving." They back away from Liu and disappear into the crowd.`,
            },
            {
              kind: 'text',
              text: 'Liu pushes himself upright against the wall, one arm clamped over his ribs. He watches the place where the debt collectors vanished, then looks up at you.',
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'With a final kick to the side of the fallen man, the pair swagger off down the street and out of sight. As they leave, the fallen man pushes himself up to rest his back against the wall, nursing his ribs and wincing.',
            },
          ],
        },
      ],
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Are you alright?"`,
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: haggardNoble.name,
                      pose: 'weary',
                      text: `"Nothing the healer can't fix, Senior." Liu keeps one hand pressed against his ribs. "I should thank you. They usually finish the kick."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: haggardNoble.name,
                      pose: 'weary',
                      text: `"Nothing the healer can't fix, I'm sure. I've had worse, believe me." He looks up at you, one hand pressed against his ribs. "Thank you for your concern, stranger. I'm Liu, and I'm in a bit of a bind."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: `"What was that about?"`,
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: haggardNoble.name,
                      pose: 'bowing',
                      text: `"A debt I can no longer outrun, Senior." Liu keeps one hand pressed against his ribs and bows his head. "I'm Liu. Those two have made my position plain enough."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: haggardNoble.name,
                      pose: 'smiling',
                      text: `"It's a long and sordid story." He says with a twitch of a smile. "I'm Liu, and I'm in a bit of a bind."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: haggardNoble.name,
      pose: 'weary',
      text: `"This whole 'lower city' life, I just don't think I'm cut out for it." He says with a sigh. "I used to be a noble, you know. A real one, with a house and everything. But I lost it all, and now I'm stuck here, with nothing but debt and a few trinkets to my name. Oh, and my home, of course." He gestures at the top floor of the golden pagoda.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${shenTianCourtIntroSeen} == 1`,
          children: [
            {
              kind: 'text',
              text: 'The golden pagoda above him and the cut of his robes, even now, tell you Liu had spirit stones once. A man you spoke with in these streets described thirty years of climbing toward Shen Tian Court. Whatever climb Liu was making, the debt collectors finished it.',
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= lifeFlourishing',
          children: [
            {
              kind: 'speech',
              character: haggardNoble.name,
              text: `"I need enough to clear the debt and leave Shen Henda. I have one thing left worth selling." Liu points up at the broken awning and the golden pagoda above it. "The upper floor is mine."`,
            },
            {
              kind: 'speech',
              character: haggardNoble.name,
              pose: 'bowing',
              text: tr(
                '"I ask {haggardNobleHousePrice} spirit stones, Senior. The same price I would name to anyone else. If you want the house, I can put the deed in your hands today."',
                { haggardNobleHousePrice: `<num>${haggardNobleHousePrice}</num>` },
              ),
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: haggardNoble.name,
              text: `"What I need is a fresh start. A chance to get back on my feet, and maybe even make something of myself. But I can't do that while I'm stuck here, with those two goons breathing down my neck. Hey, you wouldn't be interested in buying a house, would you?"`,
            },
            {
              kind: 'speech',
              character: haggardNoble.name,
              pose: 'worried',
              text: tr(
                '"I\'ll give you a good price, I swear it. Say about {haggardNobleHousePrice} spirit stones? I can assure you that it\'s a steal for a place of this quality! What do you say?"',
                { haggardNobleHousePrice: `<num>${haggardNobleHousePrice}</num>` },
              ),
            },
          ],
        },
      ],
    },
    {
      kind: 'flag',
      flag: haggardNobleOfferMade,
      value: '1',
      global: true,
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
                      character: haggardNoble.name,
                      pose: 'weary',
                      text: `Liu's hand slips from his ribs. He catches himself against the wall. "You would buy it? Give me a moment, Senior. The deed is upstairs."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: haggardNoble.name,
                      pose: 'startled',
                      text: `"Y-You will? Oh, thank you, thank you! You've saved me, stranger. I'll never forget this kindness." He blinks twice, hard, his voice going unsteady on the last word. "I'll be out of your hair in no time, I promise. Just give me a moment to gather my things, and the place will be all yours."`,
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
              text: 'Liu pushes himself to his feet with a sharp intake of breath and limps through the pagoda doorway. He comes back out a few minutes later with a leather satchel across his shoulder, moving more easily now.',
            },
            {
              kind: 'speech',
              character: haggardNoble.name,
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
              character: haggardNoble.name,
              pose: 'bowing',
              text: `"Of course, of course. Take your time, I understand. But please, don't take too long. Those two will be back, and I don't know how much longer I can keep them at bay."`,
            },
          ],
        },
      ],
    },
  ],
};

export const haggardNobleEncounterTrigger: TriggeredEvent = {
  event: haggardNobleEncounter,
  name: 'haggardNobleEncounterTrigger',
  trigger: `(month-${shenHendaArrivalMonth}) > 12`,
  screens: ['location'],
  locations: [shenHendaCityName],
  triggerChance: 0.2,
};
