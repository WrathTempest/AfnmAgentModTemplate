import { nourishingPetals } from '../battleArts/blossom/bloomSap/nourishingPetals';
import { seedbed } from '../battleArts/blossom/bloomSap/specials/seedbed';
import { cleansingBreath } from '../battleArts/none/utility/cleansingBreath';
import { returningSpring } from '../battleArts/blossom/finisher/returningSpring';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
import { zhiwuRelationships } from './zhiwuCompanion';
import { wanderingHerb4Trigger } from '../quests/wanderingHerb4';
import {
  zhiwuEnteredInnerWorld,
  zhiwuIncursionQuestStarted,
  zhiwuReturnedFromInnerWorld,
} from '../quests/zhiwuIncursionFlags';
import { Character, NeutralCharacterDefinition } from '../../types/character';

// Art prompt: 1plant spirit, solo nonhuman character, only one subject, xianxia flower-and-leaf spirit, full body, upright humanoid silhouette with natural balanced proportions, body formed from overlapping olive, moss-green, and ochre leaves, large chrysanthemum-like golden flower at the chest, small amber eyes beneath a cluster of curled leaves and thorny branches, calm idle stance with leafy arms lowered, roots forming broad feet, no clothing, no active spell effects
import image from '../../assets/npc/zhiwu.png';
import zhiwuBowingPose from '../../assets/npc/zhiwu-bowing.png';
import zhiwuOfferingPose from '../../assets/npc/zhiwu-offering.png';
import zhiwuSmilingPose from '../../assets/npc/zhiwu-smiling.png';
import zhiwuStartledPose from '../../assets/npc/zhiwu-startled.png';
import zhiwuSternPose from '../../assets/npc/zhiwu-stern.png';
import zhiwuWorriedPose from '../../assets/npc/zhiwu-worried.png';
import portrait from '../../assets/npc/zhiwuPortrait.png';

import hitImage from '../../assets/npc/zhiwu-hit.png';
import supportImage from '../../assets/npc/zhiwu-support.png';
import defensiveImage from '../../assets/npc/zhiwu-defensive.png';
import utilityImage from '../../assets/npc/zhiwu-utility.png';
import offensiveImage from '../../assets/npc/zhiwu-offensive.png';
import aggressiveImage from '../../assets/npc/zhiwu-aggressive.png';

import { razorRose } from '../techniques/blossom/1/razorRose';
import { seedRazorRose } from '../techniques/blossom/2/seedRazorRose';
import {
  wanderingHerbCoreComplete,
  wanderingHerb2QuestGiven,
  wanderingHerbPeakBattleComplete,
  wanderingHerbZhiwuBeaten,
} from '../quests/questFlags';
import { herbGardenName } from '../locations/locationNames';
import { symbioticGrowth } from '../techniques/blossom/3/symbioticGrowth';
import { toxicPetaledge } from '../techniques/blossom/3/toxicPetaledge';
import { huaTongName, zhiwuName } from './characterNames';
import { wanderingHerb2Quest, wanderingHerb3Quest } from '../quests/wanderingHerb';
import { sunrise } from '../techniques/celestial/1/sunrise';
import { searingLance } from '../techniques/celestial/1/searingLance';
import { chillingRadiance } from '../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../techniques/celestial/2/dawningRage';
import { lunarChill } from '../techniques/celestial/3/lunarChill';
import { seedIronRose } from '../techniques/blossom/2/seedIronRose';
import { sustainedPlantation } from '../techniques/blossom/3/sustainedPlantation';
import { floweringSurge } from '../techniques/blossom/3/floweringSurge';
import { infuseFlora } from '../techniques/blossom/4/infuseFlora';
import { ironRose } from '../techniques/blossom/1/ironRose';
import { seedFragrantRose } from '../techniques/blossom/2/seedFragrantRose';
import {
  fragrantBlossomTalismanIII,
  fragrantBlossomTalismanV,
} from '../items/talisman/fragrantBlossomTalisman';
import { crosspollination } from '../techniques/blossom/5/crosspollination';
import { crushingUndergrowth } from '../techniques/blossom/5/crushingUndergrowth';
import { viciousBloom } from '../techniques/blossom/5/viciousBloom';
import { nightfall } from '../techniques/celestial/4/nightfall';
import { rotationOfTheHeavens } from '../techniques/celestial/4/rotationOfTheHeavens';
import { sunBlast } from '../techniques/celestial/5/sunBlast';
import { moonBlast } from '../techniques/celestial/5/moonBlast';

