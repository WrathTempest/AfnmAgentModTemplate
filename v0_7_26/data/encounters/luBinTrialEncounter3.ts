//eccentric long back at it again
import { LocationEvent } from '../../types/location';
import { eccentricLong } from '../characters/eccentricLong';
import { alphaPlus } from '../../util/alphaBuff';
import { copperPuppetV } from '../monsters/encounterEnemies/copperPuppet';
import { longTrialThree, longTrialThreeFirstTime, longTrialTwo } from './encounterFlags';
import { shenHendaCityName } from '../locations/locationNames';
import { spiritCoreMap } from '../items/material/spiritCore';
import { greaterPowerTalismanSMap } from '../items/talisman/powerTalisman';
import { starEssenceFruit } from '../items/fruit/lifespanFruit';
import { fiveColourVKey } from '../mysticalRegion/keys/fiveColourKey';
import { fireWaterCycleKey } from '../mysticalRegion/keys/fireWaterCycleKey';
import { encounterTrialRecipeV } from '../items/recipes/misc/encounterTrialRecipe';

export const luBuLinTrialEncounter3: LocationEvent = {
  rarity: 'incandescent',
  triggerChance: 0.07,
  condition: `${longTrialTwo} == 1 && ${longTrialThree} == 0 && realm >= pillarCreation`,
  event: [
    {
      kind: 'text',
      text: `Your power and prestige bring you to a courtyard rarely visited. An area exclusive to those of the Pillar Creation realm, the mystical regions entered from here are in a league of their own.`,
    },
    {
      kind: 'text',
      text: `Your arrival, usually acknowledged by those in your realm, is completely overshadowed by a familiar aged figure standing proud amongst the powerful few in the courtyard.`,
    },
    {
      kind: 'text',
      text: `The rest of the usually aloof and proud cultivators are standing respectfully nearby, almost as if awaiting direction or guidance.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${longTrialThreeFirstTime} != 1`,
          children: [
            {
              kind: 'speech',
              condition: `${longTrialThreeFirstTime} != 1`,
              character: eccentricLong.name,
              pose: 'laughing',
              text: `"Ah! A familiar face!" His voice carries effortlessly over to you. "Your progression is just as fearsome as your skills young one! Hopefully you aren't cutting corners to raise your power superficially!" He continues laughingly.`,
            },
            {
              kind: 'text',
              condition: `${longTrialThreeFirstTime} != 1`,
              text: `Due to your improved realm, you can finally sense a portion of the terrifying power contained within him. It's clear his mastery over his power is deep and fierce.`,
            },
            {
              kind: 'speech',
              condition: `${longTrialThreeFirstTime} != 1`,
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Well, given fate has brought us together again, I will take the heaven's place and test your skills once more!"`,
            },
            {
              kind: 'flag',
              condition: `${longTrialThreeFirstTime} != 1`,
              flag: longTrialThreeFirstTime,
              value: `1`,
              global: true,
            },
          ],
        },
        {
          condition: `${longTrialThreeFirstTime} == 1`,
          children: [
            {
              kind: `speech`,
              condition: `${longTrialThreeFirstTime} == 1`,
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Welcome, we meet again young friend! Hopefully you've improved from the last time we talked. Shall we move forward and test your skills once more?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      text: `"Same rules as before, you may choose the martial trial, refining trial, or both."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Accept the Martial Trial',
          children: [
            { kind: 'pose', character: eccentricLong.name, pose: 'smiling' },
            {
              kind: 'text',
              text: `The old man smiles, but you can sense a flash of disappointment before he circulates his qi and summons three reflective copper puppets.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Face my puppets once more. Be careful, although you've taught me that even <i>my</i> creations can be wrecked, they won't be damaged so easily this time around."`,
            },
            {
              kind: 'combat',
              enemies: [
                alphaPlus(copperPuppetV),
                alphaPlus(copperPuppetV),
                alphaPlus(copperPuppetV),
              ],
              soloOnly: true,
              victory: [
                {
                  kind: 'text',
                  text: `The surrounding cultivators stand in awe. If they were the ones standing in the ring, despite their seniority within the Pillar Creation realm, they wouldn't dare say they'd have it as easily as you did.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Excellent Excellent! At the very least, you haven't skipped honing your martial understanding!"`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'laughing',
                  text: `"A shame though, those were quite the treasures before you arrived" He says as he laughs boisterously.`,
                },
                {
                  kind: 'text',
                  text: `Everyone shudders, thinking about the materials that had to be used to make puppets so powerful.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'offering',
                  text: `"And now, just like before, your reward."`,
                },
                {
                  kind: 'addMultipleItem',
                  items: [
                    {
                      item: greaterPowerTalismanSMap.pillarCreation,
                      amount: '1',
                    },
                    {
                      item: spiritCoreMap.pillarCreation,
                      amount: '5',
                    },
                  ],
                },
                {
                  kind: 'reputation',
                  name: shenHendaCityName,
                  amount: '1',
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"I wish you were a bit more ambitious however, without both paths being followed, you may not be who I'm waiting for..."`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Ah, thank you for your demonstration, perhaps we'll meet again in the future, young one. Farewell."`,
                },
                {
                  kind: 'exit',
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: `With a final strike of the puppet's dancing spear, you are sent flying off the arena. The cultivators gasp while one rushes up to catch and arrest your movement.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'laughing',
                  text: `Eccentric Long laughs before saying. "I told you to be careful, these fellas are sturdy aren't they!"`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"Unfortunately, your cultivation <i>speed</i> is impressive, but you leave much to be desired otherwise. Perhaps we'll meet again and you may try again then. Do prepare yourself."`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          text: 'Accept the Refinement Trial',
          children: [
            { kind: 'pose', character: eccentricLong.name, pose: 'smiling' },
            {
              kind: 'text',
              text: `Eccentric Long smiles, gesturing for you to prepare your cauldron.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Here's the recipe, it should prove to be quite the challenge. You'll have to find the faults in the steps here and find your way to true completion."`,
            },
            {
              kind: 'crafting',
              recipe: encounterTrialRecipeV.name,
              basicCraftSkill: 1,
              perfectCraftSkill: 2,
              sublimeCraftSkill: 4,
              noCompanionBuff: true,
              sublime: [
                {
                  kind: 'text',
                  text: `The medicinal aroma becomes deeper and more intense until you finally open the cauldron to a rush of steam and fog.`,
                },
                {
                  kind: 'text',
                  text: `The crowd watches in a stupor as you pull out a sublime result.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Now that," his voice carries a note of deep satisfaction, "is true mastery."`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'laughing',
                  text: `"If you hadn't seen through the facade of the recipe, it would have resulted in nothing more than trash or ash. You impress me greatly, young one."`,
                },
                {
                  kind: 'money',
                  amount: `650000`,
                },
                {
                  kind: 'reputation',
                  name: shenHendaCityName,
                  amount: '1',
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `Sighing loudly before he continues, he says. "Unfortunately, you may snatch the energies of heaven and control your qi and flame to a precision no other can, you didn't show the spine I was hoping for..."`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Thank you for your demonstration, however. Perhaps we'll meet again in the future, young one. Farewell."`,
                },
                {
                  kind: 'exit',
                },
              ],
              perfect: [
                {
                  kind: 'text',
                  text: `A hush falls over the crowd as you complete the refinement perfectly, but the scent of medicinal pills is absent. Confusion slowly arises amongst the Pillar Creation cultivators watching.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"A shame," his voice carries a note of disappointment, "your skill is undeniable, but your creativity still needs work."`,
                },
                {
                  kind: 'text',
                  text: `Opening the cauldron, you reveal a perfectly formed, pill of ash. The moment the lid is removed, it trembles before falling apart.`,
                },
                {
                  kind: 'money',
                  amount: `125000`,
                },
                {
                  kind: 'reputation',
                  name: shenHendaCityName,
                  amount: '1',
                },
                {
                  kind: `speech`,
                  character: eccentricLong.name,
                  text: `"The recipe was a ruse, I told you to find <i>true</i> completion. You followed the steps perfectly, and it returned nothing but trash. Continue your research, improve your control. When you do, perhaps you'll find me here again to try once more."`,
                },
                {
                  kind: 'exit',
                },
              ],
              basic: [
                {
                  kind: 'text',
                  text: `Try as you might, you can't seem to condense anything that holds. Opening the cauldron reveals nothing but slag remnants within and you feel a deep disappointment in yourself.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"You've grown lax on your control. I feel you can do better, next time."`,
                },
                {
                  kind: 'exit',
                },
              ],
              failed: [
                {
                  kind: 'text',
                  text: `The conflicting qi currents prove too difficult to manage, causing your refinement to fail.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"The path of refinement demands perfect harmony with heaven and earth. Keep practising."`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          text: 'Attempt both trials simultaneously',
          condition: {
            kind: 'multiple',
            conditions: [
              {
                kind: 'socialStatistic',
                stat: 'battlesense',
                amount: 210,
              },
              {
                kind: 'socialStatistic',
                stat: 'craftskill',
                amount: 400,
              },
            ],
          },
          children: [
            {
              kind: 'text',
              text: `Some of the Pillar Creation cultivators flash incredulous looks. You can tell their respect for ${eccentricLong.name} is deep, and your confidence has drawn some discontent looks.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'shouting',
              text: `"This! This is how a {man/woman} facing the heavens should be! The last time someone dared try both, they later founded the cel-" Stopping himself, he quickly transitions. "Well, in any case it beckons greatness! Hurry up, let's begin."`,
            },
            {
              kind: 'combat',
              enemies: [
                alphaPlus(copperPuppetV),
                alphaPlus(copperPuppetV),
                alphaPlus(copperPuppetV),
              ],
              soloOnly: true,
              victory: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Your displays continue to amaze me young one, here is your first reward."`,
                },
                {
                  kind: 'money',
                  amount: `750000`,
                },
                {
                  kind: 'addMultipleItem',
                  items: [
                    {
                      item: greaterPowerTalismanSMap.pillarCreation,
                      amount: '1',
                    },
                    {
                      item: spiritCoreMap.pillarCreation,
                      amount: '5',
                    },
                  ],
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"Now, for the Refinement Trial. Please, begin."`,
                },
                {
                  kind: 'crafting',
                  recipe: encounterTrialRecipeV.name,
                  basicCraftSkill: 1,
                  perfectCraftSkill: 2,
                  sublimeCraftSkill: 4,
                  noCompanionBuff: true,
                  sublime: [
                    {
                      kind: 'text',
                      text: `The medicinal aroma becomes deeper and more intense until you finally open the cauldron to a rush of steam and fog.`,
                    },
                    {
                      kind: 'text',
                      text: `The crowd watches in a stupor as you pull out a sublime result.`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'smiling',
                      text: `"Now that," his voice carries a note of deep satisfaction, "is what I've been looking for..."`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'laughing',
                      text: `"If you hadn't seen through the facade of the recipe, it would have resulted in nothing more than trash or ash. You impress me greatly, young one."`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'smiling',
                      text: `"To have such a breadth of creation creativity, and power to shake the very land we stand on. You may have what it takes to reach the peak..."`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '1',
                    },
                  ],
                  perfect: [
                    {
                      kind: 'text',
                      text: `A hush falls over the crowd as you complete the refinement perfectly, but the scent of medicinal pills is absent. Confusion slowly arises amongst the Pillar Creation cultivators watching.`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'weary',
                      text: `"A shame," his voice carries a note of disappointment, "your skill is undeniable, but your creativity still needs work."`,
                    },
                    {
                      kind: 'text',
                      text: `Opening the cauldron, you reveal a perfectly formed, pill of ash. The moment the lid is removed, it trembles before falling apart.`,
                    },
                    {
                      kind: 'money',
                      amount: `200000`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: `-1`,
                    },
                    {
                      kind: `speech`,
                      character: eccentricLong.name,
                      text: `"The recipe was a ruse, I told you to find <i>true</i> completion. You followed the steps perfectly, and it returned nothing but trash. Continue your research, improve your control. When you do, perhaps you'll find me here again to try once more."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                  basic: [
                    {
                      kind: 'text',
                      text: `Try as you might, you can't seem to condense anything that holds. Opening the cauldron reveals nothing but slag remnants within and you feel a deep disappointment in yourself.`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'weary',
                      text: `"You've grown lax on your control. I feel you can do better, next time."`,
                    },
                    {
                      kind: 'text',
                      text: `Some in the crowd smile in glee, happy to see your overconfidence come back to bite you.`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: `-1`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                  failed: [
                    {
                      kind: 'text',
                      text: `The conflicting qi currents prove too difficult to manage, causing your refinement to fail.`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      text: `"The path of refinement demands perfect harmony with heaven and earth. Keep practising."`,
                    },
                    {
                      kind: 'text',
                      text: `Some in the crowd smile in glee, happy to see your overconfidence come back to bite you.`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: `-1`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"To attempt both paths requires more than just confidence and control - it requires an understanding of harmony and a power capable of erupting at a moments notice. Do not be discouraged."`,
                },
                {
                  kind: 'text',
                  text: `Some in the crowd smile in glee, happy to see your overconfidence come back to bite you.`,
                },
                {
                  kind: 'reputation',
                  name: shenHendaCityName,
                  amount: `-1`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Both trials, and beyond superb results... I've waited a long time, and maybe finally..."`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'thoughtful',
              text: `"I must say young one, you've really gotten this old man's hopes up. Don't stray from your path. Now here, your reward for satisfying me."`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: {
                    name: fiveColourVKey.name,
                  },
                  amount: '2',
                },
                {
                  item: {
                    name: fireWaterCycleKey.name,
                  },
                  amount: '1',
                },
                {
                  item: {
                    name: starEssenceFruit.name,
                  },
                  amount: '10',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `As the trial concludes, the old man looks at you brightly, eyes shining as he regards you.`,
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'smiling',
      text: `"Your progress outshines any others of this era, young one. You continue excelling while rocketing through the realms, foundations stable, and convictions firm. If we meet again, perhaps then I can impart something slightly more taboo. For now, you aren't quite ready, but I can sense it won't be long now."`,
    },
    {
      kind: 'flag',
      flag: longTrialThree,
      value: '1',
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `realm <= pillarCreation && bonusTiles < 10`,
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'offering',
              text: `"As for what I <i>can</i> do for you... Ah, of course! Come closer, what could be more fitting for you than this!"`,
            },
            {
              kind: 'text',
              text: `As you approach ${eccentricLong.name} he firmly grips the top of your head, almost like an elder praising a youth. While at first embarassing, you notice the envious looks of the <rlm>Pillar Creation</rlm> cultivators around you before a searing heat rushes through your brain before spreading to your dantian.`,
            },
            {
              kind: 'increasePillarSlots',
              amount: `1`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Good, good! There have been many people who screamed and whined while I did this for them, so you've impressed me further by holding it all in" He says jovially before continuing. "For a <rlm>Pillar Creation</rlm> cultivator, their pillar's foundation is extremely important, so this gift I've given you will serve to make your following advancement even more robust, do make good use of it!"`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              text: `${eccentricLong.name} leans closer while speaking a little softer. "Now, I must be going. Exerting myself like this publicly will have these hyenas pestering me more akin to flies... I'm looking fondly on your progress young one, and I hope you can achieve what <i>they</i> couldn't."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              condition: 'realm == pillarCreation',
              text: `"Come closer, young one. Let this old man expand your pillar a little." His palm barely touches the crown of your head before he snatches it back. "Eh? Couldn't you have left a little for me to do?"`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'weary',
              condition: 'realm > pillarCreation',
              text: `"Bah! I had a perfectly good reward in mind for you. I was going to expand your pillar! Couldn't you have waited until tomorrow to break through?"`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'weary',
              text: `"And here I was looking forward to hearing how loudly you'd scream!"`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'laughing',
              text: `"You there, put your hand down! Did I say I was taking volunteers?" ${eccentricLong.name} bursts out laughing as the cultivator beside you hurriedly lowers his arm.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              text: `"I can't have you going around telling everyone this old man's grown stingy. Here, have a <itm>${starEssenceFruit.name}</itm>." He drops one into your palm. "Oh, go on then, have the other one as well!"`,
            },
            {
              kind: 'addMultipleItem',
              items: [{ item: { name: starEssenceFruit.name }, amount: '2' }],
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'hushing',
              text: `${eccentricLong.name} leans close and lowers his voice. "Between you and me, young one, I'm beginning to think you might just manage what <i>they</i> couldn't."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `${eccentricLong.name} turns briskly and starts walking through the sky leisurely as you are left processing his cryptic words. He briefly acknowledges the other cultivators, before sweeping his sleeve, vanishing before his arm finishes lowering.`,
    },
  ],
};
