import {
  forgeOrphanBackground,
  alchemistsApprenticeBackground,
  herbTenderBackground,
  gamblersDredgeBackground,
  fallenNobleBackground,
  streetUrchinBackground,
  beastSurvivorBackground,
  troubadourBackground,
} from '../childBackgrounds';
import type { EventStep, TriggeredEvent } from '../../types/event';
import type { Quest, QuestStep } from '../../types/quest';
import {
  festivalBaker,
  festivalElder,
  festivalLoremaster,
  festivalTrainer,
} from '../characters/tutorialFestivalCharacters';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';
import {
  festivalCopper,
  festivalDumpling,
  perfectFestivalDumpling,
  festivalDumplingRecipe,
  festivalIngredients,
  heavenlyCarving,
} from '../items/tutorialFestivalItems';
import { controlPillMap } from '../items/pills/craftingPills/controlPill';
import { festivalFinalist } from '../monsters/festivalFinalist';
import { qiBlock, qiPunch } from '../techniques/none/newGame';
import {
  backgroundFlag,
  flag,
  itemFlag,
  techniqueMasteryFlag,
  craftingActionMasteryFlag,
} from '../../util/flag';
import { wornCauldron } from '../items/cauldron/wornCauldron';
import { decayedDagger } from '../items/artefacts/decayedDagger';
import { rustedTalisman } from '../items/talisman/rustedTalisman';
import { tatteredPlateMail } from '../items/clothing/tatteredPlateMail';
import { fadingClouds } from '../items/mount/fadingCloud';
import {
  festivalBakeryLocationId,
  festivalLocationId,
  liangTiaoVillageName,
} from '../locations/locationNames';
import {
  festivalBakeryVisited,
  festivalBakingAccepted,
  festivalEnded,
  festivalManualChosen,
  festivalStewardPromptSeen,
  festivalShoppingAccepted,
  festivalTidaoMet,
  festivalTournamentAccepted,
  festivalTournamentWon,
  festivalTournamentCompleted,
  festivalTournamentHealed,
  festivalTournamentPaid,
  festivalTrainingAccepted,
} from '../tutorial/festivalFlags';
import { createQuestionAnswerList } from '../../util/createQuestionAnswerList';
import { announcer } from '../characters/announcer';
import { craftingTechniques } from '../crafting/allActions';

const festivalRequestReward = 10;
const festivalReputationReward = 1;
const festivalReputationStep = (): EventStep => ({
  kind: 'reputation',
  amount: String(festivalReputationReward),
  name: liangTiaoVillageName,
});
const request = (quest: Omit<Quest, 'category' | 'rewards' | 'failureCondition'>): Quest => ({
  ...quest,
  category: 'requestBoard',
  rewards: [
    { kind: 'money', amount: festivalRequestReward },
    {
      kind: 'reputation',
      amount: festivalReputationReward,
      name: liangTiaoVillageName,
    },
  ],
  failureCondition: festivalEnded,
});

export const festivalBakeryIntroduction: EventStep[] = [
  { kind: 'location', location: festivalBakeryLocationId },
  {
    kind: 'text',
    text: 'Hot air washes over you as you enter the Furnace Pagoda. Behind its carved doors, sugar and flour and tall ovens have taken the place of spiritual herbs and alchemical cauldrons. Bakers work busily kneading and shaping dough, and a constant stream of finished food flows out the doors to the stalls beyond.',
  },
  {
    kind: 'speech',
    character: festivalBaker.name,
    text: `"Mind your bakes! Liang Tiao will not be seen to serve sub-standard food to our guests! You!" He points to a baker. "You call that proofed? Get it back in the drawer!"`,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: backgroundFlag(forgeOrphanBackground.name),
        children: [
          {
            kind: 'speech',
            character: festivalBaker.name,
            pose: 'smiling',
            text: `The baker clears a place for you beside the furnace. "Ah, {forename}. You've worked a forge, so you know how to keep the heat steady. We need it gentler for dough. Fill it, bake it, then brush on the glaze. That white powder is the Lu Bu Lin seasoning. Old Fu has an Elder of the Nine Mountain Sect visiting, and I want a dumpling fit to serve her."`,
          },
        ],
      },
      {
        condition: backgroundFlag(alchemistsApprenticeBackground.name),
        children: [
          {
            kind: 'speech',
            character: festivalBaker.name,
            pose: 'offering',
            text: `The baker slides a bowl of dough towards you. "Ah, {forename}. You're used to gathering ingredients for the alchemist. Today you can see the refining through yourself. Fill the dough, bake it, then brush on the glaze. That white powder is the Lu Bu Lin seasoning. Old Fu has an Elder of the Nine Mountain Sect visiting, and I want a dumpling fit to serve her."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: festivalBaker.name,
            pose: 'smiling',
            text: `Turning, he spots you. "Ah, {forename}. Just what we need, another pair of hands. You know the drill, fill the dough, bake it, then brush on the glaze. That white powder is the Lu Bu Lin seasoning. Old Fu has an Elder of the Nine Mountain Sect visiting, and I want a dumpling fit to serve her."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: backgroundFlag(herbTenderBackground.name),
        children: [
          {
            kind: 'text',
            text: `You dip a small spoon into the powder and taste it. Beneath the sweetness, you recognise the bitterness of herbs you used to tend in the sect gardens. The baker makes room for your tray while you work the taste around your tongue.`,
          },
        ],
      },
      {
        condition: 'digestion >= 14',
        children: [
          {
            kind: 'text',
            text: `You dip a small spoon into the powder and taste it. The seasoning tingles against your tongue, then settles into a mild warmth in your stomach, as easily as the bitter medicines you have taken since childhood. Beside you, the baker makes room for your tray.`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'text',
            text: 'You dip a small spoon into the powder and taste it. The seasoning tingles against your tongue while the baker makes room for your tray.',
          },
        ],
      },
    ],
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `equipped_${flag(wornCauldron.name)}`,
        children: [
          {
            kind: 'speech',
            character: festivalBaker.name,
            text: `The baker shifts a stack of trays to make space for your old cauldron. "Set it here, over the heat. Here is the recipe and enough for a few tries. This pill helps you control the furnace. Give me a perfect example if you can, but I'll accept some normal ones too. It all helps today."`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'speech',
            character: festivalBaker.name,
            pose: 'offering',
            text: `"Here is the recipe and enough for a few tries. This pill helps you control the furnace. You can use it while you work. Give me a perfect example if you can, but I'll accept some normal ones too. It all helps today."`,
          },
        ],
      },
    ],
  },
  {
    kind: 'addMultipleItem',
    items: [
      { item: festivalDumplingRecipe, amount: '1' },
      { item: festivalIngredients, amount: '5' },
      { item: controlPillMap.mundane, amount: '1' },
    ],
  },
  { kind: 'flag', flag: festivalBakeryVisited, value: '1', global: true },
  { kind: 'changeScreen', screen: 'recipe' },
];

