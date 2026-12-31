// Art prompt: 1spirit, solo gender-ambiguous character, only one person, xianxia workshop spirit, natural adult proportions, tall slender floating body, face concealed by a smooth bronze-rimmed white mask, white hood and trailing veil, one visible violet spectral hand, attentive idle hover, layered white and pale-blue crafting robes, copper seal disc at the chest, long ribbon sleeves, drifting smoke hems, no legs visible
import forgeSpiritImg from '../../assets/npc/forgeSpirit.png';
import forgeSpiritExaminingPose from '../../assets/npc/forgeSpirit-examining.png';
import forgeSpiritPointingPose from '../../assets/npc/forgeSpirit-pointing.png';
import forgeSpiritSadPose from '../../assets/npc/forgeSpirit-sad.png';
import forgeSpiritShoutingPose from '../../assets/npc/forgeSpirit-shouting.png';
import forgeSpiritSmilingPose from '../../assets/npc/forgeSpirit-smiling.png';
import forgeSpiritThoughtfulPose from '../../assets/npc/forgeSpirit-thoughtful.png';
import portrait from '../../assets/npc/forgeSpiritPortrait.png';
import {
  Character,
  ShopCharacterInteraction,
  TalkCharacterInteraction,
} from '../../types/character';
import { ChoiceStepChoice } from '../../types/event';
import { tr } from '../../util/translation';
import { delicateRefine } from '../crafting/perfectionActions';
import { riskyActions } from '../crafting/riskyActions';
import { formationMasterMet } from '../events/formationMaster/formationMasterFlags';
import { blueprints } from '../items/blueprints/blueprints';
import { itemMap } from '../items/items';
import { forgePillPrimer } from '../items/material/forgePillPrimer';
import { spiritCoreMap } from '../items/material/spiritCore';
import { heavenflowTabletRecipe } from '../items/recipes/formationPart/heavenflowTabletRecipe';
import { myriadCoreRecipe } from '../items/recipes/artefact/myriadCoreRecipe';
import { myriadMirrorRecipe } from '../items/recipes/formationPart/myriadMirrorRecipe';
import { myriadSpiritSlipRecipe } from '../items/recipes/formationPart/myriadSpiritSlipRecipe';
import { craftingTechniqueItemsMap } from '../items/technique/craftingTechniques';
import { firstMountainName, shouPlainsName, starDrapedPeakName } from '../locations/locationNames';
import {
  bifangFlameAcquired,
  flameOfCreation,
  flameOfCreationQuestGiven,
} from '../quests/flameOfCreation';
import { flameOfTheFallenQuestProgress } from '../quests/flameOfTheFallen';
import {
  spiritCoreGiven,
  forgelordsWorkshopQuest2,
  forgeQuestGiven,
  spiritCoreIIGiven,
  forgelordsWorkshopQuest3,
  spiritCoreIIIGiven,
  forgelordsWorkshopQuest4,
  wastelandIngotQuestOffered,
} from '../quests/forgelordsWorkshop';
import { legacyOfTheMaster, legacyOfTheMasterQuestGiven } from '../quests/legacyOfTheMaster';
import {
  flameOfPurityQuestGiven,
  vaultCrystalRepaired,
  vaultDiscovered,
  vaultRepaired,
} from '../quests/questFlags';
import { forgeWorksQuest, forgeWorksQuestGiven } from '../quests/harmonies/forgeWorksQuest';
import { spectralWand } from '../techniques/none/formations/MO/spectralWand';
import { forgeSpiritName } from './characterNames';
import { toxinCleansingPillRecipeI } from '../items/recipes/pill/toxinCleansingPillRecipe';
import {
  sacrificialControlReagentIIIRecipe,
  sacrificialControlReagentIIRecipe,
  sacrificialControlReagentIRecipe,
  sacrificialControlReagentIVRecipe,
} from '../items/recipes/reagents/sacrificialControlReagentRecipe';
import {
  sacrificialIntensityReagentIIIRecipe,
  sacrificialIntensityReagentIIRecipe,
  sacrificialIntensityReagentIRecipe,
  sacrificialIntensityReagentIVRecipe,
} from '../items/recipes/reagents/sacrificialIntensityReagentRecipe';
import {
  unstableToxinResistReagentIIIRecipe,
  unstableToxinResistReagentIIRecipe,
  unstableToxinResistReagentIRecipe,
  unstableToxinResistReagentIVRecipe,
} from '../items/recipes/reagents/unstableToxinResistReagentRecipe';
import { getCraftingLoadoutLength } from '../../util/getCraftingLoadoutLength';
import { CraftingTechnique } from '../../types';
import { goldenPath } from '../quests/goldenPath';
import {
  pathOfSublimeCrafting,
  pathOfSublimeCraftingComplete,
} from '../quests/pathOfSublimeCrafting';
import {
  discordantFlameAcquired,
  flameOfDiscordance,
  flameOfDiscordanceQuestGiven,
} from '../quests/flameOfDiscordance';
import { flameOfPurity } from '../quests/flameOfPurity';
import { purityCave } from '../locations/pillarCreation/luYuShanLocations/purityCave';

