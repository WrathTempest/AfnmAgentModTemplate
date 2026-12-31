import { Quest } from '../../../../types';
import { createCraftSupplyQuest } from '../../../../util/guildCraftQuestHelpers';
import {
  createCaravanQuest,
  createTwistedCullingQuest,
} from '../../../../util/twistedQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { twisted } from '../../../../util/twisted';
import { tr } from '../../../../util/translation';
import { yufuChenName } from '../../../characters/characterNames';
import { storehouseManager } from '../../../characters/storehouseManager';
import { traderI } from '../../../characters/traders/traderI';
import { traderIV } from '../../../characters/traders/traderIV';
import { flyingShipCoreRecipe } from '../../../items/recipes/misc/flyingShipCoreRecipe';
import { pickaxeHeadRecipe } from '../../../items/recipes/misc/packaxeHeadRecipe';
import { recuperationPillRecipeMeridianOpening } from '../../../items/recipes/pill/recuperationPillRecipe';
import { twistedRemnant } from '../../../items/tokens/twistedRemnant';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  liangTiaoVillageName,
  starObserversName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { bifangCraneCorpse } from '../../../locations/meridianOpening/bifangCraneCorpse';
import { boilingDepths } from '../../../locations/meridianOpening/boilingDepths';
import { feitengLake } from '../../../locations/meridianOpening/feitengLake';
import { gaoyuPlateau } from '../../../locations/meridianOpening/gaoyuPlateau';
import { starDrapedPeak } from '../../../locations/meridianOpening/starDrapedPeak';
import { theAscent } from '../../../locations/meridianOpening/theAscent';
import { feathzui } from '../../../monsters/meridianOpening/feathzui';
import { fuyun } from '../../../monsters/meridianOpening/fuyun';
import { houlu } from '../../../monsters/meridianOpening/houlu';
import { jirouqie } from '../../../monsters/meridianOpening/jirouqie';
import { kongyu } from '../../../monsters/meridianOpening/kongyu';
import { quijian } from '../../../monsters/meridianOpening/quijian';
import { shanwonui } from '../../../monsters/meridianOpening/shanwonui';
import { shaoshang } from '../../../monsters/meridianOpening/shaoshang';
import { taoheti } from '../../../monsters/meridianOpening/taoheti';
import { xuanBian } from '../../../monsters/meridianOpening/xuanBian';
import { yaoyu } from '../../../monsters/meridianOpening/yaoyu';
import { yonzhong } from '../../../monsters/meridianOpening/yonzhong';

const moEnemies = [
  houlu,
  xuanBian,
  feathzui,
  shanwonui,
  quijian,
  fuyun,
  jirouqie,
  taoheti,
  yaoyu,
  kongyu,
  shaoshang,
  yonzhong,
];
const enemyList = moEnemies.filter((e) => e.realm === 'meridianOpening').map(twisted);

const caravanQuestCrystalShore = createCaravanQuest(
  crystalShoreName,
  'Escort Caravan: Crystal Shore (I)',
  tr(
    'A fallen star has impacted imports from {location}. You are to travel there and assist in skirting the fallen star, while escorting the caravan safely.',
    { location: crystalShoreName },
  ),
  [
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'smiling',
      text: `"You must be {sir/ma'am} {forename}, correct? I'm so glad you're here. The main route is blocked off, a damned piece of the sky fell days after I passed by. I'll be relying on you to protect my goods while we take a detour."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As you follow along with the caravan, your senses are kept sharp, and you inspect all discrepancies as you approach. As you reach the halfway point of the route, you breath a sigh of relief, its seeming like this is a standard escort.`,
    },
    {
      kind: 'text',
      text: `With the dropping of your guard, you fail to catch the approach of a number of spirit beasts. Just as you begin to shout out a warning, you are attacked.`,
    },
  ],
  enemyList,
  [
    {
      kind: 'text',
      text: `After traveling through the nights, you've arrived at the tavern you agreed to end the escort at.`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'smiling',
      text: `"{Sir/Ma'am} {forename}! I'm so glad to see you safe. When those beasts attacked, I could only flee to save my cargo and my employee's lives. If you had taken any longer and I'd have had to leave to continue my trade. I was wringing my hands in worry."`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'bowing',
      text: `"Its all thanks to you we made it with that route, and I cannot thank you enough. I'll be sure to sing praises about your abilities when closing my request. Thank you for your protection."`,
    },
  ],
  getNumericReward(5000, 'meridianOpening', 'Late'),
  getNumericReward(400, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  `meridianOpening`,
  1
);

