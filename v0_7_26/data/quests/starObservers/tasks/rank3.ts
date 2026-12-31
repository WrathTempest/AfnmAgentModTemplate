import { Quest } from '../../../../types';
import { createCraftSupplyQuest } from '../../../../util/guildCraftQuestHelpers';
import {
  createCaravanQuest,
  createTwistedCullingQuest,
} from '../../../../util/twistedQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { twisted } from '../../../../util/twisted';
import { tr } from '../../../../util/translation';
import { diaoShuName, yufuChenName } from '../../../characters/characterNames';
import { genericGuard } from '../../../characters/genericGuard';
import { storehouseManager } from '../../../characters/storehouseManager';
import { traderIV } from '../../../characters/traders/traderIV';
import { pulseHealPillMap } from '../../../items/pills/combatPills/pulseHealPill';
import { flyingShipCoreRecipeCF } from '../../../items/recipes/misc/flyingShipCoreRecipe';
import { formationReplacementPartRecipeCF } from '../../../items/recipes/misc/formationReplacementPartRecipe';
import { pickaxeHeadRecipeCF } from '../../../items/recipes/misc/packaxeHeadRecipe';
import { pulseHealPillRecipeIV } from '../../../items/recipes/pill/pulseHealPillRecipe';
import { recuperationPillRecipeIV } from '../../../items/recipes/pill/recuperationPillRecipe';
import { twistedRemnant } from '../../../items/tokens/twistedRemnant';
import { wastelandNodes } from '../../../locations/coreFormation/northernWastes';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  jiaoRestStopName,
  liangTiaoVillageName,
  researchCampName,
  shenHendaCityName,
  starObserversName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { dunlong } from '../../../monsters/coreFormation/dunLong';
import { lingfeng } from '../../../monsters/coreFormation/lingfeng';
import { shamen } from '../../../monsters/coreFormation/shamen';
import { shashe } from '../../../monsters/coreFormation/shashe';
import { xiezi } from '../../../monsters/coreFormation/xiezi';
import { zhiyan } from '../../../monsters/coreFormation/zhiyan';

export const cfEnemies = [xiezi, shamen, shashe, dunlong, lingfeng, zhiyan];
const enemyList = cfEnemies.filter((e) => e.realm === 'coreFormation').map(twisted);

const caravanQuestCrystalShore = createCaravanQuest(
  crystalShoreName,
  'Escort Trade Caravan: Crystal Shore (III)',
  tr(
    'A fallen star has impacted imports from {location}. You are to travel there and assist in skirting the fallen star, while escorting the caravan safely.',
    { location: crystalShoreName },
  ),
  [
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"You must be {sir/ma'am} {forename}, correct? The main route is blocked off, a piece of the sky fell days after I passed by. I'll be relying on you to protect my goods while we take a detour."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As you follow along with the caravan, your senses are kept sharp, and you inspect all discrepancies as you approach. The journey seems uneventful until a group of spirit beasts attack unexpectedly.`,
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
      character: traderIV.name,
      pose: 'bowing',
      text: `"Thanks to your protection, we made it through safely. I will make sure your deeds are known to the organization."`,
    },
  ],
  getNumericReward(5000, 'coreFormation', 'Late'),
  getNumericReward(400, 'coreFormation', 'Late'),
  1,
  starObserversName,
  `coreFormation`,
  3
);

const caravanQuestObservatory = createCaravanQuest(
  fallingStarObservatoryName,
  `Escort Trade Caravan: Observatory (III)`,
  tr(
    'A fallen star has impacted imports from {location}. You are to assist in skirting the fallen star, while escorting the caravan safely.',
    { location: fallingStarObservatoryName },
  ),
  [
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"You must be {sir/ma'am} {forename}, correct? The main route is blocked off, a piece of the sky fell days after I passed by. I'll be relying on you to protect my goods while we take a detour."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As the days run on, you are sitting in the front carriage as night falls, nodding off slightly due to the lack of any action, you are awoken by a piercing screech. Spirit beasts attack and you rush into the fray.`,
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
      character: traderIV.name,
      pose: 'bowing',
      text: `"Your bravery ensured our safety. Thank you for your protection."`,
    },
  ],
  getNumericReward(5200, 'coreFormation', 'Late'),
  getNumericReward(460, 'coreFormation', 'Late'),
  1,
  starObserversName,
  `coreFormation`,
  3
);

