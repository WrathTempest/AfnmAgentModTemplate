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
import { genericGuard } from '../../../characters/genericGuard';
import { storehouseManager } from '../../../characters/storehouseManager';
import { traderIII } from '../../../characters/traders/traderIII';
import { traderIV } from '../../../characters/traders/traderIV';
import { flyingShipCoreRecipeQC } from '../../../items/recipes/misc/flyingShipCoreRecipe';
import { formationReplacementPartRecipe } from '../../../items/recipes/misc/formationReplacementPartRecipe';
import { pickaxeHeadRecipeQC } from '../../../items/recipes/misc/packaxeHeadRecipe';
import { recuperationPillRecipeIII } from '../../../items/recipes/pill/recuperationPillRecipe';
import { twistedRemnant } from '../../../items/tokens/twistedRemnant';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  jiaoRestStopName,
  liangTiaoVillageName,
  shenHendaCityName,
  starObserversName,
  xiDianOutpostName,
} from '../../../locations/locationNames';
import { bonePile } from '../../../locations/qiCondensation/bonePile';
import { jingdiRise } from '../../../locations/qiCondensation/jingdiRise';
import { jingdiRoost } from '../../../locations/qiCondensation/jingdiRoost';
import { mountainviewPass } from '../../../locations/qiCondensation/mountainViewPass';
import { northernRoad } from '../../../locations/qiCondensation/northernRoad';
import { shanluFoothills } from '../../../locations/qiCondensation/shanluFoothills';
import { sinnersPit } from '../../../locations/qiCondensation/sinnersPit';
import { valleyOfHungrySouls } from '../../../locations/qiCondensation/valleyOfHungrySouls';
import { awakenedBoulder } from '../../../monsters/qiCondensation/awakenedBoulder';
import { caojing } from '../../../monsters/qiCondensation/caojing';
import { degui } from '../../../monsters/qiCondensation/degui';
import { empoweredGuimancer } from '../../../monsters/qiCondensation/empoweredGuimancer';
import { geziKite } from '../../../monsters/qiCondensation/geziKite';
import { hucao } from '../../../monsters/qiCondensation/hucao';
import { keshu } from '../../../monsters/qiCondensation/keshu';
import { linghunTorchbearer } from '../../../monsters/qiCondensation/linghunTorchbearer';
import { maLingzhu } from '../../../monsters/qiCondensation/malingzhu';
import { maLingzhuLord } from '../../../monsters/qiCondensation/malingzhuLord';
import { nuyaoSpellsinger } from '../../../monsters/qiCondensation/nuyaoSpellsinger';
import { shougezhe } from '../../../monsters/qiCondensation/shougezhe';
import { siwangZhiling } from '../../../monsters/qiCondensation/siwangZhiling';
import { soulHoarder } from '../../../monsters/qiCondensation/soulHoarder';
import { yingKite } from '../../../monsters/qiCondensation/yingKite';
import { yingshenWindcaller } from '../../../monsters/qiCondensation/yingshenWindcaller';

const qcEnemies = [
  awakenedBoulder,
  geziKite,
  keshu,
  maLingzhu,
  maLingzhuLord,
  hucao,
  caojing,
  yingKite,
  nuyaoSpellsinger,
  yingshenWindcaller,
  degui,
  soulHoarder,
  siwangZhiling,
  linghunTorchbearer,
  empoweredGuimancer,
  shougezhe,
];
const enemyList = qcEnemies.filter((e) => e.realm === 'qiCondensation').map(twisted);

