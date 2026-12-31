import { guidingLightFragment, legacyOfWisdomFragment } from '../../items/guidanceComprehension';
import type { Quest } from '../../../types/quest';
import type { SectMission } from '../../../types/location';
import type { Realm } from '../../../types/realm';
import { realmScaling, realmToName } from '../../../types/realm';
import { getNumericReward } from '../../../util/getNumericReward';
import { tr } from '../../../util/translation';
import { curatorName } from '../../characters/characterNames';
import {
  eighthMountainName,
  nineMountainSectName,
  thirdMountainName,
} from '../../locations/locationNames';
import { treasureSlips } from '../../items/tokens/treasureSlips';
import { createVaultSlipBossPhaseBuilder } from '../../monsters/firmament/vaultSlipBoss';
import {
  blossomMemoryPlateRecipe,
  livingMeteorCageRecipe,
  starfallSurveyLensRecipe,
  yinyingVesselRecipe,
  mountainWardAnchorRecipe,
} from '../../items/recipes/misc/vaultSlipCommissionRecipes';

const lowerGap: Quest = {
  name: 'The Lower Gap',
  description:
    'Firmament qi covers Eighth Mountain beyond the sect formation, and manifestations can cross through its gaps. Inspect a lower stretch of the line and drive back anything you find on the path below it.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Climb to the lower gap on {location}.', { location: eighthMountainName }),
      event: {
        location: eighthMountainName,
        steps: [
          {
            kind: 'text',
            text: 'You leave the last ordinary path where the trees thin against a slope of loose slate. Far above you, cliffs rise out of cloud into firmament qi filled with points of starlight. A slab of rock hangs apart from the mountainside. You lower your gaze to four deep grooves running downhill from the ward line toward your boots.',
          },
          {
            kind: 'text',
            text: 'The grooves lead you around a bend. Something shifts against the star-filled qi above the path, then six jaws lower into view. The beast has already crossed the formation. A white core beats between its black ribs while one hooked limb drags through the grooves at your feet.',
          },
          {
            kind: 'combat',
            enemies: [],
            enemyBuilders: [createVaultSlipBossPhaseBuilder('bodyForging')],
            victory: [
              {
                kind: 'text',
                text: 'You drive the six-jawed horror back across the ward line. Its ribs lose their outline in the firmament qi beyond it. On your way down, your boots scatter grit into the grooves it left. They lead back toward the dark heights above.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You stumble back down the path with the scrape of a hooked limb following you. When you look up from the loose slate, the black-ribbed creature stands between you and the star-filled slope, another step closer to the paths below.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Ruby Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1200, 'bodyForging', 'Late') },
    { kind: 'item', item: { name: treasureSlips.bodyForging.name }, amount: 1 },
  ],
};

const narrowStair: Quest = {
  name: 'The Narrow Stair',
  description:
    'Take the narrow stair to inspect the next stretch of the formation. Its stone walls leave little room to give ground if a manifestation crosses there. Clear the stair and return.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Climb the narrow stair on {location}.', {
        location: eighthMountainName,
      }),
      event: {
        location: eighthMountainName,
        steps: [
          {
            kind: 'text',
            text: 'You meet the disciple where the stair begins to close between two walls of dark stone. He steps aside for you, holding a sword snapped close to the hilt. Above his shoulder, stars shine in the thin strip of firmament qi visible between the walls.',
          },
          {
            kind: 'text',
            text: 'As you climb, a scrape travels down the stone beside your hand. Dust catches in your hair before you see the hooked limb braced across the stair above. The creature draws its ribs inward to fit between the walls, then opens them again as it turns toward you. The stars disappear behind its body.',
          },
          {
            kind: 'combat',
            enemies: [],
            enemyBuilders: [createVaultSlipBossPhaseBuilder('meridianOpening')],
            victory: [
              {
                kind: 'text',
                text: 'You force the star-lit beast up the last steps and back across the formation line. Its hooked limb leaves a final scratch beside your hand as it withdraws. The disciple below sets his broken sword across his knees and lets you pass on your way down.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You lose ground down the narrow stair. The disciple below moves out of your way, then retreats with you as stone dust falls from the walls around the creature above.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Jade Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1200, 'meridianOpening', 'Late') },
    { kind: 'item', item: { name: treasureSlips.meridianOpening.name }, amount: 1 },
  ],
};

const middleCrossing: Quest = {
  name: 'The Middle Crossing',
  description:
    'Halfway up Eighth Mountain, the main stair passes a side path toward another gap in the formation. A disciple fighting there could be caught from behind if a manifestation reaches the junction. Inspect the middle crossing and drive back whatever comes through.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Reach the middle crossing on {location}.', { location: eighthMountainName }),
      event: {
        location: eighthMountainName,
        steps: [
          {
            kind: 'text',
            text: 'You reach the middle crossing above a broad bank of cloud. Through a break in it, you can see the slope dropping far below the side path. Metal rings from behind an outcrop, where one disciple fights with his back to the main stair.',
          },
          {
            kind: 'text',
            text: 'A dark shape takes form in the firmament qi above the crossing. The horror pulls itself through a gap in the formation, its white core flashing between ribs that keep changing position. It turns toward the ringing blade on the side path. You reach the crossing first and stand in its way.',
          },
          {
            kind: 'combat',
            enemies: [],
            enemyBuilders: [createVaultSlipBossPhaseBuilder('qiCondensation')],
            victory: [
              {
                kind: 'text',
                text: 'You drive the creature back across the gap. The disciple beyond the outcrop glances over his shoulder at you, then presses his own opponent uphill with a quick succession of strikes. You leave him with the crossing clear behind his back.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat down the main stair. The black-ribbed beast turns onto the side path behind the other disciple. He drops onto the main stair ahead of you, abandoning his own gap as both of you descend.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Emerald Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1200, 'qiCondensation', 'Late') },
    { kind: 'item', item: { name: treasureSlips.qiCondensation.name }, amount: 1 },
  ],
};

const upperShelf: Quest = {
  name: 'The Upper Shelf',
  description:
    'Higher on Eighth Mountain, a rock shelf overhangs the descent beside the formation. A manifestation crossing there could bring stone down onto the path. Inspect that stretch and force any creature you find back across the line.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Reach the upper rock shelf on {location}.', {
        location: eighthMountainName,
      }),
      event: {
        location: eighthMountainName,
        steps: [
          {
            kind: 'text',
            text: 'Above the middle crossing, the path steepens against the cliff. You hear a small stone strike beside your foot, then a larger one breaks on the slope below. Fresh chips lead your eyes to a cracked shelf above the path.',
          },
          {
            kind: 'text',
            text: 'You climb onto the inner edge of the shelf. The creature stands farther out after crossing the formation, its hooked limb tearing at the rock under your feet. A crack runs toward you as another shower of stone falls onto the path below.',
          },
          {
            kind: 'combat',
            enemies: [],
            enemyBuilders: [createVaultSlipBossPhaseBuilder('coreFormation')],
            victory: [
              {
                kind: 'text',
                text: 'You force the hooked beast off the shelf and back across the formation. Loose rock shifts beneath your boots as you descend, and the cracked shelf stops shedding stone onto the path below.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The outer edge of the shelf gives way beneath you. You slide down with the falling rock and scramble onto the lower path. More stone strikes around you as the horror follows along the broken ledge above.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Sapphire Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1200, 'coreFormation', 'Late') },
    { kind: 'item', item: { name: treasureSlips.coreFormation.name }, amount: 1 },
  ],
};

const upperReach: Quest = {
  name: 'What the Seal Holds Back',
  description:
    "Some elders study the firmament qi around Eighth Mountain, but its strength reaches eighth realm and above. The sect's strongest elder has reached only sixth. Take the upper ledge as your assignment and drive back any manifestation that crosses the formation there.",
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Reach the upper formation on {location}.', {
        location: eighthMountainName,
      }),
      event: {
        location: eighthMountainName,
        steps: [
          {
            kind: 'text',
            text: 'You climb past the last turn toward the lower gaps. Clouds lie beneath the path now, with distant mountain tops showing through them. Above you, bare peaks enter a dark field of firmament qi, and stars glimmer in the air between the rocks.',
          },
          {
            kind: 'text',
            text: 'At the exposed ledge, a pale point brightens between two rocks on the far side of the formation. Black ribs gather around it. Then a claw grips the stone on your side. The body draws itself into another shape while the white core remains visible at its centre.',
          },
          {
            kind: 'text',
            text: 'Grit slides under your feet as the star-thing turns downhill. You set a hand against the rock wall while wind rises from the drop at your other shoulder, then step into its path before it can take the descent.',
          },
          {
            kind: 'combat',
            enemies: [],
            enemyBuilders: [createVaultSlipBossPhaseBuilder('pillarCreation')],
            victory: [
              {
                kind: 'text',
                text: 'You force the six-jawed beast back across the line. Its white core recedes among the stars while the ribs around it lose their shape in the firmament qi. From the cleared ledge you can still see the upper peaks disappearing into that dark field.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The horror forces you down the ledge, claw after claw landing where your feet had been. You reach the bend with cloud far below your outstretched hand and the creature still between you and the formation.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Amethyst Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1200, 'pillarCreation', 'Late') },
    { kind: 'item', item: { name: treasureSlips.pillarCreation.name }, amount: 1 },
  ],
};

const bodyForgingCommission: Quest = {
  name: 'Slip Commission: Blossom Memory Plate',
  description:
    'The archive needs a lasting copy of a rare Blossom technique. Inscribe a Remembrance of Blossom into an iron plate without losing any of its strokes.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Craft a Perfect Blossom Memory Plate in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
      locations: [nineMountainSectName, thirdMountainName],
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: "The curator places a narrow iron plate beside his open ledger as you approach. An earlier attempt lies underneath it. You tilt the spoiled plate toward the lamp and see the blossom pattern end a finger's width short of the rim.",
          },
          {
            kind: 'speech',
            character: curatorName,
            pose: 'examining',
            text: 'The curator lays a hand on the spoiled plate. "The archive copied this one and lost the last stroke. I have another remembrance ready for you, disciple. See if you can give them a plate worth keeping."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: tr('Begin the commission ({days} [[{days} | 1 : day | days]])', {
                  days: Math.ceil(realmScaling.bodyForging * 0.5),
                }),
                children: [],
              },
              {
                text: 'Leave the commission for later',
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You carry the clean plate to the inscription bench. Its edge catches the light, showing the thin strip of iron where the last stroke must turn. The engraving point slips once against the cold surface before you set it in place.',
          },
          { kind: 'clearCharacter' },
          { kind: 'passTime', days: String(Math.ceil(realmScaling.bodyForging * 0.5)) },
          {
            kind: 'crafting',
            recipe: blossomMemoryPlateRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            perfect: [
              { kind: 'craftSkill', amount: '3', realm: 'bodyForging', realmProgress: 'Late' },
              {
                kind: 'text',
                text: 'You raise the plate to the lamp. The blossom impression runs through the final turn and reaches the rim, its smallest cuts still distinct.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'startled',
                text: 'The curator holds your plate beside the spoiled one and lifts his eyebrows. "Ah, there it is. The little turn at the edge. Well done, disciple." He marks the commission approved. "The Mission Hall can issue your slip."',
              },
            ],
            basic: [
              {
                kind: 'text',
                text: 'You lift the plate from the bench. Near the rim, one stroke thins to a scratch and disappears.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator sets it beside the earlier plate. "Same missing stroke. They would copy the mistake a second time." He leaves the order open on his desk.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The iron reddens around your engraving point. A crack runs across the plate, cutting through the half-finished impression.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'weary',
                text: 'The curator takes the two halves from you. "A pity. Let me enter this loss before I bring out another Remembrance."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Ruby Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1100, 'bodyForging', 'Late') },
    { kind: 'item', item: { name: treasureSlips.bodyForging.name }, amount: 1 },
  ],
};

const meridianOpeningCommission: Quest = {
  name: 'Slip Commission: Living Meteor Cage',
  description:
    'A Living Meteor fragment has strained every container used to hold it. The vault needs a silver cage that can be turned for inspection without letting the fragment strike its frame.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Craft a Perfect Living Meteor Cage in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
      locations: [nineMountainSectName, thirdMountainName],
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: 'You find the curator holding down the lid of a box on his desk. Something knocks against it from within. Two bent silver frames lie beside a cage design, and he keeps one thumb on the clasp as he looks up at you.',
          },
          {
            kind: 'speech',
            character: curatorName,
            pose: 'offering',
            text: '"It has knocked that lid open twice today." He slides the cage design toward you without lifting his hand from the box. "Keep it clear of the joints. If the cage holds, I will sign the order."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: tr('Begin the commission ({days} [[{days} | 1 : day | days]])', {
                  days: Math.ceil(realmScaling.meridianOpening * 0.5),
                }),
                children: [],
              },
              {
                text: 'Leave the commission for later',
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You lock the silver frame beneath the bench clamp and lift the fragment from its box. It knocks once against the tongs. You bring the open sides of the cage around it while the joint nearest your hand is still hot.',
          },
          { kind: 'clearCharacter' },
          { kind: 'passTime', days: String(Math.ceil(realmScaling.meridianOpening * 0.5)) },
          {
            kind: 'crafting',
            recipe: livingMeteorCageRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            perfect: [
              { kind: 'craftSkill', amount: '3', realm: 'meridianOpening', realmProgress: 'Late' },
              {
                kind: 'text',
                text: 'You close the last joint and roll the cage across your palm. The fragment turns inside it, clear of the silver on every side.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'smiling',
                text: 'The curator turns the cage over twice, watching the gap around the fragment. "Well, that is a relief. The researchers can handle it safely now." He smiles as he approves the order. "Good work."',
              },
            ],
            basic: [
              {
                kind: 'text',
                text: 'As you roll the cage in your hand, the fragment catches a corner. The silver joint opens under your thumb.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'offering',
                text: 'The curator holds out the original box. "Back in there, please. Bring me a frame that stays shut and I will test it again."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The fragment shifts as you close the first joint. The frame twists against the clamp, and the remaining sides will no longer meet.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'offering',
                text: 'The curator returns the fragment to its box and pushes the bent silver aside. "The silver is replaceable. Take your time with the next frame."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Jade Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1100, 'meridianOpening', 'Late') },
    { kind: 'item', item: { name: treasureSlips.meridianOpening.name }, amount: 1 },
  ],
};

const qiCondensationCommission: Quest = {
  name: 'Slip Commission: Starfall Survey Lens',
  description:
    'Sect surveyors have requested a Fallen Starshard to test whether it points toward other traces of its kind. The curator will release it only inside a lens that gives them a clear reading.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Craft a Perfect Starfall Survey Lens in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
      locations: [nineMountainSectName, thirdMountainName],
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: "You arrive as the curator folds a surveyor's request beneath his ledger. A chart marked with the direction of the last starfall lies beside a padded case and a crystal lens. When you turn the case, bright flecks slide across the padding around the Fallen Starshard.",
          },
          {
            kind: 'speech',
            character: curatorName,
            text: '"The surveyors asked to borrow the shard. I declined." He closes the case and gives you the lens frame. "Give them a lens that holds a clear reading, and I will approve the commission."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: tr('Begin the commission ({days} [[{days} | 1 : day | days]])', {
                  days: Math.ceil(realmScaling.qiCondensation * 0.5),
                }),
                children: [],
              },
              {
                text: 'Leave the commission for later',
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
          {
            kind: 'text',
            text: 'At the bench, you set the frame against the light from the window. The bare starshard throws bright flecks across the wood. You turn the crystal in its fitting, trying to bring them together.',
          },
          { kind: 'clearCharacter' },
          { kind: 'passTime', days: String(Math.ceil(realmScaling.qiCondensation * 0.5)) },
          {
            kind: 'crafting',
            recipe: starfallSurveyLensRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            perfect: [
              { kind: 'craftSkill', amount: '3', realm: 'qiCondensation', realmProgress: 'Late' },
              {
                kind: 'text',
                text: "You raise the finished lens toward the distant horizon. A single bright line crosses the crystal when you turn it toward the direction marked on the surveyor's chart.",
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator checks the line against the chart, then closes the padded case around the lens. "There. Now they have something to compare against their own readings. Nicely done."',
              },
            ],
            basic: [
              {
                kind: 'text',
                text: "The lens holds together, but the line splits into flecks when you turn it toward the direction marked on the surveyor's chart.",
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator turns the lens once and returns it to you. "They would record a different direction each time. The surveyors can wait while we fit another."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The crystal splits as you seat the starshard. Its light scatters across the bench through the broken pieces.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'weary',
                text: 'The curator sets the shard back in its padded case. "At least that survived. Come back when you are ready to fit another lens."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Emerald Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1100, 'qiCondensation', 'Late') },
    { kind: 'item', item: { name: treasureSlips.qiCondensation.name }, amount: 1 },
  ],
};

const coreFormationCommission: Quest = {
  name: 'Slip Commission: Yinying Vessel',
  description:
    'The vault can keep a Yinying Globule sealed, but its researchers cannot measure what happens inside. Make a vessel whose outer markings respond to the globule while its seal holds.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr('Craft a 1-star Sublime Yinying Vessel in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
      locations: [nineMountainSectName, thirdMountainName],
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: 'The curator meets you with a sealed case and a cloth stained black at one corner. He draws the cloth back to show you a cracked vessel. Its measuring marks have gone dark, while the quartz rim still carries the stain left by the escaping qi.',
          },
          {
            kind: 'speech',
            character: curatorName,
            pose: 'serious',
            text: '"I sent this vessel out sealed. It came back stained." The curator folds the cloth over the crack. "The researchers need to read the pressure without opening it. Bring me one whose marks respond while the globule stays inside."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: tr('Begin the commission ({days} [[{days} | 1 : day | days]])', {
                  days: Math.ceil(realmScaling.coreFormation * 0.5),
                }),
                children: [],
              },
              {
                text: 'Leave the commission for later',
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You set the new vessel on the engraving bench beside a ceramic catch bowl and fit the quartz rim above its inner seal. There is room for one narrow channel between them. Your tool leaves a pale shaving of metal along the first cut.',
          },
          { kind: 'clearCharacter' },
          { kind: 'passTime', days: String(Math.ceil(realmScaling.coreFormation * 0.5)) },
          {
            kind: 'crafting',
            recipe: yinyingVesselRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            forceSublimeCrafting: true,
            customThreshold: {
              name: 'Treasure Slip Standard',
              threshold: 1,
              requiresSublime: true,
              steps: [
                { kind: 'craftSkill', amount: '7', realm: 'coreFormation', realmProgress: 'Late' },
                {
                  kind: 'text',
                  text: 'You turn the vessel in both hands. The globule moves behind its seal, and a row of measuring marks brightens one by one. The quartz rim remains clear.',
                },
                {
                  kind: 'speech',
                  character: curatorName,
                  pose: 'examining',
                  text: 'The curator watches the marks complete a second circuit and gives you a nod. "That is the first reading I would trust enough to put in the vault record. Fine work, disciple. I will approve your slip."',
                },
              ],
            },
            sublime: [
              {
                kind: 'text',
                text: 'You bring the vessel to the curator. Its marks brighten in sequence when he presses the seal, but the first light fades before the next one answers.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator watches another circuit and returns the vessel to you. "It measures the larger changes. The researchers asked for finer ones. I will keep the order open."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'The finished vessel contains the globule. You turn it beneath the bench lamp and the outer marks stay dark.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator takes it from you and checks the rim. "You made a good seal. The marks never answer. I cannot send the researchers a closed box and call it an instrument."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            basic: [
              {
                kind: 'text',
                text: 'As you lift the vessel, black qi seeps along one seam. You lower the globule into its catch bowl before the stain reaches the quartz rim.',
              },
              {
                kind: 'speech',
                character: curatorName,
                text: 'The curator covers the catch bowl with its lid. "The globule is safe. That vessel goes to scrap. We can try another."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The inner seal gives way beneath your tool. You catch the globule in a bowl, but black qi has already stained the metal around it.',
              },
              {
                kind: 'speech',
                character: curatorName,
                text: 'The curator covers the bowl before taking it from you. "We still have the globule. Let me put another vessel on the order."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Sapphire Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1100, 'coreFormation', 'Late') },
    { kind: 'item', item: { name: treasureSlips.coreFormation.name }, amount: 1 },
  ],
};

const pillarCreationCommission: Quest = {
  name: 'Slip Commission: Mountain Ward Anchor',
  description:
    'An anchor brought down from Eighth Mountain has split through its formation channels. The vault curator will release a replacement only if it survives the pressure that broke the first.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'event',
      hint: tr(
        'Craft a 3-star Sublime Mountain Ward Anchor in {location} or {alternateLocation}.',
        {
          location: nineMountainSectName,
          alternateLocation: thirdMountainName,
        },
      ),
      locations: [nineMountainSectName, thirdMountainName],
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: 'You find the curator beside an anchor laid in two pieces across blocks of wood. Its broken faces expose a channel packed with stone dust. He has set a heavy pressure stone beside your workbench.',
          },
          {
            kind: 'speech',
            character: curatorName,
            pose: 'serious',
            text: '"It left my vault as one stone. It came back as two." The curator sets his seal beside the pressure stone. "Put your replacement under that weight before you ask me to sign for it, disciple."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: tr('Begin the commission ({days} [[{days} | 1 : day | days]])', {
                  days: Math.ceil(realmScaling.pillarCreation * 0.5),
                }),
                children: [],
              },
              {
                text: 'Leave the commission for later',
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You carry the Mountain Core Stone to the forge. Its weight pulls at your wrists as you turn it toward the fire. The orichalcum must fill a channel through its centre, beyond the reach of your engraving point.',
          },
          { kind: 'clearCharacter' },
          { kind: 'passTime', days: String(Math.ceil(realmScaling.pillarCreation * 0.5)) },
          {
            kind: 'crafting',
            recipe: mountainWardAnchorRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 0,
            forceSublimeCrafting: true,
            customThreshold: {
              name: 'Treasure Slip Standard',
              threshold: 3,
              requiresSublime: true,
              steps: [
                { kind: 'craftSkill', amount: '7', realm: 'pillarCreation', realmProgress: 'Late' },
                {
                  kind: 'text',
                  text: 'The curator lowers the pressure stone onto your finished anchor. You see qi pass through every channel. The anchor beneath his hand remains level.',
                },
                {
                  kind: 'speech',
                  character: curatorName,
                  pose: 'examining',
                  text: 'The curator lifts the weight and checks the underside. "This one can go back up the mountain." He looks from the unbroken stone to you. "Difficult work, disciple. Well done. I will approve the slip."',
                },
              ],
            },
            sublime: [
              {
                kind: 'text',
                text: 'Qi circles through the anchor as the curator lowers the pressure stone. The anchor stays level, but the flow narrows to a faint line along the upper channel before the weight settles.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator removes the weight. "It holds, but hardly any qi reaches the far end under that load. The upper ward needs more than this. Set another stone on the bench when you are ready."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'You feed qi into the anchor while the curator lowers the pressure stone. Its carved grooves carry the flow, though some channels shine more brightly than others beneath the full weight.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator checks the uneven flow. "This would serve elsewhere on the upper mountain. The section on my order needs each channel to carry its share. I will keep this one in the vault."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            basic: [
              {
                kind: 'text',
                text: 'You turn the anchor over and find a groove ending in uncut stone. Qi pools at the dead end beneath your fingertip.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator runs a nail along the blocked channel. "There is your break. I will put a fresh stone on the order."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
            failed: [
              {
                kind: 'text',
                text: 'A crack opens beneath your engraving point. Molten orichalcum runs into it and hardens before you can join the inner channel.',
              },
              {
                kind: 'speech',
                character: curatorName,
                pose: 'examining',
                text: 'The curator measures the split against the drawing. "Set this one aside. I can release another while the order remains open."',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr('Claim your Amethyst Treasure Slip in {location} or {alternateLocation}.', {
        location: nineMountainSectName,
        alternateLocation: thirdMountainName,
      }),
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1100, 'pillarCreation', 'Late') },
    { kind: 'item', item: { name: treasureSlips.pillarCreation.name }, amount: 1 },
  ],
};

interface SlipMissionDefinition {
  quest: Quest;
  realm: Realm;
  missionType: NonNullable<SectMission['missionType']>;
}

const createSlipMissionDefinition = (
  quest: Quest,
  realm: Realm,
  missionType: NonNullable<SectMission['missionType']>,
): SlipMissionDefinition => ({ quest, realm, missionType });

const slipMissionDefinitions: SlipMissionDefinition[] = [
  createSlipMissionDefinition(lowerGap, 'bodyForging', 'slipCombat'),
  createSlipMissionDefinition(narrowStair, 'meridianOpening', 'slipCombat'),
  createSlipMissionDefinition(middleCrossing, 'qiCondensation', 'slipCombat'),
  createSlipMissionDefinition(upperShelf, 'coreFormation', 'slipCombat'),
  createSlipMissionDefinition(upperReach, 'pillarCreation', 'slipCombat'),
  createSlipMissionDefinition(bodyForgingCommission, 'bodyForging', 'slipCrafting'),
  createSlipMissionDefinition(meridianOpeningCommission, 'meridianOpening', 'slipCrafting'),
  createSlipMissionDefinition(qiCondensationCommission, 'qiCondensation', 'slipCrafting'),
  createSlipMissionDefinition(coreFormationCommission, 'coreFormation', 'slipCrafting'),
  createSlipMissionDefinition(pillarCreationCommission, 'pillarCreation', 'slipCrafting'),
];

export const slipCombatMissions = slipMissionDefinitions
  .filter((definition) => definition.missionType === 'slipCombat')
  .map((definition) => definition.quest);

export const slipCraftingMissions = slipMissionDefinitions
  .filter((definition) => definition.missionType === 'slipCrafting')
  .map((definition) => definition.quest);

const guidanceSlipRealms: Realm[] = [
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
  'pillarCreation',
  'lifeFlourishing',
];
export const guidanceSlipMissions: Quest[] = guidanceSlipRealms.map((realm) => ({
  name: `Disciple Guidance (${realmToName[realm]})`,
  displayName: 'Disciple Guidance',
  description:
    'A disciple asks you to revise their combat style and help them overcome a beast puppet in the training ground.',
  category: 'vaultMission',
  steps: [
    {
      kind: 'guidance',
      location: nineMountainSectName,
      locations: [nineMountainSectName, thirdMountainName],
      hint: tr(
        'Meet the disciple at the training ground in {location} or {alternateLocation}. Revise their stances and win the beast puppet trial.',
        { location: nineMountainSectName, alternateLocation: thirdMountainName },
      ),
    },
    {
      kind: 'missionHall',
      locations: [nineMountainSectName, thirdMountainName],
      hint: 'Return to the Mission Hall and claim your rewards.',
    },
  ],
  rewards: [
    { kind: 'favour', amount: getNumericReward(1800, realm, 'Late') },
    { kind: 'item', item: { name: treasureSlips[realm].name }, amount: 1 },
    { kind: 'item', item: { name: guidingLightFragment.name }, amount: 1 },
  ],
}));

export const elderGuidanceSlipMissions: Quest[] = guidanceSlipMissions.map((quest) => ({
  ...quest,
  name: quest.name.replace('Disciple Guidance', 'Elder Guidance'),
  rewards: quest.rewards.map((reward) =>
    reward.kind === 'item' && reward.item.name === guidingLightFragment.name
      ? { ...reward, item: { name: legacyOfWisdomFragment.name } }
      : reward,
  ),
}));

export const slipMissionQuests = [
  ...slipMissionDefinitions.map((definition) => definition.quest),
  ...guidanceSlipMissions,
  ...elderGuidanceSlipMissions,
];

export const slipMissionEntries: SectMission[] = slipMissionDefinitions.map((definition) => ({
  quest: definition.quest.name,
  condition: '1',
  rarity: 'incandescent',
  realm: definition.realm,
  missionType: definition.missionType,
}));
