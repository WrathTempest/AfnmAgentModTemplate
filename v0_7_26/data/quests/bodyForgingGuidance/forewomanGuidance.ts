import { tr } from '../../../util/translation';
import { Quest } from '../../../types';
import { forewomanKuangName } from '../../characters/characterNames';
import { firstElderName } from '../../characters/firstElder';
import { genericMan2 } from '../../characters/genericMan2';
import { genericWoman } from '../../characters/genericWoman';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { forewomanForgingGuidanceUnlocked } from '../../flags/unlockFlags';
import { resentmentPowderRecipe } from '../../items/recipes/breakthrough/resentmentPowderRecipe';
import {
  heianForestName,
  herbGardenName,
  liangTiaoVillageName,
  nineMountainSectName,
  spiritWellName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import { spiritMine } from '../../locations/sect/spiritMine';
import { yinyingMine } from '../../locations/sect/yinyingMine';
import { youngDragonUnlocked } from '../questFlags';

export const forewomanGuidance: Quest = {
  name: "Miner's Forewoman",
  description: tr(
    'The {char_firstElder} has tasked you with introducing yourself to {char_forewomanKuang} and receiving her guidance for your breakthrough.',
    { char_firstElder: firstElderName, char_forewomanKuang: forewomanKuangName },
  ),
  category: 'breakthrough',
  steps: [
    {
      kind: 'condition',
      completionCondition: `${forewomanForgingGuidanceUnlocked} == 1`,
      hint: tr('Head to the {loc_yinyingMine} and introduce yourself to the Forewoman.', {
        loc_yinyingMine: yinyingMine.name,
      }),
    },
    {
      kind: 'event',
      hint: tr("Head to {loc_xiDianOutpost} to inform the deceased disciple's parents.", {
        loc_xiDianOutpost: xiDianOutpostName,
      }),
      event: {
        location: xiDianOutpostName,
        steps: [
          {
            kind: 'text',
            text: tr(
              'You arrive outside a small home in the {loc_xiDianOutpost} and see smoke trailing from the chimney. Collecting your thoughts, you knock on the door. A man and woman appear and bow slightly after recognizing the {loc_nineMountainSect} insignia on your robes.',
              { loc_xiDianOutpost: xiDianOutpostName, loc_nineMountainSect: nineMountainSectName },
            ),
          },
          {
            kind: 'setMultiCharacter',
            left: [genericWoman.name],
            right: [genericMan2.name],
          },
          {
            kind: 'speech',
            character: genericMan2.name,
            nameOverride: `Middle-Aged Father`,
            text: `"Ah, a Nine Mountain disciple, greetings. For what do we have the pleasure of seeing you here?" he says peering around you as if looking for someone.`,
          },
          {
            kind: 'speech',
            character: genericWoman.name,
            nameOverride: `Middle-Aged Mother`,
            text: `"If it will take some time, you can come in and I can prepare some tea."`,
          },
          {
            kind: 'text',
            text: `Behind them, two bowls sit beside a steaming pot. The woman holds the door open for you while her husband waits on the step.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Inform them of their son's passing`,
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: `The woman's hand slips from the door. She backs into a chair and sits down heavily, while the man grips the doorframe beside you.`,
          },
          {
            kind: 'speech',
            character: genericMan2.name,
            pose: 'sad',
            nameOverride: `Aggrieved Father`,
            text: `"He... How?" His fingers tighten against the wood. "He wrote to us. He said he was doing well. How could he have died?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `An accident within the Yinying Mine took him`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMan2.name,
            pose: 'sad',
            nameOverride: `Aggrieved Father`,
            text: `"My boy... my boy, no... How can you..."`,
          },
          {
            kind: 'text',
            text: `You pass him the envelope containing the accident report and the sect's promise of protection and compensation for the next decade. He fumbles with the seal until his wife reaches over and opens it for him.`,
          },
          {
            kind: 'text',
            text: `You stay while they read, answering what you can from the report. When they ask to be alone, you bow and step outside.`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: tr('Find the absent disciple at {loc_liangTiaoVillage} and deliver the summons.', {
        loc_liangTiaoVillage: liangTiaoVillageName,
      }),
      event: {
        location: liangTiaoVillageName,
        steps: [
          {
            kind: 'text',
            text: `The summons lists an address you know well in Liang Tiao. At the inn, you find the disciple in the courtyard with his boots propped on a stool, picking through a plate of fried dumplings.`,
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Absent Disciple',
            text: `"Pull up a stool. The dumplings are good." He glances at the paper in your hand. "Who sent you?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Forewoman Kuang. You're to report to her with your flares."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Absent Disciple',
            text: `He lowers his boots as you hand him the summons. "I was taking a few months to cultivate. I meant to go back."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"The shadows have reached your tunnel entrance."`,
                children: [
                  {
                    kind: 'speech',
                    character: genericMaleCultivator.name,
                    pose: 'examining',
                    nameOverride: 'Absent Disciple',
                    text: `"They reached the entrance?" He reads the summons again. "I thought I had longer."`,
                  },
                ],
              },
              {
                text: `"You can explain that to her."`,
                children: [
                  {
                    kind: 'speech',
                    character: genericMaleCultivator.name,
                    pose: 'worried',
                    nameOverride: 'Absent Disciple',
                    text: `"I'd rather explain it to you. You're letting me finish my sentences."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Absent Disciple',
            text: `He folds the summons into his belt. "I'll go straight back. If she asks, tell her you found me packing."`,
          },
          {
            kind: 'text',
            text: `He calls to the innkeeper to settle his bill, then scoops the last dumpling into his mouth. By the time you reach the courtyard gate, he is following you with his pack over one shoulder and a glowering expression on this face.`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: tr(
        'Take the formation repair requisition to the Crafting Hall at the {loc_nineMountainSect}.',
        {
          loc_nineMountainSect: nineMountainSectName,
        },
      ),
      event: {
        location: nineMountainSectName,
        steps: [
          {
            kind: 'text',
            text: `You take the requisition to the Crafting Hall, where a woman is brushing stone dust from a newly carved formation plate. She sets it on a rack and clears a space for your papers.`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Formation Craftswoman',
            text: `"Another repair? Put it here. Mind the plate, the channels chip easily until it's seated."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Hand over Kuang's requisition.`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Formation Craftswoman',
            text: `"Cracked channels around the tunnel entrance." She spreads the attached sketch between you. "We'll have to lift the damaged slabs and recarve them. Has she closed the tunnel?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Yes. She's waiting for the repairs."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Formation Craftswoman',
            text: `"Good. Tell her we'll need the entrance kept clear until we've tested a full cycle."`,
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Formation Craftswoman',
            text: `She writes two names beneath the requisition and stamps your copy. "Take this back to her. We'll pack the tools and head down."`,
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: tr(
        'Return to the {loc_spiritMine} and report to {char_forewomanKuang} on your tasks.',
        {
          loc_spiritMine: spiritMine.displayName ?? spiritMine.name,
          char_forewomanKuang: forewomanKuangName,
        },
      ),
      event: {
        location: spiritMine.name,
        steps: [
          {
            kind: 'text',
            text: tr(
              'You find {char_forewomanKuang} at a table near the mine entrance. She holds down the corner of a tunnel map with her elbow and reaches for the stamped requisition you offer her.',
              { char_forewomanKuang: forewomanKuangName },
            ),
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'pointing',
            text: `"They've assigned two people? Good. What about our wandering lichen?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"I sent him back. He asked me to tell you I found him packing."`,
                children: [
                  {
                    kind: 'speech',
                    character: forewomanKuangName,
                    pose: 'stern',
                    text: `"Packing what, his lunch? He can start by clearing his own tunnel."`,
                  },
                ],
              },
              {
                text: `"I delivered the summons. He's coming back to clear his tunnel."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            text: `"And the parents?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"They have the report and the compensation letter."`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'smiling',
            text: `"Thank you for going. That visit is always hard." She lays your papers beside the map and draws a smaller sheet from beneath it. "You've saved me a good deal of running about. Here, the recipe I promised you."`,
          },
          {
            kind: 'addRecipe',
            recipe: resentmentPowderRecipe.name,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            text: tr(
              `"Applying this powder over your entire body when you undergo forging will temper your flesh. The resources can be acquired from your sect disciples at the markets here or at the {loc_herbGarden}, aside from one."`,
              { loc_herbGarden: herbGardenName },
            ),
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'pointing',
            text: tr(
              `"Deep within the {loc_heianForest} there is a well, the {loc_spiritWell}. Very rarely a small dragon-beast will appear there, barely more than an infant. The key ingredient is the reverse scale taken from its corpse."`,
              { loc_heianForest: heianForestName, loc_spiritWell: spiritWellName },
            ),
          },
          {
            kind: 'flag',
            flag: youngDragonUnlocked,
            global: true,
            value: `1`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'stern',
            text: `"Steel yourself, because its appearance causes many to falter. I used this powder myself, and still feel the guilt at killing such a thing. But I cannot deny the effects of forging my flesh. It sure has kept me alive enough to search for the altar I'm sure lies within this mine."`,
          },
          {
            kind: 'speech',
            character: forewomanKuangName,
            pose: 'offering',
            text: `She rolls up the tunnel map and tucks it under her arm. "Now I'd better catch that lichen before he finds somewhere else to have lunch. Good work today."`,
          },
        ],
      },
    },
  ],
  failureCondition: `realm > 1`,
  rewards: [],
};
