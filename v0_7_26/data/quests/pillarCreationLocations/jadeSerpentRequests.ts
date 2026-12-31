import { createHuntQuest, createPackQuest } from '../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../util/getNumericReward';
import { Quest } from '../../../types';
import { serpentToken } from '../../items/tokens/serpentToken';
import {
  bloomInfestedQuarryName,
  boneCanopyName,
  jadeSerpentSectName,
  patrolRoadName,
  theJadeCreekName,
  theRuinedWatchtowerName,
} from '../../locations/locationNames';
import { jaderendStalker } from '../../monsters/pillarCreation/jaderendStalker';
import { bloomTouchedReaver } from '../../monsters/pillarCreation/bloomTouchedReaver';
import { petrifiedPickbearer } from '../../monsters/pillarCreation/petrifiedPickbearer';
import { crystalFangedSerpent } from '../../monsters/pillarCreation/crystalFangedSerpent';
import { bloomsporeRoostmoth } from '../../monsters/pillarCreation/bloomsporeRoostmoth';
import { marrowfeatherVulture } from '../../monsters/pillarCreation/marrowfeatherVulture';
import { mireburrowCrocodile } from '../../monsters/pillarCreation/mireburrowCrocodile';
import { drinkMadStag } from '../../monsters/pillarCreation/drinkMadStag';
import { latticefangStalker } from '../../monsters/lifeFlourishing/latticefangStalker';
import { chimeRibCarrionApe } from '../../monsters/lifeFlourishing/chimeRibCarrionApe';

const withSerpentTokens = (quest: Quest, count: number): Quest => {
  for (const step of quest.steps) {
    if (step.kind !== 'event') continue;
    for (const eventStep of step.event.steps) {
      if (eventStep.kind === 'combat') {
        eventStep.victory.push({
          kind: 'addItem',
          item: { name: serpentToken.name },
          amount: '' + count,
        });
      }
    }
  }
  quest.rewards.push({
    kind: 'item',
    item: { name: serpentToken.name },
    amount: count,
  });
  return quest;
};