export const festivalBakingQuest = request({
  name: 'A Tray for the Festival',
  acceptFlags: { [festivalBakingAccepted]: 1 },
  description:
    'The bakery needs another pair of hands. Visit the Furnace Pagoda, make a glazed dumpling, and bring it to the baker.',
  steps: [
    {
      kind: 'condition',
      completionCondition: `${itemFlag(festivalDumpling.name)} >= 1 || ${itemFlag(perfectFestivalDumpling.name)} >= 1`,
      hint: 'Go to the Furnace Pagoda and make a Glazed Festival Dumpling.',
    },
    {
      kind: 'speakToCharacter',
      character: festivalBaker.name,
      hint: 'Bring your dumpling to the baker.',
      event: [
        { kind: 'location', location: festivalBakeryLocationId },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${itemFlag(perfectFestivalDumpling.name)} >= 1`,
              children: [
                { kind: 'removeItem', item: perfectFestivalDumpling, amount: '1' },
                {
                  kind: 'speech',
                  character: festivalBaker.name,
                  pose: 'examining',
                  text: `The baker lifts your dumpling with the tongs and sets it on a small plate. "Look at that glaze! Old Fu can take this straight to the visiting elder. You have earned a little extra for this one."`,
                },
                {
                  kind: 'speech',
                  character: festivalBaker.name,
                  pose: 'offering',
                  text: `The baker counts out twice the usual pay beside your tray. "For the dumpling, and for getting it <i>perfect</i>. You have saved me a job today."`,
                },
                { kind: 'money', amount: String(festivalRequestReward * 2) },
              ],
            },
            {
              condition: '1',
              children: [
                { kind: 'removeItem', item: festivalDumpling, amount: '1' },
                {
                  kind: 'speech',
                  character: festivalBaker.name,
                  pose: 'examining',
                  text: `The baker turns your dumpling over with the tongs. "Nice. Very nice. Sealed all the way round, and no burned glaze. This can go on the tray for the stalls. The rate these are going out, we will be through the lot before the tournaments are over!"`,
                },
                {
                  kind: 'speech',
                  character: festivalBaker.name,
                  pose: 'offering',
                  text: `The baker puts your pay beside the tray. "Here, honest pay for honest work. Ever thought of being a baker?"`,
                },
                { kind: 'money', amount: String(festivalRequestReward) },
              ],
            },
          ],
        },
        festivalReputationStep(),
        { kind: 'flag', flag: 'openingBakingDone', value: '1', global: true },
      ],
    },
  ],
});

export const festivalShoppingQuest = request({
  name: 'Offering for the Shrine',
  acceptFlags: { [festivalShoppingAccepted]: 1 },
  description:
    'Zuang Fu wants the shrine ready when the visiting cultivators pay their respects to Lu Bu Lin. Sell his old candleholder at the visiting market and buy a Heavenly Carving for the offering.',
  steps: [
    {
      kind: 'speakToCharacter',
      character: festivalElder.name,
      hint: 'Ask Zuang Fu about the Heavenly Carving.',
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: fadingClouds.map((cloud) => `equipped_${flag(cloud.name)}`).join(' || '),
              children: [
                {
                  kind: 'text',
                  text: `You guide your cloud to the foot of the shrine steps and step down beside Zuang Fu. He is wiping candle wax from the ledge beneath the carved stars, and gives the cloud a wide berth as he turns to you.`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'You find Zuang Fu at the shrine, wiping candle wax from the ledge beneath the carved stars. He folds the cloth over the blackened patch and scrubs again before turning to you.',
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: festivalElder.name,
          pose: 'smiling',
          text: `As you watch, he turns a crumpled lump of copper over in his hands. "Look at this. Barely a month ago it was a masterpiece. The beast wave last month crushed it to this, but the copper is still worth something. Could you take it to the visiting market, sell it, and put the money towards a <itm>${heavenlyCarving.name}</itm> from the travelling vendor?"`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: backgroundFlag(gamblersDredgeBackground.name),
              children: [
                {
                  kind: 'speech',
                  character: festivalElder.name,
                  text: `"After those years serving the gambling tables, you've seen enough people trying to pass off rubbish at a fine price. Check the carving before you pay for it. The cultivators will pay their respects here before the contests, and I want something fit to hang on the shrine."`,
                },
              ],
            },
            {
              condition: backgroundFlag(fallenNobleBackground.name),
              children: [
                {
                  kind: 'speech',
                  character: festivalElder.name,
                  text: `"You'll have seen better carvings in your family's house, I expect. We have the price of a modest one. Choose it well. The cultivators will pay their respects here before the contests, and I want something fit to hang on the shrine."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: festivalElder.name,
                  text: `"The visiting cultivators will pay their respects here before the contests. It is important that we show them that Liang Tiao still respects the old ways, and that we remember who keeps us safe. Even little things like the ornamentation on the shrine matter. Make sure you buy a good one."`,
                },
              ],
            },
          ],
        },
        { kind: 'addItem', item: festivalCopper, amount: '1' },
      ],
    },
    {
      kind: 'sell',
      item: festivalCopper.name,
      amount: 1,
      hint: 'Sell the Old Copper Lump at the visiting market.',
    },
    {
      kind: 'collect',
      item: heavenlyCarving.name,
      amount: 1,
      character: 'Festival Travelling Vendor',
      hint: 'Buy a Heavenly Carving from the travelling vendor.',
    },
    {
      kind: 'speakToCharacter',
      character: festivalElder.name,
      hint: 'Give the Heavenly Carving to the elder.',
      event: [
        { kind: 'removeItem', item: heavenlyCarving, amount: '1' },
        {
          kind: 'speech',
          character: festivalElder.name,
          pose: 'examining',
          text: `Zuang Fu takes the carving from you by its cord and hangs it beneath the stars above the shrine. "There. A fitting tribute to Lu Bu Lin. I'm sure with an offering of this quality the village can't be criticized for lacking respect in the progenitors."`,
        },
        {
          kind: 'speech',
          character: festivalElder.name,
          pose: 'offering',
          text: `Zuang Fu drops your pay into your palm. "Thank you, {forename}. I know I can always rely on you to be of service."`,
        },
        { kind: 'money', amount: String(festivalRequestReward) },
        festivalReputationStep(),
        { kind: 'flag', flag: 'openingShoppingDone', value: '1', global: true },
      ],
    },
  ],
});

