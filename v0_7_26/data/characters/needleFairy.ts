import { guidingSword } from '../battleArts/weapon/edgeDirectives/guidingSword';
import { whirlingArray } from '../battleArts/weapon/edgeDirectives/specials/whirlingArray';
import { fieldDressing } from '../battleArts/none/utility/fieldDressing';
import { dominionOfSteel } from '../battleArts/weapon/finisher/dominionOfSteel';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
import { tr } from '../../util/translation';
import { Character } from '../../types/character';
import { secondMountainName } from '../locations/locationNames';

// Art prompt: 1woman, solo female character, only one person, adult xianxia spirit seamstress and needle cultivator, full body, natural adult proportions, tall voluptuous build, warm medium skin, dark indigo hair in a large braided bun with loose curls, half-lidded violet eyes, cool imperious expression, languid idle pose with one hand resting on her hip and the other hanging loose, fitted midnight-blue and muted coral gown, black lace-like shoulder shawl, steel needle ornaments and thread spools at the belt, split layered skirt, dark sandals
import image from '../../assets/npc/needleFairy.png';
import needleFairyAngryPose from '../../assets/npc/needleFairy-angry.png';
import needleFairyLaughingPose from '../../assets/npc/needleFairy-laughing.png';
import needleFairyOfferingPose from '../../assets/npc/needleFairy-offering.png';
import needleFairyPointingPose from '../../assets/npc/needleFairy-pointing.png';
import needleFairySadPose from '../../assets/npc/needleFairy-sad.png';
import needleFairyShoutingPose from '../../assets/npc/needleFairy-shouting.png';
import needleFairySmilingPose from '../../assets/npc/needleFairy-smiling.png';
import needleFairyThoughtfulPose from '../../assets/npc/needleFairy-thoughtful.png';
import needleFairyWearyPose from '../../assets/npc/needleFairy-weary.png';
import needleFairyWorriedPose from '../../assets/npc/needleFairy-worried.png';
import needleFairySpiritAngryPose from '../../assets/npc/needleFairySpirit-angry.png';
import needleFairySpiritLaughingPose from '../../assets/npc/needleFairySpirit-laughing.png';
import needleFairySpiritPointingPose from '../../assets/npc/needleFairySpirit-pointing.png';
import needleFairySpiritShoutingPose from '../../assets/npc/needleFairySpirit-shouting.png';
import needleFairySpiritSmilingPose from '../../assets/npc/needleFairySpirit-smiling.png';
import needleFairySpiritThoughtfulPose from '../../assets/npc/needleFairySpirit-thoughtful.png';
import needleFairySpiritWearyPose from '../../assets/npc/needleFairySpirit-weary.png';
import needleFairySpiritWorriedPose from '../../assets/npc/needleFairySpirit-worried.png';
import youngNeedleFairySmugPose from '../../assets/npc/youngNeedleFairy-smug.png';
import youngNeedleFairySternPose from '../../assets/npc/youngNeedleFairy-stern.png';
// Art prompt: 1female spirit, solo female character, only one person, xianxia spectral seamstress, full body, natural adult proportions, tall translucent silhouette, luminous lavender-blue skin, dark violet hair drifting upward from a loose bun, glowing pale eyes, distant sorrowful expression, weightless idle hover with arms relaxed and sleeves floating gently, faded lilac and white ceremonial gown dissolving into mist at the hem, ghostly thread loops around the wrists, restrained cool aura, no attack effects
import spiritImage from '../../assets/npc/needleFairySpirit.png';
import spiritPortrait from '../../assets/npc/needleFairySpiritPortrait.png';
// Art prompt: 1woman, 1girl, solo female character, only one person, young adult xianxia needle cultivator, full body, natural adult proportions, tall curving build, warm medium skin, very long blue-black hair falling from a high braided knot, bright amber eyes, confident teasing smile, elegant idle pose with one hand resting lightly on her hip, fitted golden-yellow and ivory silk gown, bronze spool and needle ornaments, translucent wide sleeves, layered split skirt, golden slippers
import youngImage from '../../assets/npc/youngNeedleFairy.png';
import youngPortrait from '../../assets/npc/youngNeedleFairyPortrait.png';