const caravanQuestLiangTiao = createCaravanQuest(
  liangTiaoVillageName,
  `Escort Trade Caravan: Liang Tiao (III)`,
  tr(
    'A fallen star has impacted near {location}. You are to assist in skirting the fallen star, while escorting the caravan back from their supply delivery.',
    { location: liangTiaoVillageName },
  ),
  [
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"You must be {sir/ma'am} {forename}, correct? The main route is blocked off, a piece of the sky fell days after I passed by. I'll be relying on you to protect my goods while we take a detour."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `In the height of your diligence, you hear the sounds you were hoping not to hear. You rush forward to incite a battle with a group of spirit beasts that were stalking the caravan.`,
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
      character: traderIV.name,
      pose: 'bowing',
      text: `"Your might is unrivaled, against that many fearsome beasts. I will make sure your deeds are known to the organization."`,
    },
  ],
  getNumericReward(4800, 'coreFormation', 'Late'),
  getNumericReward(380, 'coreFormation', 'Late'),
  1,
  starObserversName,
  `coreFormation`,
  3
);

const caravanQuestRestStop = createCaravanQuest(
  jiaoRestStopName,
  `Escort Trade Caravan: Rest Stop (III)`,
  tr(
    'A fallen star has impacted near {location}. You are to assist in skirting the fallen star, while escorting the caravan back from their supply delivery.',
    { location: jiaoRestStopName },
  ),
  [
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"You must be {sir/ma'am} {forename}? Fierce Core Formation beasts are expected to be a plenty, especially since that damned star fell blocking the normal route. We will be in your debt if we make it through safely."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As you're resting within one of the caravans, you pick up the distinct wild qi fluctuations of spirit beasts. The caravan has been surrounded before you noticed. You rush forward grabbing as many beast's attention as you can while giving the caravan time to flee.`,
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
      character: traderIV.name,
      pose: 'bowing',
      text: `"Your strength and quick thinking saved us all. I will make sure your deeds are known to the organization. Thank you for your protection."`,
    },
  ],
  getNumericReward(4950, 'coreFormation', 'Late'),
  getNumericReward(380, 'coreFormation', 'Late'),
  1,
  starObserversName,
  `coreFormation`,
  3
);

const caravanQuestResearchCamp = createCaravanQuest(
  researchCampName,
  'Escort Trade Caravan: Research Camp (III)',
  tr(
    'A fallen star has impacted near {location}. You are to assist in skirting the fallen star, while escorting the caravan back from their supply delivery.',
    { location: researchCampName },
  ),
  [
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'bowing',
      text: `"You must be {sir/ma'am} {forename}? Thank you for coming. As we travel, we must stay vigilant as we proceed back to Shen Henda. If any of the nearby beasts get contaminated and attack, we may have to abandon the caravan."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `Taking advantage of the 'safe' portion of the trip, you begin resting in one of the caravan carts. As time passes, your hopes are dashed as you realize the worst case has appeared over the wasteland dunes ahead. You exit the cart to prepare for charge the beasts and buy time for the caravan and it's members.`,
    },
  ],
  enemyList,
  [
    {
      kind: 'text',
      text: `After the fierce combat, you clean yourself up before starting the journey towards Shen Henda, and ensuring the caravan made it safely.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'startled',
      text: `"I nearly jumped out of my pants when that horde appeared on the horizon. Had you not so bravely charged out, I'm not sure I would've held it together and gotten everyone out of their safely... Your job is beyond complete, I'll pass on word of your stellar bravery and strength."`,
    },
  ],
  getNumericReward(5150, 'coreFormation', 'Late'),
  getNumericReward(210, 'coreFormation', 'Late'),
  1,
  starObserversName,
  `coreFormation`,
  3
);

const earlyWaste = wastelandNodes
  .filter((e) => e.realmProgress === 'Early');

const midWaste = wastelandNodes
  .filter((e) => e.realmProgress === 'Middle');

const lateWaste = wastelandNodes
  .filter((e) => e.realmProgress === 'Late');

const getWastelandLocation = (
  locations: typeof wastelandNodes,
  index: number,
  realmProgress: 'Early' | 'Middle' | 'Late',
) => {
  if (locations.length === 0) {
    throw new Error(`No ${realmProgress} Northern Wastes locations are available for rank 3 quests.`);
  }

  return locations[index % locations.length];
};

const twistedQuestXiezi = createTwistedCullingQuest(
  getWastelandLocation(earlyWaste, 3, 'Early'),
  `Your prowling of the wasteland sands has netted you your reward. Just ahead lays your target, still unaware of your approach.`,
  xiezi,
  getNumericReward(3100, 'coreFormation', 'Late'),
  getNumericReward(260, 'coreFormation', 'Late'),
  1,
  starObserversName,
  3
);

const twistedQuestShamen = createTwistedCullingQuest(
  getWastelandLocation(earlyWaste, 1, 'Early'),
  `As you travel through the wastes, you come to a stop hastily. Ahead of you is a towering mass of sandstone. It roars mindlessly before its hulking frame advances toward you.`,
  shamen,
  getNumericReward(3150, 'coreFormation', 'Late'),
  getNumericReward(255, 'coreFormation', 'Late'),
  1,
  starObserversName,
  3
);

const twistedQuestShashe = createTwistedCullingQuest(
  getWastelandLocation(midWaste, 0, 'Middle'),
  `Sneaky lightly across the sands, you finally find your target. Half buried in the sand is the enlarged body of a snake beast, slowly eating the remains of some unlucky soul.`,
  shashe,
  getNumericReward(3300, 'coreFormation', 'Late'),
  getNumericReward(270, 'coreFormation', 'Late'),
  1,
  starObserversName,
  3
);

const twistedQuestDunlong = createTwistedCullingQuest(
  getWastelandLocation(midWaste, 1, 'Middle'),
  `In a brief lapse of attentiveness, out of the sand springs a long snake beast, pulsing with tainted energies and emanating primal rage.`,
  dunlong,
  getNumericReward(3350, 'coreFormation', 'Late'),
  getNumericReward(265, 'coreFormation', 'Late'),
  1,
  starObserversName,
  3
);

const twistedQuestLingfeng = createTwistedCullingQuest(
  getWastelandLocation(lateWaste, 0, 'Late'),
  `As you take a step forward in the sands, a pincer flashes forth, narrowly missing you. Dripping with poison and an otherworldly pressure, your target has found you first.`,
  lingfeng,
  getNumericReward(3500, 'coreFormation', 'Late'),
  getNumericReward(280, 'coreFormation', 'Late'),
  1,
  starObserversName,
  3
);

const twistedQuestZhiyan = createTwistedCullingQuest(
  getWastelandLocation(lateWaste, 1, 'Late'),
  `Through the shimmering waves of light reflecting off the sand, you suddenly sense a deadly threat encompass you. Jumping back you narrowly avoid an attack from a burning arm.`,
  zhiyan,
  getNumericReward(3550, 'coreFormation', 'Late'),
  getNumericReward(275, 'coreFormation', 'Late'),
  1,
  starObserversName,
  3
);

export const suppliesQuestXidianCF = createCraftSupplyQuest(
  pickaxeHeadRecipeCF,
  xiDianOutpostName,
  `Star Collection Supplies: Xidian (III)`,
  `${xiDianOutpostName} is in a powerful position, as it lies on many of the trade routes in this section of the world. As such, it is also where we deliver and store much of our supplies to assist members with star collection operations within the region. Head there and create what our warehouse manager requests of you.`,
  [
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'smiling',
      text: `"Venerate {forename} I am so glad you're here. We've got quite the shortage of pickaxes and those overbearing members are breathing down my neck demanding I get a few out immediately."`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'worried',
      text: `"I keep repeating myself, and they know the rules and they still act like children." Coughing awkwardly, she continues. "Here is the recipe, read it over and if you could get to work quickly, that would help a lot."`,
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
      text: `"You exceede expectations! I was worried I'd only be able to satisfy one or two of those lousy complainers, but this is perfect! I have plenty now to stall for the next large shipment from the sect."`,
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
      text: `"Also, if I make another request, I hope you're the one to accept it then as well."`,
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
      text: `"Great, I'll take these and get our worksman to affix them to their handles, and here is your reward. Your honored self may return at any time, thank you for your help."`,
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
      text: `"A failure...? No! This couldn't come at a worse time! I'll send a letter informing the guild of the failure, in the meantime I have to somehow placate these entitled fools. Forgive me for not seeing you out."`,
    },
  ],
  getNumericReward(1300, 'coreFormation', 'Late'),
  getNumericReward(120, 'coreFormation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  10,
  [
    {
      kind: 'text',
      text: `Lacking any explosive noises or dramatic shaking, the cauldron slowly cools down while you open the lid. Countless pickaxe heads, more than the recipe depicted even possible.`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'startled',
      text: `"This... How have you achieved this!? With what I'd given you I should at most be able to last until our next shipment... But with this, we don't need to pay such costs to get more resources here!"`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'startled',
      text: `"Venerable {forename}, I am dumbfounded. Your abilities are unmatched, so If I can be so selfish, if I post another request please do accept and help me out again."`,
    },
    {
      kind: 'speech',
      character: storehouseManager.name,
      text: `"Additionally, we previously could not afford being so liberal with our funds. But with this result, I will be increasing your reward. Ah, and here are some items some of those fools tried to 'persuade' me with. I know they are quite useful to guild members."`,
    },
  ],
  3
);

const suppliesQuestCrystalShore = createCraftSupplyQuest(
  recuperationPillRecipeIV,
  crystalShoreName,
  `Refugee Relief: Crystal Shore (III)`,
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
  getNumericReward(1050, 'coreFormation', 'Late'),
  getNumericReward(145, 'coreFormation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  5,
  [
    {
      kind: 'text',
      text: `As the cauldron opens, you find barely any empty space at all. A result filled to the brim. You quickly call over ${yufuChenName} to share your results.`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'weary',
      text: `"This... I must apologize, we really cannot thank you enough. With this result, there should be no problem helping them back on their feet."`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'thoughtful',
      text: `"Actually. I've heard mention that those of your organization are very moved by parts or remains of the beasts near fallen stars. I collected a few from the refugees while curious, I hope this will suffice?"`,
    },
    {
      kind: 'speech',
      character: yufuChenName,
      pose: 'smiling',
      text: `"Thank you for still assisting little people like us {forename}. I'll send word of your success immediately."`,
    },
  ],
  3
);

const suppliesQuestLiangTiao = createCraftSupplyQuest(
  flyingShipCoreRecipeCF,
  liangTiaoVillageName,
  `Request for Aid: Liang Tiao Village (III)`,
  `One of our more prolific trade partners has gotten stranded nearby ${liangTiaoVillageName}. He informed us that his flying ship received damage, and it's core was overdrawn, resulting in it's operation halting. Travel to ${liangTiaoVillageName} and assist him with repairs.`,
  [
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"You're here then. Good. I've been stranded forever. Well now that you're here, take a look at my ship's control core. I'm trying to deliver the monthly supplies from the observatory to the sect while on my route, and I can't be held up much longer."`,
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
      text: `"I have a little leeway in deciding the rewards, so I'll also hand these off to you as well. If I could I'd impart more, but the rest is reserved for the sect. Thank you for your assistance young venerate, I must be off. Take care."`,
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
      text: `"Complete? Good. You did well, so I'll be off. I'll send word of your task completion while on route."`,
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
  getNumericReward(2175, 'coreFormation', 'Late'),
  getNumericReward(75, 'coreFormation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  10,
  [
    {
      kind: 'text',
      text: `With nonstop smooth and flawless accuracy, you finish reinscribing over the orb. It's <i>far</i> different to before. Placing it within the housing, not only does the ship's runes rapidly inflate with power, but a barrier automatically erects around the ship as well.`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'startled',
      text: `"You did this with just inscriptions on the core...? This is unbelievable, and well above the request specifications!"`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'startled',
      text: `"I... I just simply can't believe this. I have no leeway in the request rewards, it comes from higher up, so-" The man pauses before falling into his thoughts.`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'worried',
      text: `"No, wait... It's a little dirty, but I'll report some goods to have been damaged and lost. If you keep this secret, so shall I. I've touted these goods for long enough to know their worth to guild members like yourself. I can't do much more than this, but I hope it is enough."`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"This incident slowed me down, so I must be going. Thank you again!"`,
    },
  ],
  3
);

const suppliesQuestRestStop = createCraftSupplyQuest(
  formationReplacementPartRecipeCF,
  jiaoRestStopName,
  `Formation Maintenance: Jiao Rest Stop (III)`,
  `Large scale transportation formations are prohibited for the vast majority of people within ${shenHendaCityName}. As such, many of our suppliers and personal merchants acquire materials and head south to ${jiaoRestStopName}. The high level of traffic through the teleportation formation there has it in constant need of repair. Head there, and create the component needed to make it functional once more.`,
  [
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'bowing',
      text: `"Welcome, you must be the honored Astral Gatherer assigned for this task? As explained on our request, we are in need of inscribed replacement parts for the transportation formation. We are humbly in your care {forename}."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `With surgical delicacy you finish your inscription of the formation parts, without a blemish or error to be found, you present your result to the guard.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'startled',
      text: `"This is incredible, we usually don't get masters of the art accepting this quest, I haven't seen such a stunning result in years. This should last much longer than usual, as thanks I'd like to give you these as well. I've heard they are useful to those in the organization."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `After careful, slow, and delicate inscriptions, the formation part is completed. You wrap it up and bring it to the guard.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'smiling',
      text: `"Complete? Excellent. I will quickly bring this to be slotted into the formation, many thanks for your assistance. I will send word of the request's completion."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `With a slip of your hand, the inscription is marred, breaking many essential connections. The part is ruined. Collecting your things, you make your way to the guard to inform him of your failure.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      text: `"A failure? Well, that's a shame. We luckily have spares, so it wasn't an emergency repair, but this still is a problem. You're dismissed, I'll send a new request for a different formation expert."`,
    },
  ],
  getNumericReward(1855, 'coreFormation', 'Late'),
  getNumericReward(213, 'coreFormation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  10,
  [
    {
      kind: 'text',
      text: `With a final dab, the result glows without a source. It seems to be pulling energy from the world minutely to continue powering itself.`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'startled',
      text: `"Never in all my years posted here have I see a piece so beautiful and perfect. Let alone masters, we have never gotten someone who has reached such a pinnacle to come to assist us in this."`,
    },
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'smiling',
      text: `"I'll immediately send word of your breathtaking results. Additionally, it may not be much to someone of your calibre, but take these as well. I previously thought these may hold some value were you to do well, but seeing this I'm not as confident!"`,
    },
  ],
  3
);

const suppliesQuestResearchCamp = createCraftSupplyQuest(
  pulseHealPillRecipeIV,
  researchCampName,
  `Investment Exchange: Research Camp (III)`,
  `The research camp within the wastelands north of ${shenHendaCityName} has sent reports of constant fallen star occurences all throughout the wastes. We have brokered a deal to send an alchemist to create pills for them, in exchange for materials they may gather from them. Head there and create whatever they need.`,
  [
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"If it isn't {forename}! Who would've thought you were the alchemist we sent for from the Star Observers!"`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      text: `"Let's jump right into it then. Us researchers don't need much, but our work is dangerous and injuries happen often. We need you to refine some ${pulseHealPillMap.coreFormation.name} for us. It will greatly mitigate risk to life, and speed up our work."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `The medicinal smell cannot be contained within, and the heat is perfect at the apex of your craft. Finishing up, you open a cauldron to reveal a stack of perfect pills.`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"This is perfect! I'd like to see a beast try and kill one of us, even if we let them with these on hand!"`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      text: `"It's a bit embarassing to get this kind of result for the offer we made. How about this, I'll pass you some of these. We have an excess here, so it doesn't hurt much to part with them. I've heard they are valuable for you however."`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"Thank you so much for your assistance {forename}. I'll pass word of your success, and strongly suggest this partnership continues."`,
    },
  ],
  [
    {
      kind: `text`,
      text: `As you finish the craft, the smell of the results already invigorate you. Calling over ${diaoShuName}, she inspects the pills.`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"Perfect, these are excellent results. I'll hurry and distribute these to the researchers. Thank you so much for the assistance {forename}."`,
    },
  ],
  [
    {
      kind: 'text',
      text: `A low rumble and an ever increase burning smell brokers no hope for results. Opening the lid, you find nothing but ash.`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'thoughtful',
      text: `"Hmm. For now we shall send the supplies agreed upon, but don't hold it against us, as we will send in a new request shortly to get our end."`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'smiling',
      text: `"Regardless, it's been a pleasure to see you again {forename}, thank you for trying."`,
    },
  ],
  getNumericReward(1940, 'coreFormation', 'Late'),
  getNumericReward(221, 'coreFormation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  15,
  [
    {
      kind: 'text',
      text: `Following an unorthodox style, you finally reach the fusing stage and condense the pills. Revealing the results to ${diaoShuName}, she reels in shock.`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'startled',
      text: `"Pills of this level... I hardly have seen any in all my years! This... this is far to precious. How can this compare to what we provide your guild?"`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      text: `"Even if this is a favor between friends, I can't repay this! Wait... I <i>DO</i> have quite a stockpile of twisted beast parts. Will that suffice?"`,
    },
    {
      kind: 'speech',
      character: diaoShuName,
      pose: 'thoughtful',
      text: `"To me, this still doesn't compare, but if it is valuable to you, I will gladly let you have a chunk of our reserves here. Thank you so much {forename}. This will surely protect many lives."`,
    },
  ],
  3
);

export const rank3: Quest[] = [
  caravanQuestCrystalShore,
  caravanQuestLiangTiao,
  caravanQuestObservatory,
  caravanQuestResearchCamp,
  caravanQuestRestStop,
  twistedQuestDunlong,
  twistedQuestLingfeng,
  twistedQuestShamen,
  twistedQuestShashe,
  twistedQuestXiezi,
  twistedQuestZhiyan,
  suppliesQuestCrystalShore,
  suppliesQuestLiangTiao,
  suppliesQuestRestStop,
  suppliesQuestResearchCamp,
];