const wanderingHerb3QuestGiven = 'wanderingHerb3QuestGiven';

const zhiwuCoreDefinition: NeutralCharacterDefinition = {
  kind: 'neutral',
  condition: wanderingHerbCoreComplete,
  realm: 'coreFormation',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [
              floweringSurge,
              infuseFlora,
              razorRose,
              infuseFlora,
              ironRose,
              seedRazorRose,
            ],
          },
          {
            name: 'buff',
            techniques: [
              sustainedPlantation,
              sunrise,
              searingLance,
              chillingRadiance,
              dawningRage,
              lunarChill,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'buff',
          },
          {
            kind: 'single',
            stance: 'attack',
          },
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [
    {
      condition: wanderingHerb4Trigger.trigger,
      notifyCondition: '1',
      event: wanderingHerb4Trigger.event.steps,
    },
  ],
  shopInteraction: [],
  encounters: [],
  sparInteraction: [
    {
      condition: '1',
      introSteps: [
        {
          kind: 'text',
          text: 'You find Zhiwu waiting for you at the peak of the Spirit Fields, its leaves glowing with a soft light.',
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'realm >= lifeFlourishing',
              children: [
                {
                  kind: 'speech',
                  character: zhiwuName,
                  pose: 'stern',
                  text: `Zhiwu winds every vine tight around its stem. "FRIEND-RIVAL. ZHIWU'S ROOTS REMEMBER YOUR POWER. ZHIWU HAS THICKER ROOTS NOW. COME."`,
                },
              ],
            },
            {
              condition: 'realm >= pillarCreation',
              children: [
                {
                  kind: 'speech',
                  character: zhiwuName,
                  pose: 'startled',
                  text: `"YOUR POWER. ZHIWU FEELS IT. VAST. THIS FIGHT WILL HURT. BUT ALSO TEACH. GOOD. COME."`,
                },
              ],
            },
            {
              condition: 'realm >= qiCondensation',
              children: [
                {
                  kind: 'speech',
                  character: zhiwuName,
                  text: `"FRIEND-RIVAL. ZHIWU SENSES CHANGE. YOU ARE STRONGER. GOOD. THIS WILL BE A WORTHY FIGHT."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: zhiwuName,
                  pose: 'smiling',
                  text: `"GREETINGS FRIEND-RIVAL. ZHIWU IS READY. ARE YOU?"`,
                },
              ],
            },
          ],
        },
      ],
      victorySteps: [
        {
          kind: 'text',
          text: "Zhiwu's leaves droop as it loses its glow, but it seems satisfied.",
        },
        {
          kind: 'speech',
          character: zhiwuName,
          pose: 'smiling',
          text: `"ZHIWU IS STRONGER. THANKS TO YOU. WILL LEAVE SOON. BUT WILL REMEMBER."`,
        },
      ],
      defeatSteps: [
        {
          kind: 'text',
          text: "Zhiwu's leaves droop as it loses its glow, but it seems satisfied.",
        },
        {
          kind: 'speech',
          character: zhiwuName,
          pose: 'smiling',
          text: `"ZHIWU IS STRONGER. THANKS TO YOU. WILL LEAVE SOON. BUT WILL REMEMBER."`,
        },
      ],
      cooldown: 3,
    },
  ],
  locations: [
    {
      kind: 'static',
      condition: '1',
      location: herbGardenName,
    },
  ],
};

export const zhiwu: Character = {
  battleLoadout: {
    martial: nourishingPetals,
    special: seedbed,
    utility: cleansingBreath,
    finisher: returningSpring,
    lifesaving: lastBreath,
  },
  gender: 'neutral',
  name: zhiwuName,
  allegiance: 'Spirit Fields',
  bio: 'A living qi-infused herb, a creation of the unsettling Hua Tong, so powerful it has achieved a sentience of its own. Ever since its awakening it has been consumed by a desire to explore the world, and to acquire the power to let it do such without fear of being captured or used as a material for another cultivators breakthrough. Its speak is simple, barely more than shouted concepts and single words, but it is quickly learning the more it interacts with the cultivation world.',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'meridianOpening',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            stances: [
              {
                name: 'attack',
                techniques: [razorRose, ironRose, razorRose, seedRazorRose],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [],
            drops: [],
          },
        },
      ],
      talkInteraction: [],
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
    {
      kind: 'neutral',
      condition: `${wanderingHerbZhiwuBeaten} != 0 && month > ${wanderingHerbZhiwuBeaten} + 12`,
      realm: 'qiCondensation',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            stances: [
              {
                name: 'attack',
                techniques: [
                  symbioticGrowth,
                  seedRazorRose,
                  seedIronRose,
                  seedFragrantRose,
                  toxicPetaledge,
                ],
              },
              {
                name: 'buff',
                techniques: [sunrise, searingLance, chillingRadiance, dawningRage, lunarChill],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'buff',
              },
              {
                kind: 'single',
                stance: 'attack',
              },
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [],
            drops: [],
            talismans: [fragrantBlossomTalismanIII],
          },
        },
      ],
      talkInteraction: [
        {
          condition: `${wanderingHerb2QuestGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'flag',
              flag: wanderingHerb2QuestGiven,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: 'As you enter the Spirit Fields, you notice the other plants swaying oddly, as if disturbed by an unseen presence. Then Zhiwu emerges from among them, its leaves notably more vibrant than before.',
            },
            {
              kind: 'speech',
              character: zhiwuName,
              pose: 'smiling',
              text: `"GREETINGS FRIEND-RIVAL. ZHIWU GROWS STRONGER. BUT NOT ENOUGH. NEED MORE."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What do you want from me?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: zhiwuName,
                      text: `"CREATOR KEEPS ZHIWU HERE. SAFE. TOO SAFE. NEED DANGER TO GROW. NEED YOUR HELP TO REACH PEAK AGAIN. STARS MAKE ZHIWU STRONGER."`,
                    },
                  ],
                },
                {
                  text: `"Does Hua Tong know you're planning to leave again?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: zhiwuName,
                      text: `"CREATOR WORRIES. RESTRICTS. BUT ZHIWU MUST GROW. WILL YOU HELP?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I'll help you"`,
                  children: [
                    {
                      kind: 'speech',
                      character: zhiwuName,
                      pose: 'bowing',
                      text: `"GRATITUDE. MEET AT PEAK WHEN MOON FULL. BRING STRENGTH."`,
                    },
                  ],
                },
                {
                  text: `"I should tell Hua Tong"`,
                  children: [
                    {
                      kind: 'speech',
                      character: zhiwuName,
                      pose: 'stern',
                      text: `"DISAPPOINTING. BUT ZHIWU RESPECTS CHOICE. WILL FIND OWN WAY TO PEAK WHEN MOON FULL. IF STRONG, MEET THERE."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'quest',
              quest: wanderingHerb2Quest.name,
            },
            {
              kind: 'text',
              text: 'Zhiwu melts back into the garden, leaving you alone.',
            },
          ],
        },
        {
          condition: `${wanderingHerbPeakBattleComplete} != 0 && month > ${wanderingHerbPeakBattleComplete} + 24 && ${wanderingHerb3QuestGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'flag',
              flag: wanderingHerb3QuestGiven,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: 'As you enter the Spirit Fields, you immediately notice something is wrong. The usually vibrant gardens seem dulled, and many of the plants are wilting. At the center, you find Hua Tong kneeling beside a writhing Zhiwu.',
            },
            {
              kind: 'setMultiCharacter',
              left: [zhiwuName],
              right: [huaTongName],
            },
            {
              kind: 'speech',
              character: zhiwuName,
              pose: 'worried',
              text: `"PAIN. BURNING. CHANGING." Zhiwu's normally commanding voice comes out as barely more than a whisper.`,
            },
            {
              kind: 'speech',
              character: huaTongName,
              pose: 'startled',
              text: `"This... this shouldn't be possible. A spirit herb condensing qi to form a core? The process could tear them apart."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Is there anything we can do?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      pose: 'thoughtful',
                      text: `"Perhaps. Their exposure to celestial energy at the peak, combined with your sparring sessions, has triggered something unprecedented. A shift away from the blossom at their core, and to the heavens. But they need an anchor, something to stabilize the process..."`,
                    },
                  ],
                },
                {
                  text: `"This is because of our training?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: huaTongName,
                      text: `"In part. The celestial energy they absorbed, combined with their drive to grow stronger... it's triggered something I never thought possible. A shift away from the blossom at their core, and to the heavens. But they need help stabilizing the process."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: zhiwuName,
              pose: 'worried',
              text: `"FRIEND-RIVAL... HELP... MYSTICAL REGION... WANT TO SEE..."`,
            },
            {
              kind: 'speech',
              character: huaTongName,
              pose: 'smiling',
              text: `"Yes... yes! Of course, the celestial emperor's Mystical Region. That, if anywhere in the land, is the best anchor for Zhiwu's burgeoning celestial core. Disciple {surname}, will you accompany us?"`,
            },
            {
              kind: 'quest',
              quest: wanderingHerb3Quest.name,
            },
            {
              kind: 'speech',
              character: huaTongName,
              pose: 'worried',
              text: `"Come, Zhiwu. We will get you the help you need."`,
            },
          ],
        },
      ],
      shopInteraction: [],
      encounters: [],
      sparInteraction: [
        {
          condition: wanderingHerbPeakBattleComplete,
          introSteps: [
            {
              kind: 'text',
              text: 'You find Zhiwu waiting for you at the peak of the Spirit Fields, its leaves glowing with a soft light.',
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: zhiwuName,
                      pose: 'stern',
                      text: `Zhiwu drives its roots deeper into the peak. "ZHIWU HAS GROWN. FRIEND-RIVAL IS STILL STRONGER. GOOD. ZHIWU WILL REACH YOU. COME."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: zhiwuName,
                      pose: 'smiling',
                      text: `"GREETINGS FRIEND-RIVAL. ZHIWU IS READY. ARE YOU?"`,
                    },
                  ],
                },
              ],
            },
          ],
          victorySteps: [
            {
              kind: 'text',
              text: "Zhiwu's leaves droop as it loses its glow, but it seems satisfied.",
            },
            {
              kind: 'speech',
              character: zhiwuName,
              pose: 'smiling',
              text: `"ZHIWU IS STRONGER. THANKS TO YOU. WILL LEAVE SOON. BUT WILL REMEMBER."`,
            },
          ],
          defeatSteps: [
            {
              kind: 'text',
              text: "Zhiwu's leaves droop as it loses its glow, but it seems satisfied.",
            },
            {
              kind: 'speech',
              character: zhiwuName,
              pose: 'smiling',
              text: `"ZHIWU IS STRONGER. THANKS TO YOU. WILL LEAVE SOON. BUT WILL REMEMBER."`,
            },
          ],
          cooldown: 3,
        },
      ],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: herbGardenName,
        },
        {
          kind: 'static',
          condition: wanderingHerb3QuestGiven,
          location: '',
        },
      ],
    },
    zhiwuCoreDefinition,
    {
      ...zhiwuCoreDefinition,
      kind: 'companion',
      condition: zhiwuIncursionQuestStarted,
      realm: 'pillarCreation',
      realmProgress: 'Early',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'hard',
            battleLength: 'long',
            stances: [
              {
                name: 'setup',
                // Searing Lance and Nightfall leave six Moonlight for the first celestial round.
                techniques: [
                  floweringSurge,
                  seedIronRose,
                  seedRazorRose,
                  sustainedPlantation,
                  sunrise,
                  searingLance,
                  nightfall,
                ],
              },
              {
                name: 'blossom',
                techniques: [
                  floweringSurge,
                  sustainedPlantation,
                  seedIronRose,
                  seedRazorRose,
                  infuseFlora,
                  crosspollination,
                  viciousBloom,
                ],
              },
              {
                name: 'celestial',
                // Both blasts preserve the light pool by converting it for the next attack.
                techniques: [
                  rotationOfTheHeavens,
                  sunrise,
                  crushingUndergrowth,
                  sunBlast,
                  moonBlast,
                  crosspollination,
                  viciousBloom,
                ],
              },
            ],
            stanceRotation: [
              { kind: 'single', stance: 'celestial' },
              { kind: 'single', stance: 'blossom' },
            ],
            rotationOverrides: [{ kind: 'single', stance: 'setup' }],
            affinities: { blossom: 550, celestial: 550 },
            talismans: [fragrantBlossomTalismanV],
            drops: [],
          },
        },
      ],
    },
  ],
  relationship: zhiwuRelationships,
  condition: `${wanderingHerbZhiwuBeaten} && (${zhiwuEnteredInnerWorld} == 0 || ${zhiwuReturnedFromInnerWorld} > 0)`,
  image: image,
  poses: {
    bowing: zhiwuBowingPose,
    offering: zhiwuOfferingPose,
    smiling: zhiwuSmilingPose,
    startled: zhiwuStartledPose,
    stern: zhiwuSternPose,
    worried: zhiwuWorriedPose,
  },
  portrait: portrait,
  hitImage: { image: hitImage, scale: 1 },
  supportImage: { image: supportImage, scale: 1 },
  defensiveImage: { image: defensiveImage, scale: 1 },
  utilityImage: { image: utilityImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: aggressiveImage, scale: 1 },
};