import { needleFairyQuestComplete, needleFairyUnlocked, peersMet } from '../quests/questFlags';
import { heartFiber } from '../items/treasure/heartFiber';
import { getNumericReward } from '../../util/getNumericReward';
import { craftingTechniqueItemsMap } from '../items/technique/craftingTechniques';
import { delayActions } from '../crafting/delayActions';
import { gentleStabilize } from '../crafting/stabilizeActions';
import { itemFlag } from '../../util/flag';
import { Sell } from '@mui/icons-material';
import { toxinCleansingPillRecipeII } from '../items/recipes/pill/toxinCleansingPillRecipe';
import { stabalizingFunnelReagentIIIRecipe } from '../items/recipes/reagents/stabalizingFunnelReagentRecipe';
import { focusActionReagentIIIRecipe } from '../items/recipes/reagents/focusActionReagentRecipe';
import { delicateActionReagentIIIRecipe } from '../items/recipes/reagents/delicateActionReagentRecipe';
import {
  needleFairyDisappearedFlag,
  needleFairyShardFoundFlag,
} from '../quests/needleFairysDisappearance/questFlags';
import { toxinExpellingPillRecipeII } from '../items/recipes/pill/toxinExpellingPillRecipe';
import { needleFairyName } from './characterNames';
import portraitAsset from '../../assets/npc/needleFairyPortrait.png';
import { firstElderName } from './firstElder';
import { needleFairyForgingGuidanceUnlocked } from '../flags/unlockFlags';
import { smoulderingSapRecipe } from '../items/recipes/breakthrough/smoulderingSapRecipe';

const fiberRewardBase = Math.floor(100 / getNumericReward(5, 'meridianOpening', 'Early'));
const fiberReward = getNumericReward(fiberRewardBase, 'meridianOpening', 'Early');

