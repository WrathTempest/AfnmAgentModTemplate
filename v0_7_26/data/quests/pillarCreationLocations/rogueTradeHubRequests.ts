import { Quest } from '../../../types';
import { createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { createDeliveryQuest, createFetchQuest } from '../../../util/missionHallHelpers';
import { genericFemaleCultivator2 } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator2 } from '../../characters/genericMaleCultivator2';
import { genericOldMan5 } from '../../characters/genericOldMan5';
import { freeCultivatorRogueFemale } from '../../characters/rogueTradeHub/freeCultivatorRogueFemale';
import { freeCultivatorRogueFemale3 } from '../../characters/rogueTradeHub/freeCultivatorRogueFemale3';
import { freeCultivatorRogueMale2 } from '../../characters/rogueTradeHub/freeCultivatorRogueMale2';
import { freeCultivatorRogueMale3 } from '../../characters/rogueTradeHub/freeCultivatorRogueMale3';
import { freeCultivatorRogueMale4 } from '../../characters/rogueTradeHub/freeCultivatorRogueMale4';
import { cyclingDensityFormationMap } from '../../items/formation/qiDensity/cyclingDensityFormation';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { bottleneckBreakthroughPillVRecipe } from '../../items/recipes/misc/bottleneckBreakthroughPillRecipe';
import { coreDemonPillRecipe } from '../../items/recipes/breakthrough/coreDemonPillRecipe';
import {
  liangTiaoVillageName,
  northernExpanseName,
  researchCampName,
  rogueTradeHubName,
  shenHendaCityName,
} from '../../locations/locationNames';
import { liJiao } from '../../monsters/pillarCreation/liJiao';
import { longwen } from '../../monsters/pillarCreation/longwen';

export const liJiaoPack = createPackQuest(
  liJiao,
  northernExpanseName,
  "A free cultivator has posted an urgent help request. They've located a pack of Li Jiao, and asked for assistance in eliminating them before they roam towards their nearby village.",
  'Typically these beasts are easy to startle, but your approach causes a wave of rage to build and a stampede immediately forms. You prepare yourself for the beasts rushing at you.',
  getNumericReward(1555, 'pillarCreation', 'Late'),
  1,
  rogueTradeHubName,
  'exalted',
);

export const longwenPack = createPackQuest(
  longwen,
  northernExpanseName,
  'A nearby village has sent a messenger over asking for a high level cultivator. A pack of Longwen have recently been located nearby, and they worry for their safety.',
  'You slowly approach the location the village indicated the burrows of the Longwen was at. Flying lightly through the air, you know even the slightest undulation of qi through the earth will startle them all. As you arrive you try to start setting up when a head pops through the earth and spots you and the ground begins to rumble instantly.',
  getNumericReward(1610, 'pillarCreation', 'Late'),
  1,
  rogueTradeHubName,
  'exalted',
);