const caravanQuestObservatory = createCaravanQuest(
  fallingStarObservatoryName,
  `Escort Caravan: Observatory (I)`,
  tr(
    'A fallen star has impacted imports from {location}. You are to assist in skirting the fallen star, while escorting the caravan safely.',
    { location: fallingStarObservatoryName },
  ),
  [
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'smiling',
      text: `"You must be {sir/ma'am} {forename}, correct? I'm so glad you're here. The main route is blocked off, a damned piece of the sky fell days after I passed by. I'll be relying on you to protect my goods while we take a detour."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As the days run on, you are sitting in the front carriage as night falls, nodding off slightly due to the lack of any action, you are awoken by a piercing screech.`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'worried',
      text: `"The.. There are so many... Oh great {forename}, please do something!"`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `You rush into the fray, trying to grab all of the spirit beast's attention.`,
    },
  ],
  enemyList,
  [
    {
      kind: 'text',
      text: `After traveling through the nights, you've arrived at the tavern you agreed to end the escort at.`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'smiling',
      text: `"Everyone, our hero is safe!"`,
    },
    {
      kind: 'text',
      text: `The company members all turn and rise into great jubilance.`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      text: `"I told everyone it doesn't matter if it takes a month, we will wait to hear back from you before leaving. It is my greatest honor to have been escorted by someone like yourself. Thank you for keeping not just my life safe, but my employees as well. Without them, there would be no trade business after all."`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'smiling',
      text: `"Now that you've arrived, that contract is complete. We will continue to our final destination, and I'll send word of your exempliary performance. Thank you so much."`,
    },
  ],
  getNumericReward(5200, 'meridianOpening', 'Late'),
  getNumericReward(460, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  `meridianOpening`,
  1
);

const caravanQuestLiangTiao = createCaravanQuest(
  liangTiaoVillageName,
  `Escort Caravan: Liang Tiao (I)`,
  tr(
    'A fallen star has impacted near {location}. You are to assist in skirting the fallen star, while escorting the caravan back from their supply delivery.',
    { location: liangTiaoVillageName },
  ),
  [
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'smiling',
      text: `"You must be {sir/ma'am} {forename}, correct? I'm so glad you're here. The main route is blocked off, a damned piece of the sky fell days after I passed by. I'll be relying on you to protect my goods while we take a detour."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `In the height of your diligence, you hear the sounds you were hoping not to hear. Having the convoy group together, you rush forward to incite a battle with a group of spirit beasts that were stalking the caravan.`,
    },
  ],
  enemyList,
  [
    {
      kind: 'text',
      text: `After traveling through the nights, you've arrived at the tavern you agreed to end the escort at.`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      pose: 'worried',
      text: `"{Sir/Ma'am}... Oh great cultivator, you lived! Your might is unrivaled, against that many fearsome beasts... I apologize for fleeing, but in the face of those beasts... I just couldn't muster the courage to remain behind. Please accept my apologies."`,
    },
    {
      kind: 'speech',
      character: traderI.name,
      text: `"Rest assured though, on my name, you will receive the greatest level of praise I can offer when I inform the organization of your success."`,
    },
  ],
  getNumericReward(4800, 'meridianOpening', 'Late'),
  getNumericReward(380, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  `meridianOpening`,
  1
);

