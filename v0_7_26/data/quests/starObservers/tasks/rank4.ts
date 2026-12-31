import { GameLocation, Quest } from '../../../../types';
import { createCraftSupplyQuest } from '../../../../util/guildCraftQuestHelpers';
import { createRaidMission } from '../../../../util/combatQuestHelpers';
import { createTwistedCullingQuest } from '../../../../util/twistedQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import { diaoShuName, yufuChenName } from '../../../characters/characterNames';
import { genericGuard } from '../../../characters/genericGuard';
import { traderIV } from '../../../characters/traders/traderIV';
import { pulseHealPillMap } from '../../../items/pills/combatPills/pulseHealPill';
import { flyingShipCoreRecipePC } from '../../../items/recipes/misc/flyingShipCoreRecipe';
import { formationReplacementPartRecipePC } from '../../../items/recipes/misc/formationReplacementPartRecipe';
import { pulseHealPillRecipeV } from '../../../items/recipes/pill/pulseHealPillRecipe';
import { recuperationPillRecipeV } from '../../../items/recipes/pill/recuperationPillRecipe';
import { twistedRemnant } from '../../../items/tokens/twistedRemnant';
import {
  crystalShoreName,
  jiaoRestStopName,
  liangTiaoVillageName,
  researchCampName,
  shenHendaCityName,
  starObserversName,
  xiDianOutpostRuinsName,
} from '../../../locations/locationNames';
import { lowerYanshiYunIsland } from '../../../locations/pillarCreation/lowerYanshiYunIsland';
import { fifthMountain } from '../../../locations/sect/fifthMountain';
import { gorashi } from '../../../monsters/bodyForging/gorashi';
import { ratascar } from '../../../monsters/bodyForging/ratascar';
import { linghuangWeaver } from '../../../monsters/pillarCreation/linghuangWeaver';
import { qiciNierou } from '../../../monsters/pillarCreation/qiciNierou';
import { qitanWufeng } from '../../../monsters/pillarCreation/qitanWufeng';
import { shujingOscillator } from '../../../monsters/pillarCreation/shujingOscillator';
import { tianshanJunwang } from '../../../monsters/pillarCreation/tianshanJunwang';
import { twistedGorashi } from '../../../monsters/pillarCreation/twistedGorashi';
import { twistedRatascar } from '../../../monsters/pillarCreation/twistedRatascar';
import { yumao } from '../../../monsters/pillarCreation/yumao';