export const gamblerRewardFetch = createFetchQuest(
  'Den Dealings',
  `The gambling den has requested a cultivator head to ${shenHendaCityName}. The den has received word their shipment is ready and it must be collected and brought back so winners can be paid out in the coming months.`,
  shenHendaCityName,
  `Head to ${shenHendaCityName} and retrieve the Den's order.`,
  [
    {
      kind: 'text',
      text: `You arrive in the capital and find your way to a trade company indicated on the request.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      pose: 'smiling',
      text: `"Welcome to Little Wind Commerce, what can I help you with?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Explain the request`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      pose: 'bowing',
      text: `"I see! Understood, let me get you the storage ring right away!"`,
    },
    {
      kind: 'text',
      text: `She steps into the back room and returns later carry a small box, which she passes across the counter to you.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator2.name,
      text: `"Our clients up north neglected our courier package, so now that we've passed it to you it is no longer our responsibility. As such, do take care on your travels! Let me walk you out."`,
    },
  ],
  rogueTradeHubName,
  `Return to the ${rogueTradeHubName} and deliver the shipment.`,
  [
    {
      kind: 'speech',
      character: freeCultivatorRogueFemale3.name,
      text: `"You must be the request acceptor? Quickly pass over the items."`,
    },
    {
      kind: 'text',
      text: `You hand over the box containing the spatial ring and watch as she scans it over twice, and thricefold before returning it to the box.`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueFemale3.name,
      pose: 'stern',
      text: `"Good. You don't have sticky hands, but you should've been quicker. Whatever, take your reward, you've earned it. Now get lost if you're not here to gamble."`,
    },
  ],
  getNumericReward(2815, 'pillarCreation', 'Late'),
  1,
  rogueTradeHubName,
  'exalted',
);

export const retrieveResearchSampleFetch = createFetchQuest(
  'Miracle Cure',
  `A free cultivator has a favor to call in from a researcher at the ${researchCampName}. They desperately need a sample of an in development recuperation pill for their wife.`,
  researchCampName,
  `Head to the ${researchCampName} and retrieve the pill.`,
  [
    {
      kind: 'text',
      text: `You arrive to the barren camp and find the tent housing the researcher. After announcing yourself, you step in to a frustrated looking man.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      pose: 'angry',
      text: `"Hmm? What are you doing here, interrupting my research! Scram, I'm busy!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Mention the favor`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      text: `"Favor? What favor? I don't owe you anythi-" He says before faltering. "Wait, you must be here for that fellow from the expanse, then?"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      pose: 'weary',
      text: `"What awful timing, if I didn't get interrupted I swear I'd have made a breakthrough today!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      text: `"Still... I owe him a massive debt, what does he need, get it done and be over with. I would like to get back to what I was doing."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Explain his wife's situation`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      pose: 'smiling',
      text: `"So he's been paying attention to my research after all? Very well, it's still experimental, but take this to him. Hopefully it can help his wife."`,
    },
    {
      kind: 'text',
      text: `The man passes you a small jade case, and then ushers you out of his tent.`,
    },
  ],
  rogueTradeHubName,
  `Return to the ${rogueTradeHubName} and deliver the pill.`,
  [
    {
      kind: 'text',
      text: `You enter a somewhat dilapidated house and find a man pacing back and forth.`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale2.name,
      text: `"You must be {forename}, the one who took my request?? Tell me, do you have it?"`,
    },
    {
      kind: 'text',
      text: `You hand over the jade case, and he delicately opens it.`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale2.name,
      pose: 'worried',
      text: `"Yes... this must work, please, it has to work. Here is your reward young {sir/ma'am}. I can't thank you enough, but I must go tend to my wife, pardon my rudeness."`,
    },
  ],
  getNumericReward(1270, 'pillarCreation', 'Late'),
  1,
  rogueTradeHubName,
  'exalted',
);

export const limitedLifespanDelivery = createDeliveryQuest(
  rogueTradeHubName,
  'An elder of a nearby village is nearing the end of his life. Being the most powerful cultivator of his village, his passing would spell the doom for everyone living there.',
  [
    {
      kind: 'text',
      text: `Following the directions on the request, you find yourself at a small inn within the trade hub.`,
    },
    {
      kind: 'speech',
      character: freeCultivatorRogueMale4.name,
      text: `"Are you the one who accepted my request? This means a lot to us in the village. We wouldn't last against the standard beasts, let alone the yearly beast wave if he passed."`,
    },
  ],
  starEssenceFruit,
  2,
  [
    {
      kind: 'speech',
      character: freeCultivatorRogueMale4.name,
      pose: 'smiling',
      text: `"Perfect, now he'll be able to guide us for a while longer. Thank you {Sir/Ma'am}, this is a life debt we can never repay. Here is the posted reward, it's barely anything in comparison to your grace, but its the best we can do out here."`,
    },
  ],
  getNumericReward(1888, 'pillarCreation', 'Late'),
  1,
  rogueTradeHubName,
  'exalted',
);