const caravanQuestCrystalShore = createCaravanQuest(
  crystalShoreName,
  'Escort Trade Caravan: Crystal Shore (II)',
  tr(
    'A fallen star has impacted imports from {location}. You are to travel there and assist in skirting the fallen star, while escorting the caravan safely.',
    { location: crystalShoreName },
  ),
  [
    {
      kind: 'speech',
      character: traderIII.name,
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
      character: traderIII.name,
      pose: 'smiling',
      text: `"{Sir/Ma'am} {forename}! I'm so glad to see you safe. When those beasts attacked, I could only flee to save my cargo and my employee's lives. If you had taken any longer and I'd have had to leave to continue my trade. I was wringing my hands in worry."`,
    },
    {
      kind: 'speech',
      character: traderIII.name,
      pose: 'bowing',
      text: `"Its all thanks to you we made it with that route, and I cannot thank you enough. I'll be sure to sing praises about your abilities when closing my request. Thank you for your protection."`,
    },
  ],
  getNumericReward(5000, 'qiCondensation', 'Late'),
  getNumericReward(400, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  `qiCondensation`,
  2
);

const caravanQuestObservatory = createCaravanQuest(
  fallingStarObservatoryName,
  `Escort Trade Caravan: Observatory (II)`,
  tr(
    'A fallen star has impacted imports from {location}. You are to assist in skirting the fallen star, while escorting the caravan safely.',
    { location: fallingStarObservatoryName },
  ),
  [
    {
      kind: 'speech',
      character: traderIII.name,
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
      character: traderIII.name,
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
      character: traderIII.name,
      pose: 'smiling',
      text: `"Everyone, our hero is safe!"`,
    },
    {
      kind: 'text',
      text: `The company members all turn and rise into great jubilance.`,
    },
    {
      kind: 'speech',
      character: traderIII.name,
      text: `"I told everyone it doesn't matter if it takes a month, we will wait to hear back from you before leaving. It is my greatest honor to have been escorted by someone like yourself. Thank you for keeping not just my life safe, but my employees as well. Without them, there would be no trade business after all."`,
    },
    {
      kind: 'speech',
      character: traderIII.name,
      pose: 'smiling',
      text: `"Now that you've arrived, that contract is complete. We will continue to our final destination, and I'll send word of your exempliary performance. Thank you so much."`,
    },
  ],
  getNumericReward(5200, 'qiCondensation', 'Late'),
  getNumericReward(460, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  `qiCondensation`,
  2
);

const caravanQuestLiangTiao = createCaravanQuest(
  liangTiaoVillageName,
  `Escort Trade Caravan: Liang Tiao (II)`,
  tr(
    'A fallen star has impacted near {location}. You are to assist in skirting the fallen star, while escorting the caravan back from their supply delivery.',
    { location: liangTiaoVillageName },
  ),
  [
    {
      kind: 'speech',
      character: traderIII.name,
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
      character: traderIII.name,
      pose: 'worried',
      text: `"{Sir/Ma'am}... Oh great cultivator, you lived! Your might is unrivaled, against that many fearsome beasts... I apologize for fleeing, but in the face of those beasts... I just couldn't muster the courage to remain behind. Please accept my apologies."`,
    },
    {
      kind: 'speech',
      character: traderIII.name,
      text: `"Rest assured though, on my name, you will receive the greatest level of praise I can offer when I inform the organization of your success."`,
    },
  ],
  getNumericReward(4800, 'qiCondensation', 'Late'),
  getNumericReward(380, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  `qiCondensation`,
  2
);

const caravanQuestRestStop = createCaravanQuest(
  jiaoRestStopName,
  `Escort Trade Caravan: Rest Stop (II)`,
  tr(
    'A fallen star has impacted near {location}. You are to assist in skirting the fallen star, while escorting the caravan back from their supply delivery.',
    { location: jiaoRestStopName },
  ),
  [
    {
      kind: 'speech',
      character: traderIII.name,
      text: `"You must be {sir/ma'am} {forename}? Fierce Qi Condensation beasts are expected to be a plenty, especially since that damned star fell blocking the normal route. We will be in your debt if we make it through safely."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `As you're resting within one of the caravans, you pick up the distinct wild qi fluctuations of spirit beasts. Somehow, the caravan has been surrounded before you noticed. Jumping up, you rush forward grabbing as many beast's attention as you can while giving the caravan time to flee.`,
    },
  ],
  enemyList,
  [
    {
      kind: 'text',
      text: `After a fierce battle, you manage to drive off the spirit beasts, you take solace knowing you allowed the caravan to escape.`,
    },
    {
      kind: 'text',
      text: `Continuing on and traveling through the nights, you've arrived at the tavern you agreed to end the escort at.`,
    },
    {
      kind: 'speech',
      character: traderIII.name,
      pose: 'bowing',
      text: `"Your strength and quick thinking saved us all. I will make sure your deeds are known to the organization. Thank you for your protection."`,
    },
  ],
  getNumericReward(4950, 'qiCondensation', 'Late'),
  getNumericReward(380, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  `qiCondensation`,
  2
);

const twistedQuestAwakenedBoulder = createTwistedCullingQuest(
  mountainviewPass,
  `Your search within the pass finally bears fruit, as you witness a massive boulder sprout limbs, before sending an attack your direction.`,
  awakenedBoulder,
  getNumericReward(3100, 'qiCondensation', 'Late'),
  getNumericReward(260, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestKeshu = createTwistedCullingQuest(
  mountainviewPass,
  `You hear the chittering of your target echo around you. Walking through the pass you are attacked from the side, a claw flitting out of a boulder narrowly missing your leg.`,
  keshu,
  getNumericReward(3200, 'qiCondensation', 'Late'),
  getNumericReward(270, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestMaLingzhu = createTwistedCullingQuest(
  northernRoad,
  `The thunderous sound of galloping rings out across the plain. Preparing yourself for a band of charging Ma Lingzhu, it instead is a singular beast. Your target arrives, hoping you are to be it's next meal.`,
  maLingzhu,
  getNumericReward(3250, 'qiCondensation', 'Late'),
  getNumericReward(275, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestLingzhuLord = createTwistedCullingQuest(
  northernRoad,
  `As you are flying near the Northern Road, you stop as you notice the ground below begins to quake. Off in the distance is a massive Ma Lingzhu Lord. This must be the target you are looking for.`,
  maLingzhuLord,
  getNumericReward(3300, 'qiCondensation', 'Late'),
  getNumericReward(285, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestHucao = createTwistedCullingQuest(
  shanluFoothills,
  `An almost imperceptible yip causes you to snap your head to the left, barely dodging a quick attack aimed at your ear. Now in front of you is your target, an empowered Hucao beast.`,
  hucao,
  getNumericReward(3350, 'qiCondensation', 'Late'),
  getNumericReward(295, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestCaojing = createTwistedCullingQuest(
  shanluFoothills,
  `As you travel through the foothills you are attacked by a small bush. As it blurs past you realize it's your target, the sneaky Caojing terrorizing the area.`,
  caojing,
  getNumericReward(3500, 'qiCondensation', 'Late'),
  getNumericReward(300, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestGeziKite = createTwistedCullingQuest(
  jingdiRise,
  `A Gezi Kite flies by narrowly missing swiping you with it's razor sharp claws. You prepare yourself for it's return pass.`,
  geziKite,
  getNumericReward(3550, 'qiCondensation', 'Late'),
  getNumericReward(315, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestYingKite = createTwistedCullingQuest(
  jingdiRise,
  `Your search through the Jingdi Rise bears fruit, as a Ying Kite flashes by before circling back, ready to turn you into it's next meal.`,
  yingKite,
  getNumericReward(3600, 'qiCondensation', 'Late'),
  getNumericReward(320, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestNuyaoSpellsinger = createTwistedCullingQuest(
  jingdiRoost,
  `A serene and peaceful song drifts into your ears, you slowly begin to walk slower and more absentmindedly. Without notice you've approached a Nuyao Spellsinger, just before falling into it's grasp, you slip on loose rocks breaking the trance and backpedal to prepare to eliminate your target.`,
  nuyaoSpellsinger,
  getNumericReward(3750, 'qiCondensation', 'Late'),
  getNumericReward(335, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestYingshenWindcaller = createTwistedCullingQuest(
  jingdiRoost,
  `Through the mist hanging low on the roost, you see the silhouette of a woman, which suddenly sprouts wings. As you are reeling from shock a wind blade flies forth, and you barely have time to break it's form before the figure rushes forward.`,
  yingshenWindcaller,
  getNumericReward(3800, 'qiCondensation', 'Late'),
  getNumericReward(340, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestDegui = createTwistedCullingQuest(
  valleyOfHungrySouls,
  `The mists around you begin to bear down on you further, as a massive phantom entity begins to take form ahead of you. The fluctuations are unmistakenable, this is your target.`,
  degui,
  getNumericReward(3900, 'qiCondensation', 'Late'),
  getNumericReward(355, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestSoulHoarder = createTwistedCullingQuest(
  valleyOfHungrySouls,
  `From behind ruined trees and shifting mist, ghastly echoes grow increasingly intense. A figure clad in scraps of cloth and surrounded by spiritual energies bears down on you. The energy controlled by this beast is exactly what your task depicted, and you ready yourself for battle.`,
  soulHoarder,
  getNumericReward(3950, 'qiCondensation', 'Late'),
  getNumericReward(360, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestSiwangZhiling = createTwistedCullingQuest(
  sinnersPit,
  `Spectral burning qi and the screeching howl of resentment and agony shatter the eerie silence of the pit. A massive illusory like figure rushes out of a crevice, looking to add your energies to it's own.`,
  siwangZhiling,
  getNumericReward(4000, 'qiCondensation', 'Late'),
  getNumericReward(375, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestLinghunTorchbearer = createTwistedCullingQuest(
  sinnersPit,
  `Willowing, unwordly flames spring into being just beyond your view in the mist. As the flames burn bright, an incorporeal beast coalesces holding torches that source the flames. It's form unnatural and unnerving, perfectly matching the description you've been searching for.`,
  linghunTorchbearer,
  getNumericReward(4100, 'qiCondensation', 'Late'),
  getNumericReward(380, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestEmpoweredGuimancer = createTwistedCullingQuest(
  bonePile,
  `The shrieks of regret and anger slowly fade as you approach a decrepit crypt. Within, you find a humanoid figure twisting and rending corrupt souls, almost with what appears to be joy. Shortly after you spot it, it turns its red glare unto you.`,
  empoweredGuimancer,
  getNumericReward(4250, 'qiCondensation', 'Late'),
  getNumericReward(395, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

const twistedQuestShougezhe = createTwistedCullingQuest(
  bonePile,
  `A putrid, horrifying amalgamation of the resentment and hatred within these pits suddenly assaults you. These feelings are the precursor signs warned within your task, the creature you're hunting found you first.`,
  shougezhe,
  getNumericReward(4300, 'qiCondensation', 'Late'),
  getNumericReward(400, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  2
);

export const suppliesQuestXidianQC = createCraftSupplyQuest(
  pickaxeHeadRecipeQC,
  xiDianOutpostName,
  `Star Collection Supplies: Xidian (II)`,
  `${xiDianOutpostName} is in a powerful position, as it lies on many of the trade routes in this section of the world. As such, it is also where we deliver and store much of our supplies to assist members with star collection operations within the region. Head there and create what our warehouse manager requests of you.`,
  [
    {
      kind: 'speech',
      character: storehouseManager.name,
      pose: 'smiling',
      text: `"Ah, {Mr/Mrs}. {forename} am I glad you're here. We've got quite the shortage of pickaxes here. And those overbearing members are breathing down my neck demanding I get a few out immediately."`,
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
      text: `"You're a lifesaver, exceeding expectations! I was worried I'd only be able to satisfy one or two of those lousy complainers, but this is perfect! I have plenty now to stall for the next large shipment from the sect."`,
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
      text: `"A failure...? No! This couldn't come at a worse time! I'll send a letter informing the guild of the failure, in the meantime I have to somehow placate these entitled fools. Forgive me for not seeing you out."`,
    },
  ],
  getNumericReward(1300, 'qiCondensation', 'Late'),
  getNumericReward(120, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  10,
  [],
  2
);

const suppliesQuestCrystalShore = createCraftSupplyQuest(
  recuperationPillRecipeIII,
  crystalShoreName,
  `Refugee Relief: Crystal Shore (II)`,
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
  getNumericReward(1050, 'qiCondensation', 'Late'),
  getNumericReward(145, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  5,
  [],
  2
);

const suppliesQuestLiangTiao = createCraftSupplyQuest(
  flyingShipCoreRecipeQC,
  liangTiaoVillageName,
  `Request for Aid: Liang Tiao Village (II)`,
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
      text: `"Complete? Good. You did well, but I can't stand around wasting time, so I'll be off. I'll send word of your task completion while on route."`,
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
  getNumericReward(2175, 'qiCondensation', 'Late'),
  getNumericReward(75, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  10,
  [],
  2
);

const suppliesQuestRestStop = createCraftSupplyQuest(
  formationReplacementPartRecipe,
  jiaoRestStopName,
  `Formation Maintenance: Jiao Rest Stop (II)`,
  `Large scale transportation formations are prohibited for the vast majority of people within ${shenHendaCityName}. As such, many of our suppliers and personal merchants acquire materials and head south to ${jiaoRestStopName}. The high level of traffic through the teleportation formation there has it in constant need of repair. Head there, and create the component needed to make it functional once more.`,
  [
    {
      kind: 'speech',
      character: genericGuard.name,
      pose: 'bowing',
      text: `"Welcome, you must be the honored <name>Stellar Collector</name> assigned for this task? As explained on our request, we are in need of inscribed replacement parts for the transportation formation. We are humbly in your care {forename}."`,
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
  getNumericReward(1855, 'qiCondensation', 'Late'),
  getNumericReward(213, 'qiCondensation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  5,
  [],
  2
);

export const rank2: Quest[] = [
  caravanQuestCrystalShore,
  caravanQuestLiangTiao,
  caravanQuestObservatory,
  caravanQuestRestStop,
  twistedQuestAwakenedBoulder,
  twistedQuestCaojing,
  twistedQuestDegui,
  twistedQuestEmpoweredGuimancer,
  twistedQuestGeziKite,
  twistedQuestHucao,
  twistedQuestKeshu,
  twistedQuestLinghunTorchbearer,
  twistedQuestLingzhuLord,
  twistedQuestMaLingzhu,
  twistedQuestNuyaoSpellsinger,
  twistedQuestShougezhe,
  twistedQuestSiwangZhiling,
  twistedQuestSoulHoarder,
  twistedQuestYingKite,
  twistedQuestYingshenWindcaller,
  suppliesQuestCrystalShore,
  suppliesQuestLiangTiao,
  suppliesQuestRestStop,
];