const twistedQuestFeathzui = createTwistedCullingQuest(
  gaoyuPlateau,
  `After a short search following your arrival, you locate the spirit beast target. You rush forward in hopes to catch it off guard.`,
  feathzui,
  getNumericReward(3100, 'meridianOpening', 'Late'),
  getNumericReward(260, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestHoulu = createTwistedCullingQuest(
  gaoyuPlateau,
  `Without the need to search for long, you locate the spirit beast target. It's firey energy distorts and empowers as you rush forward to take it down.`,
  houlu,
  getNumericReward(3200, 'meridianOpening', 'Late'),
  getNumericReward(275, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestShanwonui = createTwistedCullingQuest(
  theAscent,
  `Agile and quick on the slopes surrounding you, the spirit beast is the one to locate you. Prepping yourself, it kicks off a cliff rushing straight at you.`,
  shanwonui,
  getNumericReward(3500, 'meridianOpening', 'Late'),
  getNumericReward(290, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestXuanBian = createTwistedCullingQuest(
  theAscent,
  `As you pass a cave entrance, a massive grotesque beast flies out narrowly missing you in its initial engagement.`,
  xuanBian,
  getNumericReward(3650, 'meridianOpening', 'Late'),
  getNumericReward(300, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestQuijian = createTwistedCullingQuest(
  starDrapedPeak,
  `As you arrive on the peak, you notice a shadow rapidly growing around you. Looking up, you notice something akin to a celestial body rushing down towards you.`,
  quijian,
  getNumericReward(3775, 'meridianOpening', 'Late'),
  getNumericReward(310, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestFuyunFloater = createTwistedCullingQuest(
  starDrapedPeak,
  `A mass of meteorite, celestial energy, and writhing animated stone limbs, your target almost seems to be awaiting your arrival.`,
  fuyun,
  getNumericReward(3700, 'meridianOpening', 'Late'),
  getNumericReward(320, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestJirouqie = createTwistedCullingQuest(
  feitengLake,
  `From the bubbling lake rises a burly beast. Cautiously taking stock of you, it quickly decides you will be it's next meal.`,
  jirouqie,
  getNumericReward(3100, 'meridianOpening', 'Late'),
  getNumericReward(260, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestTaoheti = createTwistedCullingQuest(
  feitengLake,
  `Sleek and silent, the only warning is the fluctuating qi that has yet to stabilize. The ${taoheti.name} catches your gaze and lunges, barely giving you the opportunity to defend.`,
  taoheti,
  getNumericReward(3200, 'meridianOpening', 'Late'),
  getNumericReward(240, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestYaoyu = createTwistedCullingQuest(
  boilingDepths,
  `A mouth twisted with forces unknown, and teeth sharpened beyond their realm, your spirit beast target rushes from the depths.`,
  yaoyu,
  getNumericReward(3350, 'meridianOpening', 'Late'),
  getNumericReward(245, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestKongyu = createTwistedCullingQuest(
  boilingDepths,
  `You are forced to a halt by the sudden arrival of a powerful rush of qi. Behind the wave of energy is a hardened pointed creature, rushing right at you.`,
  kongyu,
  getNumericReward(3300, 'meridianOpening', 'Late'),
  getNumericReward(255, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestShaoshang = createTwistedCullingQuest(
  bifangCraneCorpse,
  `An overwhelming mass of flames and corrupted energy rush from a crevice beneath you, as you get assailed by a massive fiery beast.`,
  shaoshang,
  getNumericReward(3500, 'meridianOpening', 'Late'),
  getNumericReward(260, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

const twistedQuestYonzhong = createTwistedCullingQuest(
  bifangCraneCorpse,
  `Analyzing your area rapidly, you notice your target, a massive distorted ${yonzhong.name} approaching you rapidly. It's size and bloat show how close it already is to detonating, a blast that must be avoided at all costs.`,
  yonzhong,
  getNumericReward(3450, 'meridianOpening', 'Late'),
  getNumericReward(275, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  1
);

export const suppliesQuestXidianMO = createCraftSupplyQuest(
  pickaxeHeadRecipe,
  xiDianOutpostName,
  `Star Collection Supplies: Xidian (I)`,
  `${xiDianOutpostName} is in a powerful position, as it lies on many of the trade routes in this section of the world. As such, it is also where we deliver and store much of our supplies to assist members with star collection operations within the region. Head there and create what our warehouse manager requests of you.`,
  [
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'smiling',
      text: `"Ah, you should be {Mr/Mrs}. {forename} correct? Glad you've arrived, we've got quite the shortage of pickaxes here. And there are even a number of members breathing down my neck demanding I get a few out immediately."`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'worried',
      text: `"But how can I relinquish reserved equipment?! They know the rules." Coughing awkwardly, she continues. "Here is the recipe, read it over and if you could get to work quickly, that would help a lot."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `With a confident sweep to reveal your results, it is made abundantly clear why you were sent for this task. Within your cauldron are a number of pristine pickaxe heads, sturdy and with no loss of materials.`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'smiling',
      text: `"Ah! You're a hero! I was worried I'd only be able to satisfy one or two of those lousy complainers, but this is perfect! I have plenty now to stall for the next large shipment from the sect."`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'offering',
      text: `"As written in the request, here is your reward. Additionally, I have a few of these bits I received from those fools trying to 'win me over'. Everyone needs them, but you've done me a huge favor, so you can take them."`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      text: `"Also, if I need more materials, I hope you accept it then as well."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `As the process comes to a close, you reveal a satisfied look as you open your cauldron to reveal completed pickaxe heads.`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'smiling',
      text: `"Great, I'll take these and get our worksman to affix them to their handles. Here is your reward, I apologize for not seeing you out, I must get back to appeasing those fools demanding supplies. Thank you for your help."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `An explosive sound and the overbearing smell of burning materials fills your nose, as you open the cauldron to reveal nothing but ash and slag.`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'worried',
      text: `"A failure...? This couldn't come at a worse time! I must go, my absence is going to drive those self centered jerks up a wall, and this result won't help. I'll send a letter informing the guild of the failure. You may leave at your leisure."`,
    },
  ],
  getNumericReward(1300, 'meridianOpening', 'Late'),
  getNumericReward(120, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  10,
  [],
  1
);

const suppliesQuestCrystalShore = createCraftSupplyQuest(
  recuperationPillRecipeMeridianOpening,
  crystalShoreName,
  `Refugee Relief: Crystal Shore (I)`,
  `Due to it's location and the friendliness of the people surrounding the ${crystalShoreName}, many people travel along the roads from devastation and end up there. ${yufuChenName} has requested we get involved, given the cause of their refugee status. You are to travel to the ${crystalShoreName} and fulfill her request upon arrival.`,
  [
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'smiling',
      text: `"Oh, what a surprise, a familiar face. I won't stand on ceremony then. We've got a bit of an influx of people here, displaced by a fallen star. Some are injured, and while we can house them for now, we can't keep them here. I asked for someone to be sent who can make recuperation pills to get them back on their feet."`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      text: `"At the very least, I can warrant increasing their stay if they do some labor to help out, but those that are injured aren't worth much as is."`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'weary',
      text: `"Anyway, I apologize, I've taken up much of your time. I'll return when you complete your duties."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `With the deep scent of medicinal aroma wafting around, you open the lid of your cauldron to reveal a sizable pile of recuperation pills.`,
    },
    {
      kind: 'text',
      text: `Setting them aside, you redouble your efforts and make a few more batches with the remaining ingredients.`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'smiling',
      text: `"Hello, {forename}? It has been a while, how is your progress...?" Yufu Chen stops when she notices your amassed pills, before continuing.`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'smiling',
      text: `"This... this far surpasses what we needed! You managed this with just the ingredients we gave you? Now it feels like the reward we posted simply isn't enough..."`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'thoughtful',
      text: `Thinking to herself for a moment, she opens her mouth again to say, "Actually. I've heard mention that those of your organization are very moved by parts or remains of the beasts near fallen stars. I collected a few from the refugees while curious, I hope this will suffice?"`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'offering',
      text: `As she reaches forward to hand you your reward, she also continues by saying, "Thank you {forename}, at least I don't need to rush them out now."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `Opening your cauldron to a burst of steam, you are satisfied to find that it has a medicinal odor. You continue your refining and make a couple more satisfactory batches before calling for Yufu Chen.`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'smiling',
      text: `"{forename}, you called? Ah, I see you've completed the pills, this should help cover the majority of injured refugees! Thank you for your assistance. It was weighing heavily on me, thinking about having to send them off like that."`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'smiling',
      text: `"I'll send word back that you've succeeded. Thank you again."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `With a low rumble and an acrid smell, you open your cauldron to find nothing but ash, a total failure to condense.`,
    },
    {
      kind: 'text',
      text: `With nothing left to refine with, you send word of your results to Yufu Chen.`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'weary',
      text: `"Not a single successful craft...? I see, don't be too hard on yourself. This is just how it must go sometimes. I'll handle the paperwork, and I must get back to handling the refugees, take care on your leave {forename}."`,
    },
  ],
  getNumericReward(1050, 'meridianOpening', 'Late'),
  getNumericReward(145, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  5,
  [],
  1
);

const suppliesQuestLiangTiao = createCraftSupplyQuest(
  flyingShipCoreRecipe,
  liangTiaoVillageName,
  `Request for Aid: Liang Tiao Village (I)`,
  `One of our more prolific trade partners has gotten stranded nearby ${liangTiaoVillageName}. He informed us that his flying ship received damage, and it's core was overdrawn, resulting in it's operation halting. Travel to ${liangTiaoVillageName} and assist him with repairs.`,
  [
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"You're <i>finally</i> here, I've been stranded forever. Well now that you're here, take a look at my ship's control core. I'm trying to deliver the monthly supplies from the observatory to the sect while on my route, and I can't be held up much longer."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `After delicately reinscribing the core, you place it back into it's housing and the ship roars back to life.`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'startled',
      text: `"I... I've never see it output this much energy, how have you done this!?"`,
    },
    {
      kind: `speech`,
      character: traderIV.name,
      text: `"I have a little leeway in deciding the rewards, so I'll also hand these off to you as well. If I could I'd impart more, but the rest is reserved for the sect. Thank you for your assistance young one, I must be off. Take care."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `After some grueling work that nearly overdraws your focus, you manage to complete the reinscription of the ship's core.`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'smiling',
      text: `"Finally complete? Good. You did well, but I can't stand around wasting time, so I'll be off. I'll send word of your task completion while on route."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `With a worried shudder, you reveal the control core to have little more than incoherent scribbles on it.`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'angry',
      text: `"What kind of joke is this!? If you weren't capable then why waste my time, I'm already late as is!"`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'stern',
      text: `"Just head back, I'll request a different member, your failure will be reported. Unbelievable."`,
    },
  ],
  getNumericReward(2175, 'meridianOpening', 'Late'),
  getNumericReward(75, 'meridianOpening', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  10,
  [],
  1
);

export const rank1: Quest[] = [
  caravanQuestCrystalShore,
  caravanQuestObservatory,
  caravanQuestLiangTiao,
  twistedQuestFeathzui,
  twistedQuestFuyunFloater,
  twistedQuestHoulu,
  twistedQuestJirouqie,
  twistedQuestKongyu,
  twistedQuestQuijian,
  twistedQuestShanwonui,
  twistedQuestShaoshang,
  twistedQuestTaoheti,
  twistedQuestXuanBian,
  twistedQuestYaoyu,
  twistedQuestYonzhong,
  suppliesQuestCrystalShore,
  suppliesQuestLiangTiao,
];