const highDemandRaidQuest = createRaidMission(
  1,
  'Our stockpiled resources have fallen to staggering low as of recent. The guild needs stars to be cleared immediately to rectify this shortage.',
  'High',
  getNumericReward(305, 'pillarCreation', 'Late'),
  getNumericReward(8220, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

const standardDemandRaidQuest = createRaidMission(
  1,
  'The guild has received word of a number of fallen stars throughout the region. These resources are highly contested, and lives are also at stake. Head out and suppress them for our team of collectors.',
  'Standard',
  getNumericReward(215, 'pillarCreation', 'Late'),
  getNumericReward(7150, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

const lowDemandRaidQuest = createRaidMission(
  1,
  "A large order has been placed. For the guild to stay ahead of demand it needs you to suppress a few fallen stars for our team of collectors. You may choose wherever it is you go but make haste. The guild and sect don't want to see dropping stockpiles for long.",
  'Low',
  getNumericReward(130, 'pillarCreation', 'Late'),
  getNumericReward(5930, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

//qici nierou, qitan wufeng, shujing oscillator, yumao, tianshan junwang, linghuang weaver

const twistedQuestQiciNierou = createTwistedCullingQuest(
  fifthMountain,
  `Following your senses you slowly make your way to a massive congealing of energy. Upon arrival you are met with a fiery and evil beast, who has just noticed you as well.`,
  qiciNierou,
  getNumericReward(3150, 'pillarCreation', 'Late'),
  getNumericReward(255, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

const twistedQuestQitanWufeng = createTwistedCullingQuest(
  fifthMountain,
  `King of the mountain, leader of the beasts. It is called many names, but with the recent influx of tainted firmament qi, it is now nothing more than a target.`,
  qitanWufeng,
  getNumericReward(3250, 'pillarCreation', 'Late'),
  getNumericReward(240, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

const twistedQuestShujingOscillator = createTwistedCullingQuest(
  lowerYanshiYunIsland,
  `A mass of pure crystallized qi and earth, this mineral beast has become far more dangerous after a star landed nearby. It is your duty to end it before it rans rampant.`,
  shujingOscillator,
  getNumericReward(3400, 'pillarCreation', 'Late'),
  getNumericReward(250, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

const twistedQuestYumao = createTwistedCullingQuest(
  lowerYanshiYunIsland,
  `As you arrive to the nest of the beast, you dive forward to your stomach, narrowly avoiding a massive wind blade flying overhead. It seems you're not welcome here.`,
  yumao,
  getNumericReward(3400, 'pillarCreation', 'Late'),
  getNumericReward(250, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

const twistedQuestTianshanJunwang = createTwistedCullingQuest(
  lowerYanshiYunIsland,
  `The closer you get the more the world weighs on you. Every step more labored than the last, it is clear that this beast must be brought down, or the damage it can rend would be unimaginable.`,
  tianshanJunwang,
  getNumericReward(3400, 'pillarCreation', 'Late'),
  getNumericReward(250, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

const twistedQuestLinghuangWeaver = createTwistedCullingQuest(
  lowerYanshiYunIsland,
  `Your approach is stalled by countless threads and cloth blocking the paths you choose. The beast seems to be prepared for your arrival and despite this being a trap, the guild's duty must be fulfilled.`,
  linghuangWeaver,
  getNumericReward(3400, 'pillarCreation', 'Late'),
  getNumericReward(250, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  4
);

//culling mission for twisted ratascar and twisted gorashi

export const twistedRatascarQuest: Quest = {
  name: `Hunt: ${twistedRatascar.name}`,
  description: `Countless novice's are mistaking these beasts for easy prey, only to be suppressed by their shocking change. As it is now, far too many ${ratascar.name} are being affected by the star's energy, their twisted bretheren must be culled.`,
  category: 'guild',
  guild: starObserversName,
  steps: [
    {
      kind: 'kill',
      hint: `Go to the ${xiDianOutpostRuinsName} and slay the ${twistedRatascar.name} ({killed} killed).`,
      enemy: twistedRatascar.name,
      amount: 5,
    },
  ],
  rewards: [
    {
      kind: 'money',
      amount: getNumericReward(3150, 'pillarCreation', 'Late'),
    },
    {
      kind: 'favour',
      amount: getNumericReward(255, 'pillarCreation', 'Late'),
    },
    {
      kind: 'approval',
      amount: 1,
      guild: starObserversName,
    },
  ],
};

export const twistedGorashiQuest: Quest = {
  name: `Hunt: ${twistedGorashi.name}`,
  description: `A foolish beast normally, ${gorashi.name} have become wild and far more dangerous since the fall of the star. Head there and thin their herd before they have a chance to do more damage.`,
  category: 'guild',
  guild: starObserversName,
  steps: [
    {
      kind: 'kill',
      hint: `Go to the ${xiDianOutpostRuinsName} and slay the ${twistedGorashi.name} ({killed} killed).`,
      enemy: twistedGorashi.name,
      amount: 5,
    },
  ],
  rewards: [
    {
      kind: 'money',
      amount: getNumericReward(3275, 'pillarCreation', 'Late'),
    },
    {
      kind: 'favour',
      amount: getNumericReward(215, 'pillarCreation', 'Late'),
    },
    {
      kind: 'approval',
      amount: 1,
      guild: starObserversName,
    },
  ],
};

//crafting mission - supplies for crystal shore, liang tiao village, jiao rest stop, research camp [medical supplies, repair tools, and fallen star cleanup tools]

const suppliesQuestCrystalShore = createCraftSupplyQuest(
  recuperationPillRecipeV,
  crystalShoreName,
  `Refugee Relief: Crystal Shore (IV)`,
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
  getNumericReward(1050, 'pillarCreation', 'Late'),
  getNumericReward(145, 'pillarCreation', 'Late'),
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
  4
);

const suppliesQuestLiangTiao = createCraftSupplyQuest(
  flyingShipCoreRecipePC,
  liangTiaoVillageName,
  `Request for Aid: Liang Tiao Village (IV)`,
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
  getNumericReward(2175, 'pillarCreation', 'Late'),
  getNumericReward(75, 'pillarCreation', 'Late'),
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
  4
);

const suppliesQuestRestStop = createCraftSupplyQuest(
  formationReplacementPartRecipePC,
  jiaoRestStopName,
  `Formation Maintenance: Jiao Rest Stop (IV)`,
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
  getNumericReward(1855, 'pillarCreation', 'Late'),
  getNumericReward(213, 'pillarCreation', 'Late'),
  1,
  starObserversName,
  twistedRemnant,
  5,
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
  4
);

const suppliesQuestResearchCamp = createCraftSupplyQuest(
  pulseHealPillRecipeV,
  researchCampName,
  `Investment Exchange: Research Camp (IV)`,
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
  getNumericReward(1940, 'pillarCreation', 'Late'),
  getNumericReward(221, 'pillarCreation', 'Late'),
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
  4
);

/**
 * Each rank 4 task board entry pairs a quest with the location it points at.
 * `location` is set for twisted culling quests so the task board can mirror the
 * location's own unlock condition (e.g. Fifth Mountain is realm > 4).
 */
export interface Rank4QuestEntry {
  quest: Quest;
  location?: GameLocation;
}

export const rank4: Rank4QuestEntry[] = [
  { quest: twistedQuestQiciNierou, location: fifthMountain },
  { quest: twistedQuestQitanWufeng, location: fifthMountain },
  { quest: twistedQuestShujingOscillator, location: lowerYanshiYunIsland },
  { quest: twistedQuestYumao, location: lowerYanshiYunIsland },
  { quest: twistedQuestTianshanJunwang, location: lowerYanshiYunIsland },
  { quest: twistedQuestLinghuangWeaver, location: lowerYanshiYunIsland },
  { quest: suppliesQuestCrystalShore },
  { quest: suppliesQuestLiangTiao },
  { quest: suppliesQuestRestStop },
  { quest: suppliesQuestResearchCamp },
  { quest: highDemandRaidQuest },
  { quest: standardDemandRaidQuest },
  { quest: lowDemandRaidQuest },
];