export const formationPoweringDelivery = createDeliveryQuest(
  northernExpanseName,
  `A village has requested a formation to be laid to assist with qi gathering. The area is sparse with qi, so powering their other arrays is a costly effort.`,
  [
    {
      kind: 'text',
      text: `You travel through the Northern Expanse, following the map provided and shortly arrive at a village.`,
    },
    {
      kind: 'location',
      location: liangTiaoVillageName,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      pose: 'worried',
      text: `"Oh thank goodness, you must be here on account of the request? We don't get visitors out here often afterall."`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      pose: 'smiling',
      text: `"Thank you for accepting our paltry request. Its hard to gather spirit stones to power our arrays and defenses, so we desperately amassed our wealth to invite someone to help reduce our costs."`,
    },
  ],
  cyclingDensityFormationMap.pillarCreation,
  1,
  [
    {
      kind: 'speech',
      character: genericOldMan5.name,
      pose: 'smiling',
      text: `"Look at that beauty. With this we'll finally have some breathing room, the defensive arrays in particular we don't have to be quite so frugal with using. This will save many lives, thank you so much young {man/woman}."`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      pose: 'offering',
      text: `"Here is the posted reward, I cannot thank you enough!"`,
    },
  ],
  getNumericReward(1731, 'pillarCreation', 'Late'),
  1,
  rogueTradeHubName,
  'exalted',
);

export const breakthroughPillCraftQuest: Quest = {
  name: 'Breakthrough Assistance',
  description:
    'A free cultivator is requesting the assistance of an alchemist to craft them a breakthrough pill. They have already prepared the materials, and is additionally offering payment for a successful craft.',
  category: 'requestBoard',
  steps: [
    {
      kind: 'event',
      hint: `Contact the requester and craft them their breakthrough pill.`,
      event: {
        location: rogueTradeHubName,
        steps: [
          {
            kind: 'text',
            text: `You travel through the trade hub and arrive at a small home on the fringes of the city. You knock and are let in by a young cultivator.`,
          },
          {
            kind: 'speech',
            character: freeCultivatorRogueMale3.name,
            text: `"Thank you {Sir/Ma'am} for taking the trouble. Here are the ingredients, if you would please."`,
          },
          {
            kind: 'crafting',
            recipe: bottleneckBreakthroughPillVRecipe.name,
            perfect: [
              {
                kind: 'text',
                text: `Your practiced hand has no trouble synthesizing the pills, and you refine all the ingredients out to perfect results.`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueMale3.name,
                pose: 'smiling',
                text: `"All perfect results?! This is excellent! I'd only hoped that our weaker cultivators could advance, but this is a blessing for any of our members!"`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueMale3.name,
                text: `"You've exceeded my expectations! I can't offer much more, but I've thrown in all my spirit stones on top of the request. Here you are, and thank you again!"`,
              },
              {
                kind: 'money',
                amount: `${getNumericReward(1903, 'pillarCreation', 'Late')}`,
              },
              {
                kind: 'reputation',
                amount: `1`,
                name: rogueTradeHubName,
                max: `exalted`,
              },
              {
                kind: 'addRecipe',
                recipe: bottleneckBreakthroughPillVRecipe.name,
              },
            ],
            basic: [
              {
                kind: 'text',
                text: `You wipe your brow and examine the collection of pills refined with the herbs provided. Satisfactory results for fledgling Pillar Creation cultivators.`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueMale3.name,
                text: `"Just what we needed, thank you {Sir/Ma'am}. I must get these back to my clansmen, so here is reward, thank you for your services."`,
              },
              {
                kind: 'money',
                amount: `${getNumericReward(1688, 'pillarCreation', 'Late')}`,
              },
              {
                kind: 'reputation',
                amount: `1`,
                name: rogueTradeHubName,
                max: `exalted`,
              },
            ],
            failed: [
              {
                kind: `text`,
                text: `Rumbling rings out non-stop as you try over and over to succeed. A deeply acrid smell pours out of the refining room clearly indicating the wasted resources. You finally step out will a sullen look`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueMale3.name,
                text: `"Not even a single success...? How can this be... Y-you shouldn't have accepted if your dog self had no skill! You've ruined us! Get out! <b>GET OUT!!</b>"`,
              },
              {
                kind: 'exit',
              },
            ],
            perfectCraftSkill: 0,
            basicCraftSkill: 0,
          },
        ],
      },
    },
  ],
  rewards: [
    {
      kind: 'money',
      amount: getNumericReward(1688, 'pillarCreation', 'Late'),
    },
    {
      kind: 'reputation',
      amount: 1,
      name: rogueTradeHubName,
      max: 25,
    },
  ],
};