export const jaderendStalkerPack = createPackQuest(
  jaderendStalker,
  patrolRoadName,
  `A patrol failed to check in last week, and the search party found only torn cloth and stalker tracks. A pack has settled along the ${patrolRoadName}. Thin it out before the next caravan leaves the sect.`,
  'You walk the road slowly, watching the brush. A snarl breaks from one side and the lead stalker bursts onto the path. Three more drop from the trees behind you, jade plates flashing along their flanks, and the pack closes from both ends at once.',
  getNumericReward(1500, 'pillarCreation', 'Early'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const jaderendStalkerAlpha = createHuntQuest(
  jaderendStalker,
  patrolRoadName,
  `One of the older stalkers along the ${patrolRoadName} has grown into an alpha. It has begun stalking the outer disciples, and three are already dead. End it before another patrol goes out.`,
  'You crouch at the edge of the road where the disciples were found. The wind shifts, and the alpha is already on you. Jade plates the size of a buckler cover its shoulders, its fangs are nearly the length of your forearm, and it lands in front of you in a spray of dust and broken stone.',
  getNumericReward(1500, 'pillarCreation', 'Early'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const bloomTouchedReaverPack = createPackQuest(
  bloomTouchedReaver,
  patrolRoadName,
  `A pack of bloom-touched reavers has been ambushing traders along the ${patrolRoadName}. The bloom has twisted them past any human shape, and there is no mercy for them. Clear them out.`,
  'You walk the road as a lone target. The first reaver vaults from the ditch on clawed feet, jade blade already swinging, a crown of curling horns rising from a long draconic muzzle. Three more break from the brush on the opposite side, jade plates riding their shoulders, fanged jaws parting on guttural snarls, and the pack converges on you at a run.',
  getNumericReward(1500, 'pillarCreation', 'Early'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const bloomTouchedReaverAlpha = createHuntQuest(
  bloomTouchedReaver,
  patrolRoadName,
  `One of the reavers along the ${patrolRoadName} has grown far past the rest. It has begun leading the others on coordinated strikes against traders. Cut the head from the pack.`,
  'You step out into the road and wait. The brush parts and the alpha pads out alone. Its horns curl back twice the span of any reaver you have seen, its draconic muzzle splits on a low growl that rumbles the dirt under your feet, and the jade blade in its clawed hand is twice the length it should be. It sets its stance and comes for you.',
  getNumericReward(1500, 'pillarCreation', 'Early'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const petrifiedPickbearerPack = createPackQuest(
  petrifiedPickbearer,
  bloomInfestedQuarryName,
  `The disciples surveying the ${bloomInfestedQuarryName} report that the old miners are stirring in groups now. Reduce their numbers so the survey can continue.`,
  'You pick your way over the broken jade slabs. A grinding of stone sounds behind you and you turn as four jade-sheathed miners drag themselves upright from the rubble. Their ore-picks scrape the ground as they raise them, and they shuffle forward in a tightening ring.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const petrifiedPickbearerAlpha = createHuntQuest(
  petrifiedPickbearer,
  bloomInfestedQuarryName,
  `One of the petrified miners in the ${bloomInfestedQuarryName} has grown to twice the size of its fellows. It guards the deeper passage and has killed two of our surveyors. Put it down so the work can proceed.`,
  'You enter the deeper chamber and the air goes still. A slab against the far wall shifts and the alpha unfolds from it, head scraping the ceiling, an ore-pick the length of a spear locked in both hands. Its head turns toward you with a dry grinding of stone and it advances.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const crystalFangedSerpentPack = createPackQuest(
  crystalFangedSerpent,
  bloomInfestedQuarryName,
  `A nest of crystal-fanged serpents has taken root in the rubble of the ${bloomInfestedQuarryName}. They have begun striking from the slopes at any who enter. Clear the nest.`,
  'You ease into the rubble field with your senses spread wide. Loose jade gravel skitters from one slope, then another, then a third. Four mineral-scaled bodies uncoil from the broken stone at once, heads raised level with your throat, glass fangs catching the dim light.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const crystalFangedSerpentAlpha = createHuntQuest(
  crystalFangedSerpent,
  bloomInfestedQuarryName,
  `The mother of the serpent nest in the ${bloomInfestedQuarryName} has been spotted. Her fangs are said to be the length of swords, and she has already killed a Pillar Creation cultivator on her own. Hunt her down.`,
  'You follow the trail of shed jade scales deeper into the quarry. The passage opens into a wide hollow, and she is waiting. Her body fills the chamber, coils stacked twice your height, head as broad as a door. Glass fangs glint wet as her jaws part and she strikes.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const bloomsporeRoostmothPack = createPackQuest(
  bloomsporeRoostmoth,
  theRuinedWatchtowerName,
  `The rafters of the ${theRuinedWatchtowerName} have become a roost for bloomspore moths. The spore drift is reaching the patrol road. Clear the roost before the bloom takes the trees below.`,
  'You step under the broken arch and look up. The rafters above are heavy with grey wings folded shoulder to shoulder. The first moth drops, then a second, then four more, and a fall of pale spore powder drifts down around you as the swarm descends.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const bloomsporeRoostmothAlpha = createHuntQuest(
  bloomsporeRoostmoth,
  theRuinedWatchtowerName,
  `An enormous roostmoth has taken the upper roost of the ${theRuinedWatchtowerName}. Its spore fall has begun killing the smaller beasts of the watchtower and any disciple who tries to enter. End it.`,
  'You climb the broken stair to the upper roost. The light shifts as wings the span of a wagon unfold from the dark, and a thick fall of glowing spore powder drifts down around you. Six legs lift from the wood, and the alpha drops toward your face.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const marrowfeatherVulturePack = createPackQuest(
  marrowfeatherVulture,
  theRuinedWatchtowerName,
  `A flock of marrowfeather vultures has settled on the battlements of the ${theRuinedWatchtowerName}. They have begun taking disciples from the road below. Drive the flock out.`,
  'You walk into the open courtyard with your weapon loose at your side. A shadow passes once, twice, and four heavy shapes land on the broken battlements above. Black-bronze feathers ripple as the flock drops from the walls in a hard rush of wind that knocks dust off every stone.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const marrowfeatherVultureAlpha = createHuntQuest(
  marrowfeatherVulture,
  theRuinedWatchtowerName,
  `The leader of the watchtower flock is a vulture twice the size of its fellows. It has taken to picking off lone cultivators from the road. Hunt it before another patrol is lost.`,
  'You climb the highest standing wall and wait. The wind shifts, and the alpha lands across from you on the broken parapet. Its skull is as tall as your own, the hooked beak parts on a dry rasp, and it drops from the wall straight at your throat.',
  getNumericReward(1500, 'pillarCreation', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const mireburrowCrocodilePack = createPackQuest(
  mireburrowCrocodile,
  theJadeCreekName,
  `A clutch of mireburrow crocodiles has settled along the banks of ${theJadeCreekName}. The water-mad beasts are tearing through the trade route. Cull them.`,
  'You walk the silt at the creek edge. The water ripples once and a long mottled back lifts into view, then a second, then two more. Yellow eyes open across the bank as the clutch slides up onto the silt at once, ridged backs arching, jaws parting on wet rasps of breath.',
  getNumericReward(1500, 'pillarCreation', 'Late'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const mireburrowCrocodileAlpha = createHuntQuest(
  mireburrowCrocodile,
  theJadeCreekName,
  `The biggest of the crocodiles at ${theJadeCreekName} has been hauling whole carts into the water. The traders refuse to use the route until it is dead. Bring back its skull.`,
  'You crouch at the bank with your weapon ready. The water bulges, holds, and breaks. The alpha lifts its head clear of the creek, jaws as wide as a doorway, ridged back scraping the bank as it drags itself up. It sets its claws in the silt and lunges.',
  getNumericReward(1500, 'pillarCreation', 'Late'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const drinkMadStagPack = createPackQuest(
  drinkMadStag,
  theJadeCreekName,
  `A herd of drink-mad stags has gathered along ${theJadeCreekName}. They are charging anything that moves on the banks. Drive the herd off before they reach the road.`,
  'You step onto the bank and the first stag lifts its head from the water, creek water running from its mouth. Three more raise their racks at once. Their eyes are blown wide and white-rimmed. The lead stag sets one hoof, then the herd breaks into a charge across the silt.',
  getNumericReward(1500, 'pillarCreation', 'Late'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const drinkMadStagAlpha = createHuntQuest(
  drinkMadStag,
  theJadeCreekName,
  `A monstrous stag has been seen drinking at the headwaters of ${theJadeCreekName}. Its rack is said to span twice the width of any other, and it has gored three disciples already. Take it down.`,
  'You follow the creek to its headwaters. A heavy splash sounds upstream and the alpha steps out of the water onto the path. Its antlers spread wider than your arms, creek water runs from its mouth in a steady stream, and it lowers its head and breaks into a full charge.',
  getNumericReward(1500, 'pillarCreation', 'Late'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const jadeSerpentPillarCreationQuests = [
  withSerpentTokens(jaderendStalkerPack, 1),
  withSerpentTokens(jaderendStalkerAlpha, 2),
  withSerpentTokens(bloomTouchedReaverPack, 1),
  withSerpentTokens(bloomTouchedReaverAlpha, 2),
  withSerpentTokens(petrifiedPickbearerPack, 1),
  withSerpentTokens(petrifiedPickbearerAlpha, 2),
  withSerpentTokens(crystalFangedSerpentPack, 1),
  withSerpentTokens(crystalFangedSerpentAlpha, 2),
  withSerpentTokens(bloomsporeRoostmothPack, 1),
  withSerpentTokens(bloomsporeRoostmothAlpha, 2),
  withSerpentTokens(marrowfeatherVulturePack, 1),
  withSerpentTokens(marrowfeatherVultureAlpha, 2),
  withSerpentTokens(mireburrowCrocodilePack, 1),
  withSerpentTokens(mireburrowCrocodileAlpha, 2),
  withSerpentTokens(drinkMadStagPack, 1),
  withSerpentTokens(drinkMadStagAlpha, 2),
];

const latticefangStalkerPack = createPackQuest(
  latticefangStalker,
  boneCanopyName,
  'A latticefang pack has spread through the Bone Canopy and begun dropping on Jade Serpent patrols. Thin the pack before the next patrol crosses beneath the chimes.',
  'The bone lattice rings overhead as you cross beneath it. A long shadow sweeps over you, then four crystalline spiders drop from the canopy, their bristled legs spread and red eyes fixed on you.',
  getNumericReward(2800, 'lifeFlourishing', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

const chimeRibCarrionApeAlpha = createHuntQuest(
  chimeRibCarrionApe,
  boneCanopyName,
  'A carrion ape has grown large enough to break through the bone lattice and ambush patrols from above. It has already left two disciples unable to return to duty. Hunt it before another patrol enters the canopy.',
  'The canopy chimes above you, then a long-armed shape drops through the ribs and lands in your path. Its hollow jade bones ring as it rises, knuckles dragging across the ground while its deep-set eyes lock onto you.',
  getNumericReward(2800, 'lifeFlourishing', 'Middle'),
  1,
  jadeSerpentSectName,
  'exalted',
);

export const jadeSerpentLifeFlourishingQuests = [
  withSerpentTokens(latticefangStalkerPack, 4),
  withSerpentTokens(chimeRibCarrionApeAlpha, 5),
];