const formationInfoRelayed = 'formationInfoRelayed';
const pathOfSublimeCraftingGiven = 'pathOfSublimeCraftingGiven';
const goldenPathQuestGiven = 'goldenPathQuestGiven';

const forgeSpiritActions: CraftingTechnique[] = [...riskyActions, delicateRefine];

const createNoSpiritCoreChoice = (): ChoiceStepChoice => ({
  text: 'Not yet',
  children: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'sad',
      text: `"What a shame. Anything else I can help you with then?"`,
    },
    {
      kind: 'label',
      label: 'options',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Can you tell me about crafting conditions?"`,
          children: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'smiling',
              text: `"Ahh yes, a key factor in any craft. Each recipe has a number of conditions it can be in, each with some kind of positive or negative effect. Understanding and capitalizing on those effects is the key to truly excelling as a crafter."`,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"There are five possible conditions for a recipe. <itm>Balanced</itm>, <itm>Harmonious</itm>, <itm>Brilliant</itm>, <itm>Resistant</itm>, and <itm>Corrupted</itm>. What these conditions do is dependent on the recipe itself."`,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'pointing',
              text: tr(
                'For example, a <itm>Perfectable</itm> recipe will mean that <itm>Harmonious</itm> grants {num__50_} Qi Control, while <itm>Resistant</itm> has the opposite effect.',
                { num__50_: '<num>+50%</num>' },
              ),
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"You can further control what conditions appear by manipulating the <itm>Harmony</itm> of your craft. But that is a topic for when you have the spiritual sight to truly understand the depths of the crafting arts."`,
            },
            {
              kind: 'gotoLabel',
              label: 'options',
            },
          ],
        },
        {
          text: `"Can I buy some crafting actions?"`,
          showCondition: spiritCoreGiven,
          children: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'smiling',
              text: `"Of course! Take a look."`,
            },
            {
              kind: 'tradeWithCharacter',
              character: forgeSpiritName,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Anything else I can help with?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'options',
            },
          ],
        },
        {
          text: `"Do you know where I can get a stronger crafting flame?"`,
          showCondition: `${bifangFlameAcquired} == 1 && ${flameOfTheFallenQuestProgress} == 0`,
          children: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'thoughtful',
              text: `"Hmm I'm not fully sure. If my memory serves me right, Forgelord's next flame flickered with the power of souls. Maybe searching a place with an abundance of broken and corrupted souls might lead you to it? I'm not sure where such a place would be, however."`,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Anything else I can help with?"`,
            },
            {
              kind: 'gotoLabel',
              label: 'options',
            },
          ],
        },
        {
          text: `"Nothing for now"`,
          children: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"In that case, be seeing you."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
});

