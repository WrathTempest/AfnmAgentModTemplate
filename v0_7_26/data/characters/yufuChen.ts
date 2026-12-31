import { Character } from '../../types/character';

// Art prompt: yufuChen, 1girl, solo female character, only one person, elderly xianxia fisherwoman, old woman, bald woman, full body, natural adult proportions, short wiry build, deep tan weathered skin, bald head, narrow grey eyes, stern practical expression, holding a fishing rod, simple indigo and faded blue work robes, woven cord sash, patched knee-length trousers, wrapped calves, worn sandals
import image from '../../assets/npc/yufuChen.png';
import yufuChenOfferingPose from '../../assets/npc/yufuChen-offering.png';
import yufuChenPointingPose from '../../assets/npc/yufuChen-pointing.png';
import yufuChenSmilingPose from '../../assets/npc/yufuChen-smiling.png';
import yufuChenSternPose from '../../assets/npc/yufuChen-stern.png';
import yufuChenThoughtfulPose from '../../assets/npc/yufuChen-thoughtful.png';
import yufuChenWearyPose from '../../assets/npc/yufuChen-weary.png';
import portrait from '../../assets/npc/yufuChenPortrait.png';
import { crystalShoreName } from '../locations/locationNames';
import { feitengResistant } from '../destinies/feitingResistant';
import { CalendarToday, Sell } from '@mui/icons-material';
import { boilingBreathPill } from '../items/treasure/boilingBreathPill';
import { flag, itemFlag } from '../../util/flag';
import { getItemCost } from '../../util/getItemCost';
import { boilingBreathTrophy } from '../items/trophies/boilingBreathTrophy';
import { createQuestionAnswerList } from '../../util/createQuestionAnswerList';
import { stirringInTheDepths } from '../quests/stirringInTheDepths';
import { bifangFlameAcquired } from '../quests/flameOfCreation';
import { yufuChenName } from './characterNames';
import { pressurizedPillMonth } from '../flags/monthFlags';
import { crystalPressurizedPill } from '../items/pills/consumablePills/crystalPressurizedPill';
import { crystalShoreExaltedFlag } from '../events/exaltedTrigger/exaltedflags';

export const yufuChenUnlocked = 'yufuChenUnlocked';
export const sellBoilingBreathPillUnlocked = 'sellBoilingBreathPillUnlocked';
const boilingBreathPillSellNum = 'boilingBreathPillSellNum';
const givenStirringDepthsQuest = 'givenStirringDepthsQuest';

const pillReward = Math.floor(getItemCost(boilingBreathPill) * 0.5);

