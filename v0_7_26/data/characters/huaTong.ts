import { sporeBearingThorn } from '../battleArts/blossom/graveMulch/sporeBearingThorn';
import { blightColony } from '../battleArts/blossom/graveMulch/specials/blightColony';
import { cleansingBreath } from '../battleArts/none/utility/cleansingBreath';
import { spreadingHost } from '../battleArts/blossom/finisher/spreadingHost';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../types/character';

// Art prompt: 1man, solo male character, only one person, adult xianxia herbal cultivator, full body, natural adult proportions, tall graceful build, pale skin with a faint green cast, long mint-green hair tied loosely behind his shoulders, soft green eyes, tranquil attentive expression, gentle idle pose with one hand resting near a living flowering vine staff, layered leaf-green and cream robes, white shoulder shawl patterned with vines, dark jade sash, herb pouches, pale cloth shoes
import image from '../../assets/npc/huaTong.png';
import huaTongBowingPose from '../../assets/npc/huaTong-bowing.png';
import huaTongExaminingPose from '../../assets/npc/huaTong-examining.png';
import huaTongOfferingPose from '../../assets/npc/huaTong-offering.png';
import huaTongPointingPose from '../../assets/npc/huaTong-pointing.png';
import huaTongSmilingPose from '../../assets/npc/huaTong-smiling.png';
import huaTongStartledPose from '../../assets/npc/huaTong-startled.png';
import huaTongSternPose from '../../assets/npc/huaTong-stern.png';
import huaTongThoughtfulPose from '../../assets/npc/huaTong-thoughtful.png';
import huaTongWorriedPose from '../../assets/npc/huaTong-worried.png';
import portrait from '../../assets/npc/huaTongPortrait.png';
import {
  huaTongSpokenTo,
  wanderingHerb2HuaTongInformed,
  wanderingHerb2QuestGiven,
  wanderingHerbPeakBattleComplete,
  wanderingHerbQuestGiven,
} from '../quests/questFlags';
import { herbGardenName, nineMountainSectName } from '../locations/locationNames';
import { huaTongName } from './characterNames';
import { wanderingHerbQuest } from '../quests/wanderingHerb';
import { flag } from '../../util/flag';
import { zhiwuReturnedFromInnerWorld } from '../quests/zhiwuIncursionFlags';
import { tongForgingGuidanceUnlocked } from '../flags/unlockFlags';