const bifangFlameQuestOffer: TalkCharacterInteraction = {
  condition: `craftskill > 50 && ${flameOfCreationQuestGiven} == 0 && ${spiritCoreGiven} == 1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Hello again, Disciple. I see you have been diligently following the most noble path of the crafter, and such dedication urges me to aid you once more. I sense you do not yet wield a true crafting flame."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `It holds up a spectral hand. "That is no slight on you, however. More so a comment on the difficulty of uncovering such crucial items. All great crafters wield such a true flame, as it helps to elevate all aspects of the crafting arts far beyond what lesser flames can impart. Now, Forgelord never shared any specifics on where he discovered the first of his, but I was able to glean some morsels that may be of use."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'pointing',
      text: tr(
        'To the south east of the {value} lies a great lake. It was after an expedition there that he returned with a Flame of Creation. I hope that knowledge puts you on the right track to discovering your own.',
        { value: `<loc>${shouPlainsName}</loc>` },
      ),
    },
    {
      kind: 'quest',
      quest: flameOfCreation.name,
    },
    {
      kind: 'flag',
      flag: flameOfCreationQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Take care, Disciple, and good luck!"`,
    },
  ],
};

const legacyOfTheMasterQuestOffer: TalkCharacterInteraction = {
  condition: `craftskill > 150 && ${legacyOfTheMasterQuestGiven} == 0 && ${spiritCoreGiven} == 1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Hello again, Disciple. It seems you are really shaping up into a true successor of Forgelord's teachings and mentality. A master of crafting in the making. So, there is something I wish to share with you. Come, follow."`,
    },
    {
      kind: 'text',
      text: 'The Forge Spirit leads you deeper into the workshop, around shelves of rotten materials and broken tools. Relics of a time long past, all now buried beneath dust. Finally, it stops in front of a door, the wood warped and cracked but still standing. With a spectral hand, gestures to it.',
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'pointing',
      text: `"This door leads to Forgelord's own chambers. Before he left, he left behind a trial for any who wished to enter, to prove they follow in his footsteps along the mastery of the cauldron and the forge. I believe you are ready to face it."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"If you prevail, I am certain that the secrets you will discover within will help you on your own path. Forgelord hid much, even from the Forge Spirits such as myself, but he always left a trail for those who were willing to follow it. Nurturing the next generation of crafters was always a priority for him."`,
    },
    {
      kind: 'quest',
      quest: legacyOfTheMaster.name,
    },
    {
      kind: 'flag',
      flag: legacyOfTheMasterQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Take care, Disciple, and good luck!"`,
    },
  ],
};

const goldenPathQuestOffer: TalkCharacterInteraction = {
  condition: `craftskill > 35 && ${spiritCoreGiven} == 1 && ${goldenPathQuestGiven} == 0`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"Hello again, Disciple. I see you have been diligently following the most noble path of the crafter, and such dedication urges me to aid you once more. I sense you are ready to take on a new challenge."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'thoughtful',
      text: `"Do you know why Forgelord built this workshop? Here on the first mountain?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"To teach disciples like me?"`,
          children: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'thoughtful',
              text: `"Hmm, not quite. Forgelord never had any interest in teaching anyone. He always said he'd only take on a disciple that was worthy, truly worthy. So no, he did not build this workshop to teach. It was for a far more important reason."`,
            },
          ],
        },
        {
          text: `"To create the best crafting techniques?"`,
          children: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Well, yes, of a sorts. But it is the reason he did it here, of all places, that is important."`,
            },
          ],
        },
        {
          text: `"No idea."`,
          children: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"This place is special, Disciple. Forgelord argued long and hard to be able to set up his workshop here."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'sad',
      text: `"You see, long ago, before the Nine Mountain Sect was founded, people lived here. It was a harsh place, powerful beasts descending from the mountain slopes to ravage those who lived below. A harsh life forming harsh people."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'thoughtful',
      text: `"That environment, that horror, was what birthed the founder, Ying Meihua, and her arts of the Fist. But few really think about those people. How did they survive? Why were they not wiped out, man woman and child alike?"`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'thoughtful',
      text: `"Few these days remember them. But Forgelord did. For those people are true masters of the crafting arts, shaping devices and concoctions of such terrible might it could rival the most powerful of techniques."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"Their way was called the 'Golden Path'. And one of their ancient training grounds lies not far from here. Forgelord himself spent many long moons there, challenging the remnants within to prove himself worthy to inherit their knowledge."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"You too, Disciple, can follow in his footsteps, I'm sure of it. Prove yourself a worthy crafter, and I'm sure you will feel yourself enlightened."`,
    },
    {
      kind: 'quest',
      quest: goldenPath.name,
    },
    {
      kind: 'flag',
      flag: goldenPathQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Take care, Disciple, and good luck!"`,
    },
  ],
};