export const needleFairy: Character = {
  battleLoadout: {
    martial: guidingSword,
    special: whirlingArray,
    utility: fieldDressing,
    finisher: dominionOfSteel,
    lifesaving: lastBreath,
  },
  gender: 'female',
  name: needleFairyName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'elder',
    rankProgression: 'fixed',
    elderSeat: 2,
    statusConditions: [
      { condition: `${needleFairyShardFoundFlag} > 0`, status: 'dead' },
      { condition: `${needleFairyDisappearedFlag} > 0`, status: 'absent' },
    ],
  },
  bio: 'The busty and beautiful second elder of the Nine Mountain Sect. Obsessed with needlework, and imbuing qi into her creations, she has filled the second mountain with countless living women made of cloth, and regularly pays disciples to hunt those creatures down. A popular task with most male disciples, both for the lucrative Sect Favour she rewards them with, and the chance to see the Fairy herself, clad in revealing clothing of her own design.',
  definitions: [
    {
      kind: 'neutral',
      condition: needleFairyDisappearedFlag + ' == 0',
      realm: 'lifeFlourishing',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: needleFairyName,
              pose: 'smiling',
              text: `"Anything I can help you with?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"What are you doing out here?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Interested in my work are you? Well that isn't surprising, my research is by far the most interesting of those conducted at the sect."`,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'thoughtful',
                      text: `"I am researching how to imbue life into inanimate fabric. That is true flourishing life, with the capacity to cultivate, form a soul, and ascend. A feat that only the heavens are said to be able to accomplish. I think I am making progress, given..." She waves vaguely at the mountain.`,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'smiling',
                      text: `"Every stitch that you disciples slay provides me with a Heart Fiber, stronger and closer to perfection than the last. It is only a matter of time before I succeed."`,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Now, be off with you. Go do what you disciples are best at and kill things. My mountain is infested with things for you to hunt."`,
                    },
                  ],
                },
                {
                  text: tr('"I was sent by the {char_firstElder}"', {
                    char_firstElder: firstElderName,
                  }),
                  showCondition: `${needleFairyForgingGuidanceUnlocked} == 0 && realm == bodyForging`,
                  children: [
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'thoughtful',
                      text: `"Hmm? You are <rlm>Body Forging</rlm>? Impressive that you didn't get killed earlier when we met, my stitches can be quite ferocious when roused."`,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'thoughtful',
                      text: tr(
                        `"But... Ahh, that's right, I do recall hearing about you. The {char_firstElder} seemed quite impressed. In that case, helping you is helping me. The sooner you break through, the sooner you can actually help with my animated stitches."`,
                        { char_firstElder: firstElderName },
                      ),
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'offering',
                      text: `She reaches into her robe and pulls out a crumpled piece of paper. "If you can manage to make this, you can use it to reforge your meridians. Be assured it is the best method to perform such an act, too, and your highest priority in your breakthrough. The meridians are the foundation of manipulating qi, after all."`,
                    },
                    {
                      kind: 'addRecipe',
                      recipe: smoulderingSapRecipe.name,
                    },
                    {
                      kind: 'flag',
                      flag: needleFairyForgingGuidanceUnlocked,
                      global: true,
                      value: `1`,
                    },
                    {
                      kind: 'flag',
                      flag: peersMet,
                      global: true,
                      value: `${peersMet} + 1`,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Now go, hurry up and break through. You can't assist me properly until you do," she says, waving you off.`,
                    },
                  ],
                },
                {
                  text: `"Nothing for now"`,
                  children: [
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Then be off with you. I have important work to attend to."`,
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
          condition:
            'breakthroughpillarCreationEarly > 0 && breakthroughpillarCreationEarly <= month',
          event: [
            {
              kind: 'text',
              text: 'As you approach the second elder, you notice her eyes are a little more vacant than usual. She seems to be staring off into the distance, biting her lip with an expression of concern.',
            },
            {
              kind: 'speech',
              character: needleFairyName,
              pose: 'weary',
              text: `"No, no, no. This won't do at all. I need to get this right. I can't let it go wrong again."`,
            },
            {
              kind: 'text',
              text: 'Before you can say anything else to her, she walks off out of sight without a single glance in your direction.',
            },
          ],
        },
        {
          condition: needleFairyQuestComplete + ' == 0',
          event: [
            {
              kind: 'speech',
              character: needleFairyName,
              pose: 'thoughtful',
              text: `"Have you brought me the ${heartFiber.name}s?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Here they are"`,
                  condition: {
                    kind: 'item',
                    item: { name: heartFiber.name },
                    amount: 25,
                  },
                  children: [
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Well, lets have them then."`,
                    },
                    {
                      kind: 'flag',
                      flag: needleFairyQuestComplete,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'removeItem',
                      item: { name: heartFiber.name },
                      amount: '25',
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'smiling',
                      text: `"Good good, these have matured nicely. Maybe with a few more tweaks I can..." She looks up at you. "Oh, you're still here? Your reward, of course. I'll have some favour assigned to you."`,
                    },
                    {
                      kind: 'favour',
                      amount: '' + fiberReward * 25,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'smiling',
                      text: `"I can also teach you some crafting skills, if you have the stones to afford them. Take a look."`,
                    },
                    {
                      kind: 'tradeWithCharacter',
                      character: needleFairyName,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"If you bring me more ${heartFiber.name}s, then I'll exchange them for more favour. Now, off with you, I'm busy."`,
                    },
                  ],
                },
                {
                  text: tr('Actually... I was sent by the {char_firstElder}', {
                    char_firstElder: firstElderName,
                  }),
                  showCondition: `${needleFairyForgingGuidanceUnlocked} == 0 && realm == bodyForging`,
                  children: [
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Hmm? You are <rlm>Body Forging</rlm>? Impressive that you didn't get killed earlier when we met."`,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'thoughtful',
                      text: tr(
                        `"But... Ahh, that's right, I do recall hearing about you. The {char_firstElder} seemed quite impressed. In that case, helping you is helping me. The sooner you break through, the sooner you can actually help with my animated stitches."`,
                        { char_firstElder: firstElderName },
                      ),
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      pose: 'offering',
                      text: `She reaches into her robe and pulls out a crumpled piece of paper. "If you can manage to make this, you can forge anew your meridians. The pathways of qi are your foundation for control, they will help you greatly if you choose to forge them."`,
                    },
                    {
                      kind: 'addRecipe',
                      recipe: smoulderingSapRecipe.name,
                    },
                    {
                      kind: 'flag',
                      flag: needleFairyForgingGuidanceUnlocked,
                      global: true,
                      value: `1`,
                    },
                    {
                      kind: 'flag',
                      flag: peersMet,
                      global: true,
                      value: `${peersMet} + 1`,
                    },
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Now go, hurry up and break through. You can't assist me properly until you do," she says, waving you off.`,
                    },
                  ],
                },
                {
                  text: `"Not yet"`,
                  children: [
                    {
                      kind: 'speech',
                      character: needleFairyName,
                      text: `"Well, best get back to it then. Off with you."`,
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
      ],
      shopInteraction: [
        {
          condition: needleFairyQuestComplete,
          stock: {
            mundane: [],
            bodyForging: [],
            meridianOpening: [
              ...delayActions
                .filter((e) => e.realm === 'meridianOpening')
                .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
              { ...craftingTechniqueItemsMap[gentleStabilize.name], stacks: 1 },
              { ...toxinCleansingPillRecipeII, stacks: 1 },
              { ...toxinExpellingPillRecipeII, stacks: 1 },
            ],
            qiCondensation: [
              ...delayActions
                .filter((e) => e.realm === 'qiCondensation')
                .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
              { ...stabalizingFunnelReagentIIIRecipe, stacks: 1 },
              { ...focusActionReagentIIIRecipe, stacks: 1 },
              { ...delicateActionReagentIIIRecipe, stacks: 1 },
            ],
            coreFormation: [],
            pillarCreation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1,
          introSteps: [
            {
              kind: 'speech',
              character: needleFairyName,
              text: `"Here to learn to be a better crafter? Take a look at what I am ready to teach you."`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: needleFairyName,
              text: `"If you have the time, go bring back my ${heartFiber.name}s."`,
            },
          ],
        },
      ],
      customInteractions: [
        {
          condition: needleFairyQuestComplete + ' == 1',
          name: 'Deliver Fibers',
          tooltip: 'Deliver Heart Fibers to Needle Fairy in return for Sect Favour',
          icon: Sell,
          interaction: {
            condition: '1',
            disableCondition: `${itemFlag(heartFiber.name)} == 0`,
            disableTooltip: 'Requires at least 1 Heart Fiber',
            event: [
              {
                kind: 'speech',
                character: needleFairyName,
                pose: 'thoughtful',
                text: `"Have you brought me some ${heartFiber.name}s?"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"I have some right here"`,
                    condition: {
                      kind: 'item',
                      item: { name: heartFiber.name },
                      amount: 1,
                    },
                    children: [
                      {
                        kind: 'speech',
                        character: needleFairyName,
                        pose: 'smiling',
                        text: `"Well, lets have them then."`,
                      },
                      {
                        kind: 'flag',
                        flag: 'fiberNum',
                        value: heartFiber.name,
                        global: false,
                      },
                      {
                        kind: 'removeItem',
                        item: { name: heartFiber.name },
                        amount: heartFiber.name,
                      },
                      {
                        kind: 'favour',
                        amount: 'fiberNum *' + fiberReward,
                      },
                      {
                        kind: 'speech',
                        character: needleFairyName,
                        text: `"If you bring me more ${heartFiber.name}s, then I'll exchange them for more favour. Now, off with you, I'm busy."`,
                      },
                    ],
                  },
                  {
                    text: `"Not yet"`,
                    children: [
                      {
                        kind: 'speech',
                        character: needleFairyName,
                        text: `"Well, best get back to it then. Off with you."`,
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
        },
      ],
      encounters: [],
      locations: [
        {
          kind: 'static',
          location: secondMountainName,
          condition: '1',
        },
      ],
    },
  ],
  condition: needleFairyUnlocked,

  image: image,
  poses: {
    angry: needleFairyAngryPose,
    laughing: needleFairyLaughingPose,
    offering: needleFairyOfferingPose,
    pointing: needleFairyPointingPose,
    sad: needleFairySadPose,
    shouting: needleFairyShoutingPose,
    smiling: needleFairySmilingPose,
    thoughtful: needleFairyThoughtfulPose,
    weary: needleFairyWearyPose,
    worried: needleFairyWorriedPose,
  },
  portrait: portraitAsset,

  imageOverride: [
    {
      condition: needleFairyDisappearedFlag,
      image: spiritImage,
      poses: {
        angry: needleFairySpiritAngryPose,
        laughing: needleFairySpiritLaughingPose,
        pointing: needleFairySpiritPointingPose,
        shouting: needleFairySpiritShoutingPose,
        smiling: needleFairySpiritSmilingPose,
        thoughtful: needleFairySpiritThoughtfulPose,
        weary: needleFairySpiritWearyPose,
        worried: needleFairySpiritWorriedPose,
      },
      portrait: spiritPortrait,
    },
  ],
};

export const youngNeedleFairy: Character = {
  gender: 'female',
  name: 'Young Needle Fairy',
  displayName: 'Cultivator',
  allegiance: 'Nine Mountains',
  bio: '',
  image: youngImage,
  poses: {
    smug: youngNeedleFairySmugPose,
    stern: youngNeedleFairySternPose,
  },
  portrait: youngPortrait,
  condition: '0',
  definitions: [],
};