export const festivalTrainingMixedStanceStep: QuestStep = {
  kind: 'condition',
  completionCondition: 'stancesWithMixedTechniques >= 1',
  hint: 'Edit a stance to include both Qi Punch and Qi Block.',
};

export const festivalTrainingTechniqueMasteryStep: QuestStep = {
  kind: 'condition',
  completionCondition: `${techniqueMasteryFlag(qiPunch.name)} >= 1 || ${techniqueMasteryFlag(qiBlock.name)} >= 1`,
  hint: 'Open Techniques and complete a mastery attempt on Qi Punch or Qi Block.',
};

export const festivalTrainingCraftingMasteryStep: QuestStep = {
  kind: 'condition',
  completionCondition: craftingTechniques
    .map((action) => `${craftingActionMasteryFlag(action.name)} >= 1`)
    .join(' || '),
  hint: 'Open Crafting Actions and complete a mastery attempt.',
};

export const festivalTrainingQuest = request({
  name: 'A Volunteer for the Demonstration',
  acceptFlags: { [festivalTrainingAccepted]: 1 },
  description:
    'The visiting instructor needs a volunteer for her festival demonstration. Prepare a fighting stance and your furnace actions, then help her show the villagers how to use them.',
  steps: [
    {
      kind: 'speakToCharacter',
      character: festivalTrainer.name,
      hint: 'Offer to help the visiting instructor with her demonstration.',
      event: [
        {
          kind: 'text',
          text: "You find the visiting instructor outside the Furnace Pagoda, correcting a young villager's guard. Others wait beside a bench piled with manuals. As you approach, she lowers her hands and beckons you over.",
        },
        {
          kind: 'speech',
          character: festivalTrainer.name,
          text: `"Can I help you?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I saw your request for someone to help with the demonstration."`,
              children: [
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: `equipped_${flag(decayedDagger.name)}`,
                      children: [
                        {
                          kind: 'speech',
                          character: festivalTrainer.name,
                          pose: 'pointing',
                          text: `The instructor points to the corroded dagger at your side. "Set your blade on the bench, please. They have learnt the punch and the block separately, but we need to show them how to use the two together. Try Qi Punch on me, and I will block and strike back. Gently, please. We still have the furnace lesson to get through."`,
                        },
                      ],
                    },
                    {
                      condition: '1',
                      children: [
                        {
                          kind: 'speech',
                          character: festivalTrainer.name,
                          pose: 'smiling',
                          text: `"Ah, thank you. They have learnt the punch and the block separately, but we need to show them how to use the two together. Try Qi Punch on me, and I will block and strike back. Gently, please. We still have the furnace lesson to get through."`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: backgroundFlag(streetUrchinBackground.name),
              children: [
                {
                  kind: 'text',
                  text: `You take the boy's place and punch towards her chest. When she turns your arm aside, you start to duck out of reach as you would in a street fight. Her other fist follows you and stops just short of your ribs.`,
                },
              ],
            },
            {
              condition: backgroundFlag(beastSurvivorBackground.name),
              children: [
                {
                  kind: 'text',
                  text: `You take the boy's place and punch towards her chest, keeping your weight forward as you would when driving a beast back. She turns your arm aside and brings her other fist up to your exposed ribs, stopping just short of contact.`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: "You take the boy's place and punch towards her chest. Her forearm catches yours and pushes it aside as she brings her other fist up to your ribs, stopping just short of contact.",
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: festivalTrainer.name,
          text: `She holds her fist still for the villagers to see. "There, a block followed by a counter. Now we will show you how to guard against it." She lowers her hand and turns back to you. "Practise Qi Punch and Qi Block in the same stance. When you are ready, we will repeat this with you blocking my counter."`,
        },
      ],
    },
    festivalTrainingMixedStanceStep,
    {
      kind: 'speakToCharacter',
      character: festivalTrainer.name,
      hint: 'Show the villagers your revised stance with the instructor.',
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'meridians >= 14',
              children: [
                {
                  kind: 'text',
                  text: `You face the instructor again and repeat the punch. Qi runs smoothly through your meridians as she turns it aside, letting you bring up Qi Block before her counter reaches your ribs. She holds her arm against yours and gestures for the villagers to look.`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'You face the instructor again and repeat the punch. She turns it aside as before, but this time you meet her counter with Qi Block. She pauses there, with her arm against yours, and gestures to it.',
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `equipped_${flag(rustedTalisman.name)}`,
              children: [
                {
                  kind: 'speech',
                  character: festivalTrainer.name,
                  pose: 'smiling',
                  text: `"That is the pair together. The punch brings you within reach, and the block protects you when I strike back." She releases your arm and points to your rusted talisman. "That may help you endure a hit, but keep practising the block. Now try mastering one of those techniques. That is how you make it your own."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: festivalTrainer.name,
                  pose: 'smiling',
                  text: `"That is the pair together. The punch brings you within reach, and the block protects you when I strike back." She releases your arm. "For the next part of the lesson, would you try mastering one of those techniques? Mastery is how you truly make a technique your own, and without it you will never be able to call yourself a true martial artist."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'qi < 200',
              children: [
                {
                  kind: 'speech',
                  character: festivalTrainer.name,
                  pose: 'offering',
                  text: `"So, which would you rather improve, your punch or your block? You will have to expend some qi doing it, so drink this. It should give you a touch of qi." She holds out a small vial.`,
                },
                {
                  kind: 'qi',
                  amount: '200',
                },
                {
                  kind: 'speech',
                  character: festivalTrainer.name,
                  pose: 'smiling',
                  text: `"Good, that should be enough. Now, show us what you can do."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'dantian >= 14',
                      children: [
                        {
                          kind: 'speech',
                          character: festivalTrainer.name,
                          text: `"So, which would you rather improve, your punch or your block? You will have to expend some qi doing it. Your dantian holds a good reserve for someone yet to awaken, so we can start straight away. Show us what you can do."`,
                        },
                      ],
                    },
                    {
                      condition: '1',
                      children: [
                        {
                          kind: 'speech',
                          character: festivalTrainer.name,
                          text: `"So, which would you rather improve, your punch or your block? You will have to expend some qi doing it, but I sense you have enough already. Go ahead, show us what you can do."`,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    festivalTrainingTechniqueMasteryStep,
    {
      kind: 'speakToCharacter',
      character: festivalTrainer.name,
      hint: 'Show the instructor your mastered technique.',
      event: [
        {
          kind: 'speech',
          character: festivalTrainer.name,
          pose: 'smiling',
          text: `"Fantastic! As you can see, mastery can provide a host of benefits to a technique. I've seen thousands of variations of even the most simple punch. If any of you manage to become cultivators, you will find your capacity for mastery will grow with each breakthrough too, though I doubt any of you will need to worry about that."`,
        },
        {
          kind: 'speech',
          character: festivalTrainer.name,
          pose: 'smiling',
          text: `She claps her hands together. "But mastery is not just limited to combat. It can apply to your crafting actions too. I'm sure many of you have visited the Furnace Pagoda in your time, but let me set out the groundwork for those who are new to the alchemical arts."`,
        },
        {
          kind: 'speech',
          character: festivalTrainer.name,
          pose: 'offering',
          text: `The instructor lays three crafting manuals on the bench in front of you. "Pass these round, please. These are three simple actions. A fusion, a refine, and a forceful approach to stabilization. Combined, they can be used to draw out impurities, fuse a mixture, and hold it steady as you do so."`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'qi < 200',
              children: [
                {
                  kind: 'speech',
                  character: festivalTrainer.name,
                  pose: 'offering',
                  text: `"These too can be mastered, to the same detail as your fighting techniques. Why don't you show the audience how its done. They also require qi, and you seem a little low, so drink this." She holds out a small vial.`,
                },
                {
                  kind: 'qi',
                  amount: '200',
                },
                {
                  kind: 'speech',
                  character: festivalTrainer.name,
                  pose: 'smiling',
                  text: `"Good, that should be enough. Now, show us what you can do."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: festivalTrainer.name,
                  text: `"These too can be mastered, to the same detail as your fighting techniques. Why don't you show the audience how its done."`,
                },
              ],
            },
          ],
        },
      ],
    },
    festivalTrainingCraftingMasteryStep,
    {
      kind: 'speakToCharacter',
      character: festivalTrainer.name,
      hint: 'Return to help the instructor finish the demonstration.',
      event: [
        {
          kind: 'speech',
          character: festivalTrainer.name,
          pose: 'smiling',
          text: `"Perfect. Mastery is the path to... well, mastery. Don't forget it if you aspire to be of use to cultivators, or if you achieve the heavenly luck of becoming a cultivator yourself."`,
        },
        {
          kind: 'speech',
          character: festivalTrainer.name,
          text: `The instructor turns to you and pulls out a small pouch. "Here, for your help. Having you demonstrate made that much easier. Thank you."`,
        },
        { kind: 'money', amount: String(festivalRequestReward) },
        festivalReputationStep(),
        { kind: 'flag', flag: 'openingTrainingDone', value: '1', global: true },
      ],
    },
  ],
});

export const festivalLoreQuest = request({
  name: 'Stories Beneath the Lanterns',
  description:
    'The previous loremaster died in the recent beast wave. Help the new loremaster prepare for the recital.',
  steps: [
    {
      kind: 'speakToCharacter',
      character: festivalLoremaster.name,
      hint: 'Find the loremaster and help them prepare.',
      event: [
        {
          kind: 'speech',
          character: festivalLoremaster.name,
          pose: 'smiling',
          text: `You find the new loremaster sitting beneath a large tree at the outer edge of the festival. He is surrounded by thick tomes, leafing through and taking notes as he mumbles to himself. "Right right, ascended alongside the court. Explored... hmm... firmament... yes yes. Heavenly sword are coming, got to be accurate."`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: backgroundFlag(troubadourBackground.name),
              children: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `The loremaster looks up at you and sets his notes aside. "{forename}! Come, sit. You've held a crowd with your troupe, so listen for where I lose the thread. I have to get the history right too. Ask me about the six progenitors, and let's see whether I can make the answers worth hearing."`,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `As you approach, he looks up and sets his notes aside. "{forename}! Perfect. Come, come sit. You can help check my knowledge. I have to be accurate for the recital tonight, you know the cultivators will not be happy if I get the details wrong. So, why don't you test me and check if I remember all the details of the six progenitors?"`,
                },
              ],
            },
          ],
        },
        ...createQuestionAnswerList(
          'lore',
          [
            {
              question: `"Who was the Progenitor of Blood?"`,
              answer: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `"Ru Gong. The first progenitor. No one knows how long ago he lived, but it is written that it was a time before alchemy, artefacts, the other schools, or any other luxuries we have today. An era of beasts reigning supreme and a time when humanity was on the brink of extinction. He was the first true cultivator, the first to discover a new school of qi techniques, and the first to ascend."`,
                },
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  pose: 'thoughtful',
                  text: `"How he managed such a feat without the aid of what we take for granted today is a mystery. But we have him to thank for bringing the blood techniques into the world and allowing us the strength to not just survive, but to conquer."`,
                },
              ],
            },
            {
              question: `"Who was the Progenitor of Blossom?"`,
              answer: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  pose: 'thoughtful',
                  text: `"Dong Tiang. The second progenitor. It is said that when he came into his power it was in opposition the demonic clans that ruled the land after Ru Gong ascended. His arts were those of growth and decay, and he was the first to form an empire that united the lands of Linghe under a single banner. In fact, his capital was not far from here, at the center of the Nine Mountains."`,
                },
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `"The art of alchemy is also said to have been founded by him. Breakthrough pills are probably the most impactful of those inventions, allowing cultivators to progress with far less risk. This might be why he is considered the most important of the ancient progenitors."`,
                },
              ],
            },
            {
              question: `"Who was the Progenitor of Fist?"`,
              answer: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `"Ying Meihua. The third progenitor, and the founder of the Nine Mountain Sect. By her time, Dong Tiang's empire was falling apart after their emperor ascended. She turned to studying the spirit beasts, those creatures that could tear apart a trained cultivator with tooth and claw. Somehow, she learned to draw their power into her own body. That was the beginning of the Fist school."`,
                },
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  pose: 'thoughtful',
                  text: `"What always struck me about her story is what she started. At first she taught her friends, and then their children. Then their friends. More and more started to gather around her. The founding of the tradition of the sects, high upon the Nine Mountains. A shared bond of likeminded folk, facing the world together."`,
                },
              ],
            },
            {
              question: `"Who was the Progenitor of Cloud?"`,
              answer: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  pose: 'thoughtful',
                  text: `"Diao Gian. The fourth progenitor. She was born into a noble family, with all the advantages you would expect, and devoted her life to finding out how the world worked. Her discoveries gave her command over the sky itself and brought the Cloud arts into the world. A lifelong search for true freedom, the texts call it. And with that power, she flew high above the world, into the Firmasphere, far above anything people had explored before."`,
                },
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `"The travellers speak of lightning that hangs over Shen Henda even when the skies are clear. Of great bolts, lancing down to strike those beasts who would threaten the land. House Gian continue her legacy, protecting us from on high. We must always be grateful for such benevolence."`,
                },
              ],
            },
            {
              question: `"Who was the Progenitor of Weapon?"`,
              answer: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `"Te Jinshu. The fifth progenitor, the Azurite Emperor. A frail man in an age of beast waves and cultivators killing one another. Unable to fight himself, he instead learnt to shape metal to fight for him. It is said he then had an epiphany, and managed to imbue it with qi close to a soul. Before anyone knew it, there were armies of metal puppets marching across the land at his command, crushing all those who would oppose his rise to emperor."`,
                },
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  pose: 'pointing',
                  text: `"His work gave us the Weapon arts and artefact crafting. Flying swords, protective treasures, all those things you see hanging from the visiting cultivators' belts owe something to him. His great workshops still stand in the wastes north of Shen Henda, though I would leave exploring them to someone with a very good sword and a deathwish to match. Few accounts remain of those who have actually ventured to those deadly places."`,
                },
              ],
            },
            {
              question: `"Who was the Progenitor of Celestial?"`,
              answer: [
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  text: `"Lu Bu Lin. The sixth progenitor, the most recent to ascend, and who we honour today. He was already a powerful Cloud cultivator when he began wondering what lay above the sky. He poured his wealth into a sublime flying sword built to carry him higher than anyone had ever travelled, then set off and vanished for nearly a century. When he returned, he could wield the power of the sun, moon, and stars. Whatever he found up there, it made him powerful enough to bring the lands under his rule."`,
                },
                {
                  kind: 'speech',
                  character: festivalLoremaster.name,
                  pose: 'thoughtful',
                  text: `"He never explained what happened during those missing years, which is the part everyone wants to know of course. He established the Yichan Court, brought peace to the lands, and left behind a tomb full of trials and teachings before ascending. Cultivators still venture into it seeking his inheritance. Power left by a progenitor is surely going to shake the world when it is found. I hope that I am long dead before such a calamity happens."`,
                },
              ],
            },
          ],
          {
            question: `"I think you're ready."`,
            answer: [
              {
                kind: 'speech',
                character: festivalLoremaster.name,
                pose: 'weary',
                text: `The loremaster looks down at his notes, then closes the tome on his knee with a sigh. "Well, I guess it'll have to do. Personally I would have liked a few more years of study before I stepped forward, but the beast waves really are unpredictable. Master Wangu, the previous loremaster, really shouldn't have gone up to the walls."`,
              },
              {
                kind: 'speech',
                character: festivalLoremaster.name,
                pose: 'weary',
                text: `"Well, what's done is done, and now I am the loremaster. I hope the cultivators approve of my recital."`,
              },
              {
                kind: 'speech',
                character: festivalLoremaster.name,
                text: `He counts out a few spirit stones and presses them into your hand. "For your help, {forename}. Go and enjoy the festival. I think I'm going to practise a couple more times. Just in case."`,
              },
              { kind: 'money', amount: String(festivalRequestReward) },
              festivalReputationStep(),
              { kind: 'flag', flag: 'openingLoreDone', value: '1', global: true },
            ],
          },
          true,
        ),
      ],
    },
  ],
});