const formationsDiscussion: TalkCharacterInteraction = {
  condition: `${formationMasterMet} == 1 && ${formationInfoRelayed} == 0`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'examining',
      text: `"Hmm. I sense the delicate energies of formations on you disciple. Much more than one would expect simply walking near them. You must have met some sort of formation user, yes?"`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'thoughtful',
      text: `"The Forgelord was of course a master of formations himself, but he shifted from that focus quickly. He found the techniques of formations to be too limiting, and pursued a more 'pure' form of crafting. However, each person's path is different. While the forgelord believed that utilizing formation cores was too limiting in his pursuit of knowledge, maybe you will find it to be just want you need."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"In any case, I can impart on you some of the knowledge the Forgelord had on formations, perhaps it will assist you."`,
    },
    {
      kind: 'flag',
      flag: formationInfoRelayed,
      value: `1`,
      global: true,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"While all knowledge will help you on your path, part of me hopes to see you become great like the Forgelord did. Good luck, my favourite disciple."`,
    },
  ],
};

const discordanceFlameQuestOffer: TalkCharacterInteraction = {
  condition: `craftskill > 100 && ${spiritCoreGiven} == 1 && ${bifangFlameAcquired} == 1 && ${flameOfDiscordanceQuestGiven} == 0`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"Hello again, Disciple. I see you have come unto a flame of your own, hopefully the task wasn't too difficult. While you were gone I began reviewing my memories, and remembered another flame the Forgelord acquired."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'pointing',
      text: `"To the far east lies the <loc>${
        starDrapedPeakName
      }</loc>. It was after a crafting task in the area that the Forgelord returned with a peculiar flame. He never specified where on the peak he found it, but you've succeeded once now, I believe you can find this one as well!"`,
    },
    {
      kind: 'quest',
      quest: flameOfDiscordance.name,
    },
    {
      kind: 'flag',
      flag: flameOfDiscordanceQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Take care, Disciple, and good luck!"`,
    },
  ],
};

const purityFlameQuestOffer: TalkCharacterInteraction = {
  condition: `craftskill > 500 && ${spiritCoreGiven} == 1 && ${discordantFlameAcquired} == 1 && ${bifangFlameAcquired} == 1 && ${flameOfPurityQuestGiven} != 1 && ${pathOfSublimeCraftingComplete} == 1`,
  notifyCondition: '1',
  event: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Hello again, Disciple. Your recent improvements have shocked me, to say the least. Given your talents, I dug deep and began reviewing my memories, and remembered another flame the Forgelord acquired."`,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"He spoke of a cave far to the north. One that contained a stifling heat, coming from a profoundly pure lake of flame energy. He referred to it as the <loc>${
        purityCave.name
      }</loc>. It was after his exploration of the north and returning with a boy that he revealed the flame he had found. I hope that knowledge puts you on the right track to discovering your own."`,
    },
    {
      kind: 'quest',
      quest: flameOfPurity.name,
    },
    {
      kind: 'flag',
      flag: flameOfPurityQuestGiven,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Take care, Disciple, and good luck!"`,
    },
  ],
};