export const yufuChen: Character = {
  gender: 'female',
  name: yufuChenName,
  allegiance: undefined,
  bio: 'A fisherwoman who works the ever-boiling Feiteng Lake. Hairless due to the constant searing steam saturating the air above the water. Friendly and helpful to any who look to enter the lake.',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'meridianOpening',
      realmProgress: 'Middle',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'text',
              text: 'You find Yufu Chen sitting on a rock protruding out into the lake, whistling softly to herself whilst holding her rod.',
            },
            {
              kind: 'speech',
              character: yufuChenName,
              text: `"How goes your resistance training?" She asks, without turning around.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Working on it"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: yufuChenName,
              pose: 'stern',
              text: `"It's a painful process, so take it slow. You'll get there eventually."`,
            },
          ],
        },
        {
          notifyCondition: '1',
          condition: feitengResistant.name,
          event: [
            {
              kind: 'text',
              text: 'You find Yufu Chen sitting on a rock protruding out into the lake, whistling softly to herself whilst holding her rod.',
            },
            {
              kind: 'flag',
              flag: sellBoilingBreathPillUnlocked,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: yufuChenName,
              pose: 'smiling',
              text: `"Congratulations, I can feel that you've finally managed to build resistance to the lake. Well done. Now, if you're willing to help others achieve the same, the fishers of the lake would love to buy your services in crafting more pills. Simply bring me all you have and I'll pay you for them."`,
            },
          ],
        },
        {
          condition: sellBoilingBreathPillUnlocked,
          event: [
            {
              kind: 'text',
              text: 'You find Yufu Chen sitting on a rock protruding out into the lake, whistling softly to herself whilst holding her rod.',
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      text: `Two fishers farther along the shore rise from their boats and bow toward you. Yufu Chen waves them back to their nets. "They do that every time you visit now. Come sit down, {forename}. I knew you when this lake could still hurt you."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      pose: 'smiling',
                      text: `She sets her rod down across her knees and turns when she hears you. "You've become someone they recognize out here, {forename}. The fishers come asking if it's true I knew you back then, before all this." She turns back to the water with a quiet smile. "Thank you for coming back. Your help means a lot to this lake."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      text: `She glances back over her shoulder and pauses a beat before returning to the water. "The fishers up the shore have started asking about you. Mentioning you by name without my prompting. Thank you for your help around the lake."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      pose: 'smiling',
                      text: `"Thank you for your help around the lake. I've heard nothing but good things from the rest of the community."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          condition: `realm >= coreFormation && ${flag(feitengResistant.name)} != 0 && ${givenStirringDepthsQuest} == 0 && ${bifangFlameAcquired} == 1`,
          notifyCondition: '1',
          event: [
            {
              kind: 'text',
              text: 'You find Yufu Chen sitting on a rock protruding out into the lake. This time, however, she seems worried, staring at the water with a furrowed brow.',
            },
            {
              kind: 'speech',
              character: yufuChenName,
              text: `"You got my message, I see?" She says as you approach. "I hoped you'd come fast. The lake's been acting up, and I'm not sure what to do."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What's wrong?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: yufuChenName,
              pose: 'stern',
              text: `"The corpse in the depths. Its flames are growing stronger, at a noticeable and worrying rate. It's pushing the beasts of depths higher, and I fear it's only a matter of time before they reach the surface. The deaths that would cause... Well, I felt I needed to contact someone reliable, someone strong."`,
            },
            {
              kind: 'speech',
              character: yufuChenName,
              pose: 'weary',
              text: `She smiles a weary smile at you. "I'm very glad you came."`,
            },
            ...createQuestionAnswerList(
              'questions',
              [
                {
                  question: `"What can I do?"`,
                  answer: [
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      pose: 'thoughtful',
                      text: `"I'm not sure, but maybe you'll discover something poking around the corpse. The flames down there are too much for me or any of the other fishers to handle. I can't even get close enough to see what's happening. You, however, might be able to do something."`,
                    },
                  ],
                },
                {
                  question: `"What even is the corpse?"`,
                  answer: [
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      pose: 'smiling',
                      text: `Yufu Chen shrugs. "I'm no scholar, all I know is the stories we fishers have passed down through the generations. It's said that long ago, the Bifang Crane roamed the skies, living on the floating islands that wander the clouds. And when I say long ago, I mean <i>long</i> ago. Maybe even back in the time of Ying Meihua." She lets out a slow chuckle. "Hey, maybe it was even slain by the progenitor of fist herself."`,
                    },
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      text: `"No matter its reason for death, it fell into the lake and sank to rest at its very bottom, bringing the waters to the ever-boil they remain to this day. Now, legend has it that the corpse is merely a shell, incubating a reborn crane within it that will break forth and rise in some far flung day." She shudders. "I certainly hope that's not the case here."`,
                    },
                  ],
                },
                {
                  question: `"Why contact me?"`,
                  answer: [
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      pose: 'weary',
                      text: `"We fishers mounted an expedition, aided by some of your own sect's disciples, some weeks ago. We could barely even reach the depths before the heat drove us back. Even the pills we've been crafting have been of little help. The heat has risen to be far above the realm it should be in this place."`,
                    },
                    {
                      kind: 'speech',
                      character: yufuChenName,
                      pose: 'smiling',
                      text: `"And then your deeds have reached my ears, even here. Especially given I've been listening out for your progress, after our meeting all those years ago. I knew you'd be the one to help us."`,
                    },
                  ],
                },
              ],
              { question: `"I'll look into it."`, answer: [] },
            ),
            {
              kind: 'speech',
              character: yufuChenName,
              pose: 'smiling',
              text: `"Thank you. You have no idea how much that means to me, and the people around here."`,
            },
            {
              kind: 'quest',
              quest: stirringInTheDepths.name,
            },
            {
              kind: 'flag',
              flag: givenStirringDepthsQuest,
              value: '1',
              global: true,
            },

            {
              kind: 'speech',
              character: yufuChenName,
              pose: 'smiling',
              text: `"Good luck."`,
            },
          ],
        },
      ],
      shopInteraction: [],
      customInteractions: [
        {
          condition: `(${flag(crystalShoreName)} >= 25) && ${crystalShoreExaltedFlag} == 1`,
          name: `Receive Pressurized Pill`,
          tooltip: `Receive the Pressurized Pill from Yufu Chen`,
          icon: CalendarToday,
          interaction: {
            condition: `1`,
            disableCondition: `(month - ${pressurizedPillMonth}) < 36`,
            notifyCondition: `(month - ${pressurizedPillMonth}) >= 36 && (${flag(crystalPressurizedPill.name + `consumed`)} < ${crystalPressurizedPill.max})`,
            disableTooltip:
              'Pill ready in {monthsRemaining} [[{monthsRemaining} | 1 : month | months]].',
            disableTooltipVariables: (flags) => ({
              monthsRemaining: Math.max(
                0,
                36 - ((flags['month'] ?? 0) - (flags[pressurizedPillMonth] ?? 0)),
              ),
            }),
            event: [
              {
                kind: 'speech',
                character: yufuChenName,
                pose: 'smiling',
                text: `"{forename}. Are you here for the Pressurized Pill?"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `Yes.`,
                    children: [
                      {
                        kind: 'speech',
                        character: yufuChenName,
                        pose: 'offering',
                        text: `"Here you are."`,
                      },
                      {
                        kind: 'flag',
                        flag: pressurizedPillMonth,
                        value: `month`,
                        global: true,
                      },
                      {
                        kind: 'addItem',
                        item: crystalPressurizedPill,
                        amount: `1`,
                      },
                      {
                        kind: 'speech',
                        character: yufuChenName,
                        text: `"It will take some time before the pressure builds enough for another. I'll be seeing you then."`,
                      },
                    ],
                  },
                  {
                    text: `Not yet.`,
                    children: [
                      {
                        kind: 'speech',
                        character: yufuChenName,
                        text: `"I see, it is ready for whenever you are."`,
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
        {
          condition: sellBoilingBreathPillUnlocked,
          name: 'Sell Boiling Breath Pills',
          tooltip: 'Sell Yufu Chen Boiling Breath Pills',
          icon: Sell,
          interaction: {
            condition: '1',
            disableCondition: `${itemFlag(boilingBreathPill.name)} == 0`,
            disableTooltip: 'Requires at least 1 Boiling Breath Pill',
            event: [
              {
                kind: 'speech',
                character: yufuChenName,
                text: `"Do you have some ${boilingBreathPill.name}s to sell?"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"I have some right here"`,
                    condition: {
                      kind: 'item',
                      item: { name: boilingBreathPill.name },
                      amount: 1,
                    },
                    children: [
                      {
                        kind: 'speech',
                        character: yufuChenName,
                        pose: 'smiling',
                        text: `"Thank you, the community will be most appreciative."`,
                      },
                      {
                        kind: 'flag',
                        flag: 'pillNum',
                        value: boilingBreathPill.name,
                        global: false,
                      },
                      {
                        kind: 'removeItem',
                        item: { name: boilingBreathPill.name },
                        amount: boilingBreathPill.name,
                      },
                      {
                        kind: 'money',
                        amount: 'pillNum *' + pillReward,
                      },
                      {
                        kind: 'flag',
                        flag: boilingBreathPillSellNum,
                        value: `${boilingBreathPillSellNum} + pillNum`,
                        global: true,
                      },
                      {
                        kind: 'addItem',
                        condition: `${boilingBreathPillSellNum} >= 100`,
                        item: {
                          name: boilingBreathTrophy.name,
                        },
                        amount: '1',
                      },
                      {
                        kind: 'speech',
                        character: yufuChenName,
                        text: `"If you bring me more ${boilingBreathPill.name}s, I will be more than happy to buy them too. Be seeing you."`,
                      },
                    ],
                  },
                  {
                    text: `"Not yet"`,
                    children: [
                      {
                        kind: 'speech',
                        character: yufuChenName,
                        pose: 'smiling',
                        text: `"Well, I will be more than happy to buy any you have once you do. Be seeing you."`,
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
        },
      ],
      encounters: [],
      locations: [
        {
          kind: 'static',
          location: crystalShoreName,
          condition: '1',
        },
      ],
    },
  ],

  condition: yufuChenUnlocked,
  image: image,
  poses: {
    offering: yufuChenOfferingPose,
    pointing: yufuChenPointingPose,
    smiling: yufuChenSmilingPose,
    stern: yufuChenSternPose,
    thoughtful: yufuChenThoughtfulPose,
    weary: yufuChenWearyPose,
  },
  portrait: portrait,
};