export const huaTong: Character = {
  battleLoadout: {
    martial: sporeBearingThorn,
    special: blightColony,
    utility: cleansingBreath,
    finisher: spreadingHost,
    lifesaving: lastBreath,
  },
  gender: 'neutral',
  name: huaTongName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'elder',
    rankProgression: 'fixed',
    elderSeat: 7,
    position: 'Herb Field Manager',
  },
  bio: 'A strange, unsettling person, who manages the Herb Fields of the Nine Mountain Sect. Their gender and motivations are unknown, and there is always something... off when interacting with them. Like there is some unseen, unknowable plan to their every action, hidden just out of sight.',
  condition: `${huaTongSpokenTo} || ${tongForgingGuidanceUnlocked}`,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'text',
              text: `You speak ${huaTongName}'s name, and in a flash they appear at your side.`,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Ah, the new and towering tree of our sect. What is it you need?"`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Good day. The sapling has become the tree, it would seem. What is it you need?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Good day, young sapling. What seems to be troubling you?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"How have you been since Zhiwu returned?"`,
                  showCondition: `${zhiwuReturnedFromInnerWorld} > 0`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Much better. Holding back so many incursions was killing me. Zhiwu cleared ground within my world that I had written off as lost. You have helped give me time to recover, and him time to grow."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'thoughtful',
                      text: `"He called it a failure because of the one he left behind. I felt every one he cleared. You helped carry him home, disciple. I hope you understand why I was pleased with what he accomplished."`,
                    },
                    { kind: 'exit' },
                  ],
                },
                {
                  text: `"What will you do about the last incursion?"`,
                  showCondition: `${zhiwuReturnedFromInnerWorld} > 0`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `"Hold it back while Zhiwu grows stronger. It still prevents me from advancing to World Shaping, but he cleared enough of my world that I can bear the wait."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'worried',
                      text: `"Its shell caught his leaves between its plates. He tried again until he had barely enough strength to return. Before he faces it again, we need to work through what happened on each attempt."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `"You can help him practise here. Within my world, he has to fight alone. I will tell him what I can feel of the incursion, as I promised. He needs that knowledge to judge the danger for himself."`,
                    },
                    { kind: 'exit' },
                  ],
                },
                {
                  text: `"How do you feel about Zhiwu travelling with me again?"`,
                  showCondition: `${zhiwuReturnedFromInnerWorld} > 0`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"I would happily spend a few years with him tending these beds." Hua Tong steps aside to let you see the rows of herbs. "He used to follow me along every row, asking what each seed would become. Now he wants to see how much stronger he can become."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `"Take him with you. Let him help, and argue with him when he needs it. He listens to you, even when he turns your advice into a challenge."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"And come back together when you can. I would like to hear about the journey from both of you."`,
                    },
                    { kind: 'exit' },
                  ],
                },
                {
                  text: `"Zhiwu plans to return to Star Draped Peak when the moon is full."`,
                  showCondition: `${wanderingHerb2QuestGiven} > 0 && ${wanderingHerbPeakBattleComplete} == 0 && ${wanderingHerb2HuaTongInformed} == 0`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'thoughtful',
                      text: `"So he intends to return to the peak. I will not keep him from seeking strength, but I would rather he did not go alone."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'worried',
                      text: `"If you meet him there, watch that he does not push himself past his limits."`,
                    },
                    {
                      kind: 'flag',
                      flag: wanderingHerb2HuaTongInformed,
                      value: '1',
                      global: true,
                    },
                    { kind: 'exit' },
                  ],
                },
                {
                  text: `"Can you tell me more about growing crops?"`,
                  showCondition: `realm >= meridianOpening`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Of course! It it, after all, an important topic for a young cultivator such as yourself."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `"The key thing to be aware of, above all others, is that spirit herbs are filled with power. Power that changes the soil they grow within in significant ways. Many herbs are also temperamental, refusing to flourish in anything but the most specific of conditions."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'examining',
                      text: `"Before you plant anything, take careful note of what condition the herb requires to grow, and what it will emit. Very rarely will you find that you can plant nothing but the same herb, instead the most effective approach is to plant a variety that synergize with one another."`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `"The specifics of discovering the right combinations for your needs, however, is an exercise for you. It would not aid the growth of a disciple if we just gave you the answers, now would it?"`,
                    },
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Now go, put what I said into practise, and let your gardens bloom."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: 'Nothing for now',
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Till next time, then."`,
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
        {
          notifyCondition: '1',
          condition: `${flag(nineMountainSectName)} >= honoured && ${wanderingHerbQuestGiven} == 0`,
          event: [
            {
              kind: 'text',
              text: `As you enter the Spirit Herb Garden, a sudden voice from your side makes you jump.`,
            },
            {
              kind: 'speech',
              character: huaTongName,
              pose: 'smiling',
              text: `"Good day, young sapling. Your arrival is most auspicious. I have a task that needs the aid of someone with as stellar reputation as your own."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What is it?"`,
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: huaTongName,
              pose: 'thoughtful',
              text: `"Before we discuss that, first a question. What do you think happens when a creature or object without sentience is infused vast quantities of qi?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"It gains sentience"`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'smiling',
                      text: `"Exactly!" Hua Tong exclaims, looking pleased. "Qi, in large enough quantities, allows for the formation of a mind, and the manipulation of the body. Sentience, for all intents and purposes."`,
                    },
                  ],
                },
                {
                  text: `"It becomes a natural treasure"`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `"At first, yes. But if you continue past that point, and increase the qi even further, you gain something more impressive. A mind forms, allowing the manipulation of the physical form of the item. Sentience, for all intents and purposes."`,
                    },
                  ],
                },
                {
                  text: 'Nothing',
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `Hua Tong shakes their head. "Qi, in large enough quantities, allows for the formation of a mind, and the manipulation of the body. Sentience, for all intents and purposes."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: huaTongName,
              pose: 'thoughtful',
              text: `"I have been experimenting with just such infusion, to great success. However, one of my most successful creations has gone on a little adventure, a living herb called Zhiwu."`,
            },
            {
              kind: 'speech',
              character: huaTongName,
              text: `"My task for you is to go and track it down, and bring it back. The world is dangerous, and it would be a terrible waste if little Zhiwu ended up as the breakthrough resource of some greedy cultivator."`,
            },
            {
              kind: 'quest',
              quest: wanderingHerbQuest.name,
            },
            {
              kind: 'flag',
              flag: wanderingHerbQuestGiven,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: huaTongName,
              pose: 'pointing',
              text: `"You'll want to start at the sect itself, I'm sure someone there has seen something. Good luck."`,
            },
          ],
        },
      ],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: herbGardenName,
        },
      ],
    },
  ],
  image: image,
  poses: {
    bowing: huaTongBowingPose,
    examining: huaTongExaminingPose,
    offering: huaTongOfferingPose,
    pointing: huaTongPointingPose,
    smiling: huaTongSmilingPose,
    startled: huaTongStartledPose,
    stern: huaTongSternPose,
    thoughtful: huaTongThoughtfulPose,
    worried: huaTongWorriedPose,
  },
  portrait: portrait,
};
