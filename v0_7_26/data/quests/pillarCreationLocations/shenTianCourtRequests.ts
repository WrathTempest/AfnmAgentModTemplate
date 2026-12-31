import { createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { randomiseReward } from '../../../util/missionHallHelpers';
import { tr } from '../../../util/translation';
import type { EventStep } from '../../../types/event';
import type { RecipeItem } from '../../../types/item';
import type { Quest } from '../../../types/quest';
import type { Realm } from '../../../types/realm';
import { reputationTierToReputation, type ReputationTier } from '../../../types/stat';
import { genericOldMan2 } from '../../characters/genericOldMan2';
import { pavilionHost } from '../../characters/pavilionHost';
import { weiGian } from '../../characters/weiGian';
import { zihanJinshu } from '../../characters/zihanJinshu';
import { marionetteHeartRecipe } from '../../items/recipes/artefact/marionetteHeartRecipe';
import { coreExpulsionLauncherRecipe } from '../../items/recipes/artefact/coreExpulsionLauncherRecipe';
import { formationAnchorPCRecipe } from '../../items/recipes/artefact/formationAnchorRecipe';
import { heavensOrreryRecipe } from '../../items/recipes/artefact/heavensOrreryRecipe';
import { heavensGuardianArrayRecipe } from '../../items/recipes/artefact/heavensGuardianArrayRecipe';
import { patternLoomNexusRecipe } from '../../items/recipes/artefact/patternLoomNexusRecipe';
import { proteanBladeRecipe } from '../../items/recipes/artefact/proteanBladeRecipe';
import { solunarSphereRecipe } from '../../items/recipes/artefact/solunarSphereRecipe';
import { stormwardPrismRecipe } from '../../items/recipes/artefact/stormwardPrismRecipe';
import { tempestbloomOrbRecipe } from '../../items/recipes/artefact/tempestbloomOrbRecipe';
import { celestialMastersRegaliaRecipe } from '../../items/recipes/clothing/celestialMastersRegaliaRecipe';
import { cloudMastersRegaliaRecipe } from '../../items/recipes/clothing/cloudMastersRegaliaRecipe';
import {
  lowerYanshiYunIslandName,
  shenTianCourtName,
  upperYanshiYunIslandName,
} from '../../locations/locationNames';
import { crownedYumao } from '../../monsters/lifeFlourishing/crownedYumao';
import { vaultbreakerLinghuang } from '../../monsters/lifeFlourishing/vaultbreakerLinghuang';
import { linghuangWeaver } from '../../monsters/pillarCreation/linghuangWeaver';
import { yumao } from '../../monsters/pillarCreation/yumao';

const createPavilionCuttingCommission = (
  name: string,
  description: string,
  hint: string,
  realm: Realm,
  introduction: string,
  conclusion: string,
  baseReward: number,
  maxReputation: ReputationTier,
): Quest => {
  const money = randomiseReward(baseReward, description);

  return {
    name,
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'event',
        hint,
        event: {
          location: shenTianCourtName,
          steps: [
            {
              kind: 'speech',
              character: pavilionHost.name,
              text: introduction,
            },
            { kind: 'stoneCutting', realm, freeCount: '1', minimumCuts: '1' },
            {
              kind: 'speech',
              character: pavilionHost.name,
              pose: 'examining',
              text: conclusion,
            },
            { kind: 'money', amount: `${money}` },
            {
              kind: 'reputation',
              amount: '2',
              name: shenTianCourtName,
              max: maxReputation,
            },
          ],
        },
      },
    ],
    rewards: [
      { kind: 'money', amount: money },
      {
        kind: 'reputation',
        amount: 2,
        name: shenTianCourtName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};

const createHouseCraftingCommission = (
  name: string,
  description: string,
  recipe: RecipeItem,
  appraiser: string,
  introduction: string,
  success: string,
  failure: string,
  baseReward: number,
  maxReputation: ReputationTier,
): Quest => {
  const money = randomiseReward(baseReward, description);
  const completionSteps = (): EventStep[] => [
    { kind: 'speech', character: appraiser, pose: 'examining', text: success },
    { kind: 'money', amount: `${money}` },
    {
      kind: 'reputation',
      amount: '2',
      name: shenTianCourtName,
      max: maxReputation,
    },
    {
      kind: 'addRecipe',
      recipe: recipe.name,
    },
  ];
  const insufficientQualitySteps = (): EventStep[] => [
    { kind: 'speech', character: appraiser, pose: 'stern', text: failure },
    // No preventQuestStepCompletion: the request is consumed on a failed
    // craft so the player cannot replay the same commission for free. The
    // House already supplied the materials; the failure speech invites the
    // player to take another commission on the next board rotation.
    { kind: 'exit' },
  ];

  return {
    name,
    description,
    category: 'requestBoard',
    steps: [
      {
        kind: 'event',
        hint: tr('Craft {item} at three-star quality or better at {location}.', {
          item: recipe.baseItem.displayName ?? recipe.baseItem.name,
          location: shenTianCourtName,
        }),
        event: {
          location: shenTianCourtName,
          steps: [
            { kind: 'speech', character: appraiser, text: introduction },
            { kind: 'clearCharacter' },
            {
              kind: 'crafting',
              recipe: recipe.name,
              sublimeCraftSkill: 4,
              perfectCraftSkill: 2,
              basicCraftSkill: 1,
              // The commission is graded against a three-star (sublime) standard,
              // so the basic/perfect/failed outcomes can never clear it and the
              // quest auto-fails. Hiding the basic craft option stops the player
              // from picking a path that locks them out of completion.
              forceSublimeCrafting: true,
              customThreshold: {
                name: 'Commission Standard',
                threshold: 3,
                steps: completionSteps(),
              },
              sublime: insufficientQualitySteps(),
              perfect: insufficientQualitySteps(),
              basic: insufficientQualitySteps(),
              failed: insufficientQualitySteps(),
            },
          ],
        },
      },
    ],
    rewards: [
      { kind: 'money', amount: money },
      {
        kind: 'reputation',
        amount: 2,
        name: shenTianCourtName,
        max: reputationTierToReputation[maxReputation],
      },
    ],
  };
};

export const pavilionCuttingCommission = createPavilionCuttingCommission(
  'Independent Appraisal',
  `The Celestial Jade Pavilion wants an independent judgement of its Pillar Creation cutting stock. Join a jade cutting session at ${shenTianCourtName}, use your usual qi-sensing abilities, and cut at least one rough stone. The Pavilion will compare your choice and the opened jade with its own assessment of the lot.`,
  'Complete a Pillar Creation jade cutting session at the Celestial Jade Pavilion.',
  'pillarCreation',
  `The pavilion host draws a curtain aside, revealing a cutting table surrounded by trays of rough jade. "Our cutters know every mark on the grading tablets. You do not. Take a place in this session and choose by appearance and whatever your qi senses reveal. I want the judgement of someone who has not learned our habits."`,
  `The pavilion host collects the cutting record and sets it beside the Pavilion's own appraisals. "Good. I have marked every stone where your judgement differed from ours. We will inspect those cuts again and correct the grade wherever the opened jade proves you right."`,
  getNumericReward(1650, 'pillarCreation', 'Late'),
  'revered',
);

export const gianCloudWeaveCommission = createHouseCraftingCommission(
  'Cloud-Weave Commission',
  `House Gian has prepared the materials for a commissioned set of Cloud Master's Regalia at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  cloudMastersRegaliaRecipe,
  weiGian.name,
  `Wei Gian points to the prepared materials on the worktable. "Keep the cloud-forming channels open through the weave. At three stars or better, House Gian will accept the regalia and pay the commission."`,
  `Wei Gian sends a narrow current through the finished weave, and cloud qi gathers along every channel. "The pattern answers cleanly. House Gian accepts the regalia and your construction record."`,
  `Wei Gian checks the result against the commission scale. "Below three stars. The house will not accept this."`,
  getNumericReward(1500, 'pillarCreation', 'Late'),
  'revered',
);

export const lowerIslandYumaoCulling = createPackQuest(
  yumao,
  lowerYanshiYunIslandName,
  `The Celestial Jade Pavilion wants to examine a jade-rich escarpment on ${lowerYanshiYunIslandName}, but a flock of six-winged Yumao nests across its only level approach. Clear the flock so a future expedition can reach the seam.`,
  'Loose feathers turn in the mist ahead, each one caught in the same circling current. Four Yumao drop from ledges above the jade-rich rock, their six wings beating hard enough to scatter chips of Paiofu Stone across the empty shelf.',
  getNumericReward(1725, 'pillarCreation', 'Late'),
  2,
  shenTianCourtName,
  'revered',
);

export const jinshuLauncherCommission = createHouseCraftingCommission(
  'Launcher Commission',
  `House Jinshu has prepared the materials for a commissioned Core Expulsion Launcher at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  coreExpulsionLauncherRecipe,
  zihanJinshu.name,
  `Zihan Jinshu points to the prepared materials on the worktable. "The extraction channels must carry bodily impurities into the firing array without fouling the housing. Three stars or better, and House Jinshu will accept the launcher."`,
  `Zihan Jinshu traces the finished extraction channel to the firing array with a steel probe. "No obstruction and no leakage into the grip. House Jinshu accepts the launcher and the construction record."`,
  `Zihan Jinshu checks the result against the commission scale. "Below three stars. The house will not accept this."`,
  getNumericReward(1800, 'pillarCreation', 'Late'),
  'revered',
);

export const linCelestialRegaliaCommission = createHouseCraftingCommission(
  'Celestial Regalia Commission',
  `House Lin has prepared the materials for a commissioned set of Celestial Master's Regalia at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  celestialMastersRegaliaRecipe,
  genericOldMan2.name,
  `The Lin steward points to the prepared materials on the worktable. "The Sunlight and Moonlight channels must answer separately when the wearer carries the corresponding qi. At three stars or better, House Lin will accept the regalia."`,
  `The Lin steward passes Sunlight and Moonlight through the finished weave in turn. Each current brightens its own channels without disturbing the other. "The two paths remain distinct. House Lin accepts the regalia and your method."`,
  `The Lin steward checks the result against the commission scale. "Below three stars. The house will not accept this."`,
  getNumericReward(1775, 'pillarCreation', 'Late'),
  'revered',
);

export const gianPatternLoomCommission = createHouseCraftingCommission(
  'Pattern Loom Commission',
  `House Gian has prepared the materials for a commissioned Pattern Loom Nexus at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  patternLoomNexusRecipe,
  weiGian.name,
  `Wei Gian indicates the prepared materials. "House Gian requires a Pattern Loom Nexus. Produce one at three stars or better, and the commission is yours."`,
  `Wei Gian inspects the finished nexus. "Good work. House Gian accepts it."`,
  `Wei Gian returns the nexus to you. "Below three stars. House Gian will not accept it."`,
  getNumericReward(1900, 'pillarCreation', 'Late'),
  'revered',
);

export const jinshuFormationAnchorCommission = createHouseCraftingCommission(
  'Formation Anchor Commission',
  `House Jinshu has prepared the materials for a commissioned Tempered Formation Core Anchor at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  formationAnchorPCRecipe,
  zihanJinshu.name,
  `Zihan Jinshu points to the prepared materials. "House Jinshu requires a Tempered Formation Core Anchor. Three stars or better."`,
  `Zihan Jinshu examines the finished anchor. "It meets our standard. House Jinshu accepts it."`,
  `Zihan Jinshu sets the anchor aside. "Below three stars. House Jinshu will not accept it."`,
  getNumericReward(1950, 'pillarCreation', 'Late'),
  'revered',
);

export const linGuardianArrayCommission = createHouseCraftingCommission(
  'Guardian Array Commission',
  `House Lin has prepared the materials for a commissioned Heaven's Guardian Array at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  heavensGuardianArrayRecipe,
  genericOldMan2.name,
  `The Lin steward gestures to the prepared materials. "House Lin requires a Heaven's Guardian Array. Produce one at three stars or better."`,
  `The Lin steward examines the finished array. "This will serve. House Lin accepts it."`,
  `The Lin steward returns the array to you. "Below three stars. House Lin will not accept it."`,
  getNumericReward(1975, 'pillarCreation', 'Late'),
  'revered',
);

export const lowerIslandLinghuangCulling = createPackQuest(
  linghuangWeaver,
  lowerYanshiYunIslandName,
  `House Gian wants to test how cloud pressure moves across a broad stone shelf on ${lowerYanshiYunIslandName}, but Linghuang Weavers have covered it with their threads. Clear the shelf for the future survey.`,
  'Fine strands flash between the natural stone pillars when you step onto the shelf. Four Linghuang Weavers pull themselves from the mist below, tightening their threads across the empty ground as they advance.',
  getNumericReward(1850, 'pillarCreation', 'Late'),
  2,
  shenTianCourtName,
  'revered',
);

export const jinshuMarionetteCommission = createHouseCraftingCommission(
  'Marionette Heart Commission',
  `House Jinshu has prepared the materials for a commissioned Marionette Heart at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  marionetteHeartRecipe,
  zihanJinshu.name,
  `Zihan Jinshu points to the prepared materials on the worktable. "The heart must relay commands across several puppets and carry its repair pulse through the entire linked array. Three stars or better, and House Jinshu will accept it."`,
  `Zihan Jinshu links the finished heart to three test puppets. All three raise one arm together, then the repair pulse runs through every frame and tightens the cracked wrist among them. "The command and repair paths both answer. House Jinshu accepts the heart."`,
  `Zihan Jinshu checks the result against the commission scale. "Below three stars. The command or repair path will fail under a full puppet array. The house will not accept this."`,
  getNumericReward(2100, 'lifeFlourishing', 'Early'),
  'exalted',
);

export const linOrreryCommission = createHouseCraftingCommission(
  'Orrery Commission',
  `House Lin has prepared the materials for a commissioned Heavens' Orrery at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  heavensOrreryRecipe,
  genericOldMan2.name,
  `The Lin steward points to the prepared materials on the worktable. "The sun and moon weights must follow the wielder's inner balance without sticking or overshooting. At three stars or better, House Lin will accept the orrery."`,
  `The Lin steward asks you to alternate Sunlight and Moonlight through the finished orrery. Its weighted rings tilt toward each change and settle without catching. "It follows the balance accurately. House Lin accepts the orrery and your calibration record."`,
  `The Lin steward checks the result against the commission scale. "Below three stars. The rings cannot be trusted to reflect a changing balance. The house will not accept this."`,
  getNumericReward(2200, 'lifeFlourishing', 'Early'),
  'exalted',
);

export const pavilionAdvancedCuttingCommission = createPavilionCuttingCommission(
  'Upper Island Control Lot',
  `The Celestial Jade Pavilion is preparing to appraise unfamiliar stone from future expeditions to ${upperYanshiYunIslandName}. Join a Life Flourishing jade cutting session at ${shenTianCourtName} and produce a control record from stock the Pavilion already understands.`,
  'Complete a Life Flourishing jade cutting session at the Celestial Jade Pavilion.',
  'lifeFlourishing',
  `The pavilion host sets a fresh ledger beside the cutting table. "Nothing from the upper island has reached this counter yet. Before it does, I need a control record made with stock we understand. Mark which stones you trust, note what your qi senses reveal, and then open your choices."`,
  `The pavilion host enters your chosen stones and their opened grades into the fresh ledger. "Now we have known stock judged by an independent hand. When the first upper-island samples arrive, we will have something honest to compare them against."`,
  getNumericReward(2250, 'lifeFlourishing', 'Early'),
  'exalted',
);

export const gianStormwardCommission = createHouseCraftingCommission(
  'Stormward Commission',
  `House Gian has prepared the materials for a commissioned Stormward Prism at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  stormwardPrismRecipe,
  weiGian.name,
  `Wei Gian points to the prepared materials on the worktable. "The inner formation must turn Sunlight into thunder and Moonlight into gale without losing either current in the facets. At three stars or better, House Gian will accept the prism."`,
  `Wei Gian feeds Sunlight and Moonlight through the finished prism in turn. Thunder gathers from the first current and gale qi brightens the channels under the second. "Both cloud aspects answer and the conversion holds. House Gian accepts the prism."`,
  `Wei Gian checks the result against the commission scale. "Below three stars. The conversion loses too much qi inside the facets. The house will not accept this."`,
  getNumericReward(2300, 'lifeFlourishing', 'Early'),
  'exalted',
);

export const gianTempestbloomCommission = createHouseCraftingCommission(
  'Tempestbloom Commission',
  `House Gian has prepared the materials for a commissioned Tempestbloom Orb at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  tempestbloomOrbRecipe,
  weiGian.name,
  `Wei Gian indicates the prepared materials. "House Gian requires a Tempestbloom Orb. Produce one at three stars or better, and the commission is yours."`,
  `Wei Gian inspects the finished orb. "Good work. House Gian accepts it."`,
  `Wei Gian returns the orb to you. "Below three stars. House Gian will not accept it."`,
  getNumericReward(2500, 'lifeFlourishing', 'Early'),
  'exalted',
);

export const jinshuProteanBladeCommission = createHouseCraftingCommission(
  'Protean Blade Commission',
  `House Jinshu has prepared the materials for a commissioned Protean Blade at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  proteanBladeRecipe,
  zihanJinshu.name,
  `Zihan Jinshu points to the prepared materials. "House Jinshu requires a Protean Blade. Three stars or better."`,
  `Zihan Jinshu examines the finished blade. "It meets our standard. House Jinshu accepts it."`,
  `Zihan Jinshu sets the blade aside. "Below three stars. House Jinshu will not accept it."`,
  getNumericReward(2600, 'lifeFlourishing', 'Early'),
  'exalted',
);

export const linSolunarSphereCommission = createHouseCraftingCommission(
  'Solunar Sphere Commission',
  `House Lin has prepared the materials for a commissioned Solunar Sphere at ${shenTianCourtName}. Produce a three-star result or better for the House to accept it.`,
  solunarSphereRecipe,
  genericOldMan2.name,
  `The Lin steward gestures to the prepared materials. "House Lin requires a Solunar Sphere. Produce one at three stars or better."`,
  `The Lin steward examines the finished sphere. "This will serve. House Lin accepts it."`,
  `The Lin steward returns the sphere to you. "Below three stars. House Lin will not accept it."`,
  getNumericReward(2550, 'lifeFlourishing', 'Early'),
  'exalted',
);

export const upperIslandLinghuangCulling = createPackQuest(
  vaultbreakerLinghuang,
  upperYanshiYunIslandName,
  `House Jinshu wants the metal sockets along a narrow passage through the ruins on ${upperYanshiYunIslandName} inspected, but Vaultbreaker Linghuang have webbed it shut. Break the cluster so a future expedition can reach the fittings.`,
  'A sheet of shining threads stretches between two ruined walls, sealing the passage from floor to broken lintel. Four Vaultbreaker Linghuang move behind it, drawing the web tighter until the stone brackets groan under the strain.',
  getNumericReward(2450, 'lifeFlourishing', 'Early'),
  2,
  shenTianCourtName,
  'exalted',
);

export const upperIslandYumaoCulling = createPackQuest(
  crownedYumao,
  upperYanshiYunIslandName,
  `House Lin wants a paired celestial survey taken from the highest clear approach to the ruins on ${upperYanshiYunIslandName}, but a flight of Crowned Yumao nests along the path. Break the flock so a future expedition can carry the instruments through.`,
  'Four Crowned Yumao perch along a ruined wall above the pale path, their wings spread wide enough to cover the empty sockets cut into the stone. They drop together when you step between the first two pillars.',
  getNumericReward(2400, 'lifeFlourishing', 'Early'),
  2,
  shenTianCourtName,
  'exalted',
);

export const shenTianPillarCreationRequests = [
  pavilionCuttingCommission,
  gianCloudWeaveCommission,
  lowerIslandYumaoCulling,
  jinshuLauncherCommission,
  linCelestialRegaliaCommission,
  gianPatternLoomCommission,
  jinshuFormationAnchorCommission,
  linGuardianArrayCommission,
  lowerIslandLinghuangCulling,
];

export const shenTianLifeFlourishingRequests = [
  pavilionAdvancedCuttingCommission,
  gianStormwardCommission,
  gianTempestbloomCommission,
  jinshuMarionetteCommission,
  jinshuProteanBladeCommission,
  linOrreryCommission,
  linSolunarSphereCommission,
  upperIslandLinghuangCulling,
  upperIslandYumaoCulling,
];