export const festivalTidaoQuest = request({
  name: 'An Uninvited Guest',
  description:
    'A visiting elder wants the riverbank cleared. Zuang Fu needs your help moving the stalls without losing the food and offerings laid out there.',
  steps: [
    {
      kind: 'event',
      hint: 'Join the elder beside the river.',
      event: {
        location: festivalLocationId,
        steps: [
          {
            kind: 'text',
            text: 'Zuang Fu waves you over from a stall by the river. Bowls and serving plates cover its counter, but the vendors have stopped serving. A woman in fine robes stands between them and the riverbank, holding a strange device in her hands, power radiating from her in waves.',
          },
          {
            kind: 'setMultiCharacter',
            left: [festivalElder.name],
            right: [tidaoFeng.name],
          },
          {
            kind: 'speech',
            character: festivalElder.name,
            text: `Zuang Fu draws you beside the loaded counter. "{forename}, help me with these bowls. This food is for the offerings, honoured Elder. Give us time to carry it away and we will make room for you."`,
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'stern',
            text: `"You have had all day to deliver the offerings. Now move. I am doing work far beneath my station. Clear the riverbank."`,
          },
          {
            kind: 'speech',
            character: festivalElder.name,
            text: `"Of course, of course, honoured Elder." He turns and gestures to you. "{forename}, please help me move these."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Start moving a stall',
                children: [],
              },
            ],
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: 'muscles >= 14',
                children: [
                  {
                    kind: 'text',
                    text: `You carry the serving plates to the next stall further up the riverbank, then grip the emptied counter and lift one end clear of the ground. Its weight settles easily into your arms. As you turn to ask someone to take the other end, a vibrant petal darts beneath it and wrenches it out of your hands.`,
                  },
                ],
              },
              {
                condition: '1',
                children: [
                  {
                    kind: 'text',
                    text: 'You carry the serving plates to the next stall further up the riverbank, then turn to the emptied counter. Before you can step a foot in that direction a vibrant petal flashes out from behind the Elder, darts under the counter, and sends it flying.',
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The riverbank falls to silence as the wooden stall tumbles through the air, almost seeming to move in slow motion. Then it crashes to the floor far up the riverbank, bouncing and tumbling before finally coming to a halt.',
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            pose: 'angry',
            text: `"I said <i>clear it</i>. You've had more than enough time, and I won't wait any longer for a pack of fools to get moving." She looks up at the sky. "Time is of the essence."`,
          },
          {
            kind: 'speech',
            character: festivalElder.name,
            text: `"Elder, please-"`,
          },
          {
            kind: 'text',
            text: 'Before he can finish she sweeps a hand once more. Petals billow out, forming into a ring that explodes out from her. Bowls, tables, even the grass itself is torn up and pushed away. Moments later, there is nothing but a perfect circle of earth around her.',
          },
          {
            kind: 'speech',
            character: tidaoFeng.name,
            text: `"There. Now pick that detritus up and get it away." She says, raising the strange device up to the heavens. It begins to spin. "And ensure none disturb me."`,
          },
          {
            kind: 'speech',
            character: festivalElder.name,
            pose: 'bowing',
            text: `"Of course, as you wish, honoured Elder." Zuang Fu says, bowing deeply. When he rises, he gestures to the stunned vendors to help him clear the fallen offerings. The riverbank bustles into motion.`,
          },
          {
            kind: 'text',
            text: 'You step up to help with the clearing, keeping an eye on the visiting Elder. As you work she pulls a vial from her spatial ring, tipping it to pour a ring of dark resin over the cleared ground. Then, she kneels and begins to carve into it, filling the lines with golden metal as she does so.',
          },
          {
            kind: 'speech',
            character: festivalElder.name,
            pose: 'weary',
            text: `"Best to leave her alone, {forename}." Zuang Fu says, clapping you on the shoulder and pulling you around. "I've heard stories of the Fifth Elder of the Nine Mountain Sect, and none have ever mentioned her being this forceful. Whatever she is doing, I'd wager it's a difficult undertaking. And what is dangerous for someone like her is deadly to people like us."`,
          },
          {
            kind: 'speech',
            character: festivalElder.name,
            pose: 'bowing',
            text: `"Thank you for helping me, as always. Here, take this and enjoy the festival." He says, putting a pouch in your hands, before looking over his shoulder with narrowed eyes. "Nothing good comes from getting muddled up in the affairs of cultivators. Be sure to keep yourself far away from this, you hear."`,
          },
          { kind: 'money', amount: String(festivalRequestReward) },
          festivalReputationStep(),
          { kind: 'flag', flag: festivalTidaoMet, value: '1', global: true },
        ],
      },
    },
  ],
});

export const festivalTournamentQuest = request({
  name: 'A Place in the Ring',
  description:
    'The tournament steward needs one more contestant for the village bouts. Enter the tournament, then visit the healer to recuperate.',
  acceptFlags: { [festivalTournamentAccepted]: 1 },
  steps: [
    {
      kind: 'condition',
      hint: 'Visit the Tournament Grounds and take part in the tournament.',
      completionCondition: `${festivalTournamentCompleted} || ${festivalManualChosen}`,
    },
    {
      kind: 'condition',
      hint: 'Visit the healer and recuperate after the tournament.',
      completionCondition: `${festivalTournamentHealed} || ${festivalManualChosen}`,
    },
  ],
});

export const festivalTournament: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${festivalTournamentCompleted} || ${festivalManualChosen}`,
        children: [
          {
            kind: 'text',
            text: 'The ring has emptied. You can still hear people arguing over the bouts as the stewards roll up the ropes.',
          },
          { kind: 'exit' },
        ],
      },
    ],
  },
  {
    kind: 'text',
    text: 'You arrive at the arena grounds as the tournament is thoroughly underway. Flashes of light explode from each competitor, slamming into one another so fast it seems a blur to your eyes. Every now and again the formation inlaid under the tournament ground flares, shielding the crowd from the deadly display unfolding before them.',
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: 'eyes >= 14',
        children: [
          {
            kind: 'text',
            text: `You follow the loose-robed man's movements through the flashes of light. He lowers his shoulders beneath the spray and drives forward under a deep black shadow. You can see him opening his hand before the beam erupts. His opponent's cyan barrier shatters, throwing her against the edge of the ring.`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'text',
            text: 'You watch in awe as a man in a loose robe ducks a spray of light that illuminates the ring, a deep black shadow encompassing his body. Then he flickers and is suddenly before his opponent, hand opening and unleashing a beam of brilliant power. A cyan shimmer around his opponent shatters with a pulse of qi, and the woman flies back to slam into the barrier, before falling limp with a groan.',
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: announcer.name,
    pose: 'shouting',
    text: `"What a strike! Fen Gu of the Nine Mountains sends his opponent flying, and seals the match! We have our second semi-finalist, and what a pair they are!" A man roars, his voice carrying over the crowd from his place atop a raised dais.`,
  },
  {
    kind: 'text',
    text: 'As the next competitors enter the ring, you make your way to the steward beside the dais to ask about his request. Villagers crowd around his table, tightening straps and checking their equipment as they wait to give their names. He checks each name against his list while thunder crashes from the ring behind you.',
  },
  {
    kind: 'speech',
    character: genericMaleCultivator.name,
    pose: 'smiling',
    nameOverride: 'Arena Steward',
    text: `"Here about the request? Good! I need one more contestant. We start as soon as the cultivators finish, so I need everyone ready." He turns his list towards you.`,
  },
  {
    kind: 'choice',
    choices: [{ text: 'Enter the village tournament', children: [] }],
  },
  {
    kind: 'text',
    text: 'You add your name to the list and check your equipment, then warm up beside the other village contestants as the remaining cultivator bouts play out. Flashes of qi light the faces around you, and each fresh roar from the crowd sends people craning to see past the table. By the time the steward has paired you off, the announcer is calling the result of the final.',
  },
  {
    kind: 'speech',
    character: announcer.name,
    pose: 'shouting',
    text: `"Fen Gu takes the championship!" The announcer shouts over the cheering. "What a brilliant display of mastery of the celestial arts! He has truely done the Celestial Emperor proud!"`,
  },
  {
    kind: 'speech',
    character: genericMaleCultivator.name,
    nameOverride: 'Arena Steward',
    text: `"And that means you're about to be up." The steward says, turning to you. "Once the cultivators clear the arena go out there and show them that Liang Tiao makes fighters yet."`,
  },
  {
    kind: 'text',
    text: "It doesn't take long for you to be called up. You enter the arena to the shouts of the crowd, both familiar and visiting faces surrounding you in the crowd.",
  },
  {
    kind: 'speech',
    character: announcer.name,
    pose: 'shouting',
    text: `"Let's welcome our new competitors!" The announcer roars. "Though they may lack the mastery of the schools our previous competitors had, do not underestimate their fire. They are scrappy sorts! Let's see who can emerge victorious!"`,
  },
  {
    kind: 'conditional',
    branches: [
      {
        condition: `equipped_${flag(tatteredPlateMail.name)}`,
        children: [
          {
            kind: 'text',
            text: `The early bouts leave sweat running beneath your battered plate mail. You tighten a loose strap between rounds, then return to the ring. In the semi-final, you catch your opponent with his guard down and send him stumbling out. The steward calls the bout in your favour, and the crowd takes up your name.`,
          },
        ],
      },
      {
        condition: 'flesh >= 14',
        children: [
          {
            kind: 'text',
            text: `The early bouts leave your sleeves dusty and your forearms reddened, but you keep your guard steady through the blows. Between rounds you rub the marks while the other contestants nurse swelling bruises. In the semi-final, you catch your opponent with his guard down and send him stumbling out of the ring. The steward calls the bout in your favour, and the crowd takes up your name.`,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'text',
            text: 'And then, the tournament is on. The early bouts leave you breathing hard, sweat running beneath your armour as you push through to the next round. In the semi-final, you catch your opponent with his guard down and send him stumbling out of the ring. The steward calls the bout in your favour, and the crowd takes up your name.',
          },
        ],
      },
    ],
  },
  {
    kind: 'speech',
    character: announcer.name,
    pose: 'shouting',
    text: `"And that settles it! Two contestants left, one last bout! {forename}, back into the ring! Let us see who takes the village prize!"`,
  },
  {
    kind: 'text',
    text: 'You step back into the ring, your sleeves dusty and your forearms aching from the earlier bouts. Across from you, the last contestant winds a strip of cloth tighter around his knuckles.',
  },
  {
    kind: 'speech',
    character: genericMaleCultivator.name,
    pose: 'smug',
    nameOverride: 'Village Finalist',
    text: `"{forename} is it? Nice fighting, but you won't be besting me. Hope you enjoy being second place!"`,
  },
  {
    kind: 'combat',
    enemies: [festivalFinalist],
    isSpar: true,
    soloOnly: true,
    victory: [
      {
        kind: 'text',
        text: 'With one final blow you send your opponent reeling, before tumbling to the floor outside the ring. The steward lifts your wrist above your head while the people nearest the ring call out your name.',
      },
      { kind: 'flag', flag: festivalTournamentWon, value: '1', global: true },
    ],
    defeat: [
      {
        kind: 'text',
        text: "His final punch sends you reeling out of the ring, tumbling to the ground at the feet of the crowd. You push yourself up as the steward raises your opponent's wrist and the people around you roar his name.",
      },
    ],
  },
  { kind: 'flag', flag: festivalTournamentCompleted, value: '1', global: true },
  {
    kind: 'speech',
    character: genericMaleCultivator.name,
    pose: 'bowing',
    nameOverride: 'Arena Steward',
    text: `"Thank you for stepping in, {forename}. That's your pay. Go see the healer and get yourself looked at."`,
  },
  { kind: 'money', amount: String(festivalRequestReward) },
  festivalReputationStep(),
  { kind: 'flag', flag: festivalTournamentPaid, value: '1', global: true },
];

export const festivalStewardReminder: TriggeredEvent = {
  name: 'festivalStewardReminder',
  trigger: `${festivalTournamentCompleted} && ${festivalTournamentHealed} && ${festivalStewardPromptSeen} == 0`,
  screens: ['location'],
  locations: [festivalLocationId],
  event: {
    location: festivalLocationId,
    steps: [
      {
        kind: 'conditional',
        branches: [
          {
            // A save from the recruiter flow may be waiting for its tournament pay.
            condition: `${festivalTournamentPaid} == 0 && ${festivalManualChosen} == 0`,
            children: [
              { kind: 'money', amount: String(festivalRequestReward) },
              festivalReputationStep(),
              { kind: 'flag', flag: festivalTournamentPaid, value: '1', global: true },
            ],
          },
        ],
      },
      { kind: 'flag', flag: festivalStewardPromptSeen, value: '1', global: true },
      {
        kind: 'conditional',
        branches: [
          {
            condition: backgroundFlag(herbTenderBackground.name),
            children: [
              {
                kind: 'text',
                text: `As you leave the healer, you think back to the cultivators' bouts. <i>Fen Gu of the Nine Mountains</i>, the announcer called him. You used to tend the sect's herb gardens. You could go back to the arena and ask the steward what he knows about the other major sects.`,
              },
            ],
          },
          {
            condition: '1',
            children: [
              {
                kind: 'text',
                text: `As you leave the healer, you think back to the cultivators' bouts. <i>Fen Gu of the Nine Mountains</i>, the announcer called him. You could go back to the arena and ask the steward what he knows about the major sects.`,
              },
            ],
          },
        ],
      },
    ],
  },
};

const festivalStewardNineMountains: EventStep = {
  kind: 'speech',
  character: genericMaleCultivator.name,
  nameOverride: 'Arena Steward',
  text: `"Ying Meihua founded the sect. She learned to draw on the strength of spirit beasts and taught what she knew to her friends and their children. That's where the Fist arts began. The Blossom arts go back further, to Dong Tiang. It's said that his capital once stood in the same valley the sect calls home."`,
};

export const festivalSteward: EventStep[] = [
  {
    kind: 'text',
    text: 'You find the steward beside the dais, folding up the list of contestants. He looks up as you approach.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: '"The announcer said Fen Gu was from the Nine Mountains. What can you tell me about the sects?"',
        showCondition: `${backgroundFlag(herbTenderBackground.name)} == 0`,
        children: [
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Arena Steward',
            text: `"I've picked up a bit over the years. Who did you want to ask about?"`,
          },
        ],
      },
      {
        text: `"I used to tend the Nine Mountain Sect's herb gardens. What can you tell me about the sects?"`,
        showCondition: backgroundFlag(herbTenderBackground.name),
        children: [
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Arena Steward',
            text: `"You know the gardens, then. That's one corner of the sect. What else did you want to know?"`,
          },
        ],
      },
      { text: 'Thank the steward and leave', children: [{ kind: 'exit' }] },
    ],
  },
  { kind: 'label', label: 'festivalStewardQuestions' },
  {
    kind: 'choice',
    choices: [
      {
        text: '"What can you tell me about the Nine Mountains?"',
        showCondition: `${backgroundFlag(herbTenderBackground.name)} == 0`,
        children: [
          festivalStewardNineMountains,
          { kind: 'gotoLabel', label: 'festivalStewardQuestions' },
        ],
      },
      {
        text: '"What else can you tell me about the Nine Mountains?"',
        showCondition: backgroundFlag(herbTenderBackground.name),
        children: [
          festivalStewardNineMountains,
          { kind: 'gotoLabel', label: 'festivalStewardQuestions' },
        ],
      },
      {
        text: '"What do you know about the Heavenly Sword?"',
        children: [
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Arena Steward',
            text: `"Lu Bu Lin studied with them back when he practised Cloud arts. A traveller from the north once told me their founder led survivors of a beast wave to the mountains. They settled there, and he went on to found the sect. These days, when a Falling Star comes down, Heavenly Sword disciples are usually among the first to reach it."`,
          },
          { kind: 'gotoLabel', label: 'festivalStewardQuestions' },
        ],
      },
      {
        text: '"What about the Jade Serpent?"',
        children: [
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Arena Steward',
            text: `"I don't know much about the Jade Serpent, to be honest. They don't come out this way much. I know they keep beasts from reaching the settlements near the Jade Forest through the watchtowers they maintain, and that they primarily teach the blood arts of Ru Gong and weapon arts of Te Jinshu."`,
          },
          { kind: 'gotoLabel', label: 'festivalStewardQuestions' },
        ],
      },
      { text: 'Thank the steward and leave', children: [] },
    ],
  },
];

export const festivalQuests: Quest[] = [
  festivalBakingQuest,
  festivalShoppingQuest,
  festivalTrainingQuest,
  festivalLoreQuest,
  festivalTidaoQuest,
  festivalTournamentQuest,
];