const bodyForgingShop: ShopCharacterInteraction = {
  introSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Welcome back, my favourite disciple. Looking to learn some new crafting techniques?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"Be seeing you."`,
    },
  ],
  stock: {
    mundane: [],
    bodyForging: [
      ...forgeSpiritActions
        .filter((e) => e.realm === 'bodyForging')
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
      {
        ...toxinCleansingPillRecipeI,
        stacks: 1,
      },
      {
        ...sacrificialControlReagentIRecipe,
        stacks: 1,
      },
      {
        ...sacrificialIntensityReagentIRecipe,
        stacks: 1,
      },
      {
        ...unstableToxinResistReagentIRecipe,
        stacks: 1,
      },
    ],
    meridianOpening: [],
    qiCondensation: [],
    coreFormation: [],
    pillarCreation: [],
    lifeFlourishing: [],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  },
  costMultiplier: 1,
  condition: '1',
};

const meridianOpeningShop: ShopCharacterInteraction = {
  introSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Welcome back, my favourite disciple. Looking to learn some new crafting techniques?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"Be seeing you."`,
    },
  ],
  stock: {
    ...bodyForgingShop.stock,
    bodyForging: [
      ...bodyForgingShop.stock.bodyForging,
      ...forgeSpiritActions
        .filter((e) => e.realm === 'meridianOpening')
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
      { ...itemMap[spectralWand.name], stacks: 1 },
      {
        ...sacrificialControlReagentIIRecipe,
        stacks: 1,
      },
      {
        ...sacrificialIntensityReagentIIRecipe,
        stacks: 1,
      },
      {
        ...unstableToxinResistReagentIIRecipe,
        stacks: 1,
      },
    ],
  },
  costMultiplier: 1,
  condition: '1',
};