export const coreDemonCraftQuest: Quest = {
  name: 'Expanse Experts',
  description:
    'A free cultivator is requesting the assistance of an alchemist to craft them some Core Demon Pills. They have already prepared the materials, and is additionally offering payment for a successful craft.',
  category: 'requestBoard',
  steps: [
    {
      kind: 'event',
      hint: `Contact the requester and craft them their core demon pills.`,
      event: {
        location: rogueTradeHubName,
        steps: [
          {
            kind: 'text',
            text: `Following the directions on the request, you are lead to a homely building with a courtyard. You announce your presence and a woman walks out quickly to let you in.`,
          },
          {
            kind: 'speech',
            character: freeCultivatorRogueFemale.name,
            text: `"Young {Sir/Ma'am}, thank you for taking the time out of your schedule to help us with this request. We've compiled the ingredients in the next room over, you can begin whenever you are ready."`,
          },
          {
            kind: 'crafting',
            recipe: coreDemonPillRecipe.name,
            perfect: [
              {
                kind: 'text',
                text: `A powerful fragrance fills the room with each success. Your furnace opens to a perfect result, pills overflowing.`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueFemale.name,
                pose: 'smiling',
                text: `"This... this sort of result is beyond all expecations. I can't believe this request ended up like this..."`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueFemale.name,
                pose: 'offering',
                text: `"Its not much, but I've added all of my personal wealth on top, these pills will foster our next generation. Here is your reward."`,
              },
              {
                kind: 'money',
                amount: `${getNumericReward(1555, 'pillarCreation', 'Late')}`,
              },
              {
                kind: 'reputation',
                amount: `1`,
                name: rogueTradeHubName,
                max: 'exalted',
              },
            ],
            basic: [
              {
                kind: 'text',
                text: `Each refinement brings out a faint fragrance that slowly fills the room. As you finish your last attempt with the provided resources, you bundle the pills up and present them to the woman.`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueFemale.name,
                pose: 'smiling',
                text: `"Beautifully done {Sir/Ma'am}. I thank you for your services, here is your reward."`,
              },
              {
                kind: 'money',
                amount: `${getNumericReward(1312, 'pillarCreation', 'Late')}`,
              },
              {
                kind: 'reputation',
                amount: `1`,
                name: rogueTradeHubName,
                max: 'exalted',
              },
            ],
            failed: [
              {
                kind: 'text',
                text: `Nothing but a dense cloud of black smoke and a burning smell is present as your expression gets darker with each attempt.`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueFemale.name,
                pose: 'worried',
                text: `"{Sir/Ma'am}, you can stop now... it's clear you were not skilled enough for this request. Stop now, I'll save the remaining ingredient for someone who can actually complete my request."`,
              },
              {
                kind: 'speech',
                character: freeCultivatorRogueFemale.name,
                text: `"I appreciate the attempt, but know your own skill in the future. I'll show you the way out."`,
              },
              {
                kind: 'exit',
              },
            ],
            perfectCraftSkill: 0,
            basicCraftSkill: 0,
          },
        ],
      },
    },
  ],
  rewards: [
    {
      kind: 'money',
      amount: getNumericReward(1312, 'pillarCreation', 'Late'),
    },
    {
      kind: 'reputation',
      amount: 1,
      name: rogueTradeHubName,
      max: 25,
    },
  ],
};

export const rogueTradeHubPillarCreationQuests = [
  liJiaoPack,
  longwenPack,
  gamblerRewardFetch,
  retrieveResearchSampleFetch,
  limitedLifespanDelivery,
  formationPoweringDelivery,
  breakthroughPillCraftQuest,
  coreDemonCraftQuest,
];