const qiCondensationShop: ShopCharacterInteraction = {
  introSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Welcome back, my favourite disciple. Looking to learn some new crafting techniques?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"Be seeing you."`,
    },
  ],
  stock: {
    ...meridianOpeningShop.stock,
    bodyForging: [
      ...meridianOpeningShop.stock.bodyForging,
      ...forgeSpiritActions
        .filter((e) => e.realm === 'qiCondensation')
        .map((e) => ({ ...craftingTechniqueItemsMap[e.name], stacks: 1 })),
      {
        ...blueprints.find((e) => e.room.kind === 'compendium')!,
        stacks: 1,
      },
      { ...myriadCoreRecipe, stacks: 1, valueTier: 2.5 },
      { ...myriadMirrorRecipe, stacks: 1, valueTier: 2.5 },
      { ...myriadSpiritSlipRecipe, stacks: 1, valueTier: 2.5 },
      {
        ...sacrificialControlReagentIIIRecipe,
        stacks: 1,
      },
      {
        ...sacrificialIntensityReagentIIIRecipe,
        stacks: 1,
      },
      {
        ...unstableToxinResistReagentIIIRecipe,
        stacks: 1,
      },
    ],
  },
  costMultiplier: 1,
  condition: '1',
};

const coreFormationShop: ShopCharacterInteraction = {
  introSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      pose: 'smiling',
      text: `"Welcome back, my favourite disciple. Looking to learn some new crafting techniques?"`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: forgeSpiritName,
      text: `"Be seeing you."`,
    },
  ],
  stock: {
    ...qiCondensationShop.stock,
    bodyForging: [
      ...qiCondensationShop.stock.bodyForging,
      {
        ...blueprints.find((e) => e.room.kind === 'compendium')!,
        stacks: 1,
      },
      {
        ...forgePillPrimer,
        stacks: 15,
        valueTier: 3,
      },
      {
        ...heavenflowTabletRecipe,
        stacks: 1,
        valueTier: 4,
      },
      {
        ...sacrificialControlReagentIVRecipe,
        stacks: 1,
      },
      {
        ...sacrificialIntensityReagentIVRecipe,
        stacks: 1,
      },
      {
        ...unstableToxinResistReagentIVRecipe,
        stacks: 1,
      },
    ],
  },
  costMultiplier: 1,
  condition: vaultCrystalRepaired,
};

export const forgeSpirit: Character = {
  gender: 'neutral',
  name: forgeSpiritName,
  allegiance: 'Nine Mountains',
  bio: "A spirit left behind by the fabled Forgelord to manage the workshops on the Nine Mountain Sect's first mountain. Packed to bursting with the crafting knowledge Forgelord learnt throughout the years, it is willing to teach those techniques to any disciple that can prove themselves a worthy enough crafter to learn them.",
  image: forgeSpiritImg,
  poses: {
    examining: forgeSpiritExaminingPose,
    pointing: forgeSpiritPointingPose,
    sad: forgeSpiritSadPose,
    shouting: forgeSpiritShoutingPose,
    smiling: forgeSpiritSmilingPose,
    thoughtful: forgeSpiritThoughtfulPose,
  },
  portrait: portrait,
  condition: forgeQuestGiven,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Early',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'smiling',
              text: `"Hello again, Disciple. Have you brought me a <itm>${spiritCoreMap.bodyForging.name}</itm>?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Here you go"`,
                  condition: {
                    kind: 'item',
                    item: { name: spiritCoreMap.bodyForging.name },
                    amount: 1,
                  },
                  children: [
                    {
                      kind: 'removeItem',
                      item: { name: spiritCoreMap.bodyForging.name },
                      amount: '1',
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'shouting',
                      text: `"Yes, finally!" The Forge Spirit exclaims, before gliding forward to grab at the core in your hand. As the spectral tendrils touch its surface the core disintegrates, and a surge of something flows over and into the spirit.`,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'shouting',
                      text: `"I feel real!" It shouts, before running over and swiping at shelves. Empty containers sail across the room, followed by choking clouds of dust.`,
                    },
                    {
                      kind: 'text',
                      text: 'You cover your mouth as the spirit revels in its restored form, waving a hand in front of your face to try to clear the dust from the air. It takes a long few minutes for the spirit to finally settle down.',
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'thoughtful',
                      text: `"Sorry about that, it's been a long time since I was able to touch anything. Not many of the disciples that come here have any talent these days. You, on the other hand, are something else. Reminiscent of the feel of Forgelord back before... Well, never mind that now."`,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'thoughtful',
                      text: `"During his time here, Forgelord worked on a variety of unstable crafting techniques that would allow him a chance to produce more complex items than he otherwise could have. As you likely saw by the marks around this building, using such techniques does not always produce a successful result, but when it does, it is something spectacular."`,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      text: `"Transferring these techniques requires energy however, so I cannot teach you them for free. But if you have the spirit stones they can all be yours. Take a look."`,
                    },
                    {
                      kind: 'flag',
                      flag: spiritCoreGiven,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'forgeSpiritCore1',
                    },
                    {
                      kind: 'updateCharacterDefinition',
                      character: forgeSpiritName,
                    },
                    {
                      kind: 'tradeWithCharacter',
                      character: forgeSpiritName,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'pointing',
                      text: tr(
                        'You can only slot up to {getCraftingLoadoutLength_result} to use during a craft, with another for each realm you reach and each 200 craft skill you acquire, so make sure you update those you have available before you try to craft.',
                        {
                          getCraftingLoadoutLength_result: `<num>${getCraftingLoadoutLength('bodyForging', 0)}</num>`,
                        },
                      ),
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      text: tr(
                        "If you can bring me a {computed_value} I'll be able to teach you more.",
                        { computed_value: `<itm>${spiritCoreMap.meridianOpening.name}</itm>` },
                      ),
                    },
                    {
                      kind: 'quest',
                      quest: forgelordsWorkshopQuest2.name,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'smiling',
                      text: `"Be seeing you."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                createNoSpiritCoreChoice(),
              ],
            },
          ],
        },
      ],
      shopInteraction: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: firstMountainName,
        },
      ],
      encounters: [],
    },
    {
      kind: 'neutral',
      condition: spiritCoreGiven,
      realm: 'coreFormation',
      realmProgress: 'Early',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Hello again, Disciple. Have you brought me a <itm>${spiritCoreMap.meridianOpening.name}</itm>?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Here you go"`,
                  condition: {
                    kind: 'item',
                    item: { name: spiritCoreMap.meridianOpening.name },
                    amount: 1,
                  },
                  children: [
                    {
                      kind: 'removeItem',
                      item: { name: spiritCoreMap.meridianOpening.name },
                      amount: '1',
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'shouting',
                      text: `"Yes, finally!" The Forge Spirit exclaims, before gliding forward to grab at the core in your hand. As the spectral tendrils touch its surface the core disintegrates, and a surge of something flows over and into the spirit.`,
                    },
                    {
                      kind: 'text',
                      text: 'With an explosion of movement, the spirit races around the room, sending dust clouds flying into the air and letting out a cackle of laughter.',
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'shouting',
                      text: `"Such freedom! Such physicality!" It shouts, before finally settling down. Turning back to you, it folds into a deep bow. "Disciple, you have my utmost gratitude at the gift. It is a debt I will be most eager to repay. With my newfound strength, I can access and impart even more of Forgelord's techniques, so please, take a look."`,
                    },
                    {
                      kind: 'flag',
                      flag: spiritCoreIIGiven,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'forgeSpiritCore2',
                    },
                    {
                      kind: 'updateCharacterDefinition',
                      character: forgeSpiritName,
                    },
                    {
                      kind: 'tradeWithCharacter',
                      character: forgeSpiritName,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      text: tr(
                        "If you can bring me a {computed_value} I'll be able to teach you even more.",
                        { computed_value: `<itm>${spiritCoreMap.qiCondensation.name}</itm>` },
                      ),
                    },
                    {
                      kind: 'quest',
                      quest: forgelordsWorkshopQuest3.name,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'smiling',
                      text: `"Be seeing you."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                createNoSpiritCoreChoice(),
              ],
            },
          ],
        },
        legacyOfTheMasterQuestOffer,
        bifangFlameQuestOffer,
        goldenPathQuestOffer,
        discordanceFlameQuestOffer,
        purityFlameQuestOffer,
      ],
      shopInteraction: [bodyForgingShop],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: firstMountainName,
        },
      ],
      encounters: [],
    },
    {
      kind: 'neutral',
      condition: spiritCoreIIGiven,
      realm: 'coreFormation',
      realmProgress: 'Middle',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Hello again, Disciple. Have you brought me a <itm>${spiritCoreMap.qiCondensation.name}</itm>?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Here you go"`,
                  condition: {
                    kind: 'item',
                    item: { name: spiritCoreMap.qiCondensation.name },
                    amount: 1,
                  },
                  children: [
                    {
                      kind: 'removeItem',
                      item: { name: spiritCoreMap.qiCondensation.name },
                      amount: '1',
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'shouting',
                      text: `"Yes, finally!" The Forge Spirit exclaims, before gliding forward to grab at the core in your hand. As the spectral tendrils touch its surface the core disintegrates, and a surge of something flows over and into the spirit. Immediately, it looks stronger, more corporeal, it's form no longer flickering like a candle in the wind.`,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'smiling',
                      text: '"Thank you, Disciple. Without the efforts of true disciples like yourself, I would have faded away into oblivion. I finally feel strong enough to fire up the cauldrons, and restart the industry this workshop was most known for."',
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'pointing',
                      text: '"Here, there are a few more techniques I can impart. Take a look."',
                    },
                    {
                      kind: 'flag',
                      flag: spiritCoreIIIGiven,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'forgeSpiritCore3',
                    },
                    {
                      kind: 'updateCharacterDefinition',
                      character: forgeSpiritName,
                    },
                    {
                      kind: 'tradeWithCharacter',
                      character: forgeSpiritName,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'smiling',
                      text: '"I owe you a debt of gratitude, but alas, I have reached the limits of my current knowledge to impart. If you seek further teachings, you must look beyond me."',
                    },
                    {
                      kind: 'choice',
                      choices: [
                        {
                          text: `"Where can I seek knowledge?"`,
                          children: [],
                        },
                      ],
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'pointing',
                      text: '"Travel north, beyond the sect and Shen Henda City. In the great expanse of the Northern Wastes beyond, Forgelord constructed another of his workshops."',
                    },
                    {
                      kind: 'quest',
                      quest: forgelordsWorkshopQuest4.name,
                    },
                    {
                      kind: 'flag',
                      flag: wastelandIngotQuestOffered,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      text: '"A word of warning, however. The spirits residing in such a place will be harsh, and if Forgelord has been away from them for as long as he has been away from here, they will be wild. Feral. Dangerous. Enter that workshop with your wits sharp, and your weapons at the ready."',
                    },
                    {
                      kind: 'speech',
                      character: forgeSpiritName,
                      pose: 'smiling',
                      text: '"Good luck, my favourite disciple."',
                    },
                  ],
                },
                createNoSpiritCoreChoice(),
              ],
            },
          ],
        },
        legacyOfTheMasterQuestOffer,
        bifangFlameQuestOffer,
        formationsDiscussion,
        goldenPathQuestOffer,
        discordanceFlameQuestOffer,
        purityFlameQuestOffer,
      ],
      shopInteraction: [meridianOpeningShop],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: firstMountainName,
        },
      ],
      encounters: [],
    },
    {
      kind: 'neutral',
      condition: spiritCoreIIIGiven,
      realm: 'coreFormation',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Hello again, Disciple. Have you found the workshop in the Northern Wastes?"`,
            },
            {
              kind: 'choice',
              choices: [createNoSpiritCoreChoice()],
            },
          ],
        },
        {
          condition: vaultDiscovered,
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Hello again, Disciple. I hope you make good use of the Wasteland Workshop, I know you have the skills to do it justice."`,
            },
          ],
        },
        legacyOfTheMasterQuestOffer,
        bifangFlameQuestOffer,
        formationsDiscussion,
        goldenPathQuestOffer,
        discordanceFlameQuestOffer,
        {
          condition: `${pathOfSublimeCraftingGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'thoughtful',
              text: `"You know, watching you work reminds me of someone. Forgelord had that same hungry look when he first arrived here, never satisfied, always pushing further."`,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Most disciples reach a point where they think they've mastered everything I have to offer. But you... you're different. There's more I could teach, if you're willing to earn it."`,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'thoughtful',
              text: `"What I'm talking about goes beyond anything you've learned so far. Forgelord called it walking the sublime path, but it's not knowledge you can simply be given."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I want to learn whatever you can teach me."`,
                  children: [],
                },
              ],
            },
            {
              kind: 'quest',
              quest: pathOfSublimeCrafting.name,
            },
            {
              kind: 'flag',
              flag: pathOfSublimeCraftingGiven,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'smiling',
              text: `"Good. Then return shortly, and I will set you on the path."`,
            },
          ],
        },
        {
          condition: `${vaultRepaired} == 1 && ${pathOfSublimeCraftingComplete} == 1 && ${forgeWorksQuestGiven} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: `"Now that the Vault is running again, I keep thinking about that great forge at its heart. Forgelord always experimented with the idea of harmony there. I'm sure you could learn a thing or two."`,
            },
            {
              kind: 'quest',
              quest: forgeWorksQuest.name,
            },
            {
              kind: 'flag',
              flag: forgeWorksQuestGiven,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'smiling',
              text: `"Good luck, my favourite disciple."`,
            },
          ],
        },
        purityFlameQuestOffer,
        {
          condition: `${vaultDiscovered} == 1 && ${vaultRepaired} == 0 && ${wastelandIngotQuestOffered} == 0`,
          notifyCondition: '1',
          event: [
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'smiling',
              text: '"I owe you a debt of gratitude, but alas, I have reached the limits of my current knowledge to impart. If you seek further teachings, you must look beyond me."',
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'pointing',
              text: '"Travel north, beyond the sect and Shen Henda City. In the great expanse of the Northern Wastes beyond, Forgelord constructed another of his workshops."',
            },
            {
              kind: 'quest',
              quest: forgelordsWorkshopQuest4.name,
            },
            {
              kind: 'flag',
              flag: wastelandIngotQuestOffered,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              text: '"A word of warning, however. The spirits residing in such a place will be harsh, and if Forgelord has been away from them for as long as he has been away from here, they will be wild. Feral. Dangerous. Enter that workshop with your wits sharp, and your weapons at the ready."',
            },
            {
              kind: 'speech',
              character: forgeSpiritName,
              pose: 'smiling',
              text: '"Good luck, my favourite disciple."',
            },
          ],
        },
      ],
      shopInteraction: [qiCondensationShop, coreFormationShop],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: firstMountainName,
        },
      ],
      encounters: [],
    },
  ],
};
