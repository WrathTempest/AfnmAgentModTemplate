import { LocationEvent } from '../../types/location';
import { eccentricLong } from '../characters/eccentricLong';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { alpha } from '../../util/alphaBuff';
import { copperPuppetIV } from '../monsters/encounterEnemies/copperPuppet';
import { longTrialOne, longTrialTwo } from './encounterFlags';
import { shenHendaCityName } from '../locations/locationNames';
import { spiritCoreMap } from '../items/material/spiritCore';
import { encounterTrialRecipeIV } from '../items/recipes/misc/encounterTrialRecipe';
import { greaterPowerTalismanPlusMap } from '../items/talisman/powerTalisman';
import { fiveColourKey, fiveColourVKey } from '../mysticalRegion/keys/fiveColourKey';
import { timelessStarfruit } from '../items/fruit/lifespanFruit';

export const luBuLinTrialEncounter2: LocationEvent = {
  rarity: 'incandescent',
  triggerChance: 0.07,
  condition: `${longTrialOne} == 1 && ${longTrialTwo} == 0 && realm >= coreFormation`,
  event: [
    {
      kind: 'text',
      text: `A familiar commotion draws your attention - a crowd has gathered once again, even larger than before. Above them, stood upon a raised platform, the eccentric elder from your previous encounter presides over what appears to be another competition.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'startled',
      text: `"Did you see? He corrected Young Master Chen's form in an instant! Such insight..."`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      text: `"They say he's trained thousands of disciples across the realms. Look at how his qi flows - I've never seen anything like it..."`,
    },
    {
      kind: 'text',
      text: `The old man's eyes scan the crowd and lock onto you. For a brief moment, they gleam with a strange light, before it is replaced with a warm smile.`,
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'shouting',
      text: `"Ah! Our previous victor returns!" His voice carries effortlessly over the crowd. "Perfect timing - I've devised some new trials that might interest you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Step forward to compete',
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'smiling',
              text: `"Excellent! Today's trials are more... refined than before. A true test of both martial prowess and inner cultivation."`,
            },
          ],
        },
        {
          text: 'Observe the competition first',
          children: [
            {
              kind: 'text',
              text: `You watch as several cultivators attempt the trials. Each one faces not only combat challenges but also tests of crafting control. Most fail spectacularly.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              text: `"Done studying? Perhaps you'd like to demonstrate proper technique for our audience?"`,
            },
          ],
        },
        {
          text: 'Decline to participate',
          children: [
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'weary',
              text: `"Pity." The word carries a weight that makes the air heavy for just a moment. "Another time, perhaps."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'thoughtful',
      text: `"Today's trials test not just strength, but control. Choose your path - the Martial Trial, where you'll face my automatons while maintaining precise qi control, or the Refinement Trial, where you'll craft under the pressure of conflicting qi currents. Or..." His voice takes on an almost musical quality, "attempt both, if you dare."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Accept the Martial Trial',
          children: [
            {
              kind: 'text',
              text: `The old man gestures, and a strange pressure descends over the arena, making it difficult to circulate qi normally.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              text: `"Face my puppets, but mind your qi flow. Brute force alone will not suffice."`,
            },
            {
              kind: 'combat',
              enemies: [alpha(copperPuppetIV), alpha(copperPuppetIV)],
              soloOnly: true,
              victory: [
                {
                  kind: 'text',
                  text: `The crowd erupts in cheers as you dispatch the final puppet with precise control.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Excellent form! Your understanding of martial principles grows ever deeper."`,
                },
                {
                  kind: 'addMultipleItem',
                  items: [
                    {
                      item: greaterPowerTalismanPlusMap.coreFormation,
                      amount: '2',
                    },
                    {
                      item: spiritCoreMap.coreFormation,
                      amount: '3',
                    },
                  ],
                },
                {
                  kind: 'reputation',
                  name: shenHendaCityName,
                  amount: '1',
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: `The crowd gasps as you falter under the combined pressure of the qi restriction and the puppets' assault.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"Control, young one. Without it, power becomes meaningless."`,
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
            {
              kind: 'text',
              text: `The air around the crafting cauldron begins to swirl with conflicting qi currents, making even simple refinement techniques challenging.`,
            },
            {
              kind: 'crafting',
              recipe: encounterTrialRecipeIV.name,
              basicCraftSkill: 1,
              perfectCraftSkill: 2,
              sublimeCraftSkill: 4,
              noCompanionBuff: true,
              sublime: [
                {
                  kind: 'text',
                  text: `A hush falls over the crowd as you complete the refinement to a sublime perfection, despite the interference.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Now that," his voice carries a note of deep satisfaction, "is true mastery."`,
                },
                {
                  kind: 'money',
                  amount: `150000`,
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
                  text: `A hush falls over the crowd as you complete the refinement perfectly despite the interference.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'smiling',
                  text: `"Now that," his voice carries a note of deep satisfaction, "is how it should be done."`,
                },
                {
                  kind: 'money',
                  amount: `100000`,
                },
                {
                  kind: 'reputation',
                  name: shenHendaCityName,
                  amount: '1',
                },
              ],
              basic: [
                {
                  kind: 'text',
                  text: `The conflicting qi currents prove difficult to manage, and you barely manage to bring something together. It is a pale shadow of what it could be, however, and you feel a deep disappointment in yourself.`,
                },
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  pose: 'weary',
                  text: `"Not quite what I expected, but okay. I feel you can do better, next time."`,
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
                amount: 170,
              },
              {
                kind: 'socialStatistic',
                stat: 'craftskill',
                amount: 200,
              },
            ],
          },
          children: [
            {
              kind: 'text',
              text: `A murmur runs through the crowd at your bold choice. The old man's eyes flash with interest, and for a moment, the air seems to thrum with ancient power.`,
            },
            {
              kind: 'speech',
              character: eccentricLong.name,
              pose: 'laughing',
              text: `"How ambitious! It has been centuries since anyone attempted both..." He catches himself. "Well then, let us begin."`,
            },
            {
              kind: 'combat',
              enemies: [alpha(copperPuppetIV), alpha(copperPuppetIV)],
              soloOnly: true,
              victory: [
                {
                  kind: 'crafting',
                  recipe: encounterTrialRecipeIV.name,
                  basicCraftSkill: 1,
                  perfectCraftSkill: 2,
                  sublimeCraftSkill: 4,
                  noCompanionBuff: true,
                  sublime: [
                    {
                      kind: 'text',
                      text: `A hush falls over the crowd as you complete the refinement to a sublime perfection, despite the interference.`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'smiling',
                      text: `"Now that," his voice carries a note of deep satisfaction, "is true mastery."`,
                    },
                    {
                      kind: 'money',
                      amount: `150000`,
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
                      text: `A hush falls over the crowd as you complete the refinement perfectly despite the interference.`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'smiling',
                      text: `"Now that," his voice carries a note of deep satisfaction, "is how it should be done."`,
                    },
                    {
                      kind: 'money',
                      amount: `100000`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '1',
                    },
                  ],
                  basic: [
                    {
                      kind: 'text',
                      text: `The conflicting qi currents prove difficult to manage, and you barely manage to bring something together. It is a pale shadow of what it could be, however, and you feel a deep disappointment in yourself.`,
                    },
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'weary',
                      text: `"Not quite what I expected, but okay. I feel you can do better, next time."`,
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
              defeat: [
                {
                  kind: 'speech',
                  character: eccentricLong.name,
                  text: `"To attempt both paths requires more than just skill - it requires an understanding of harmony itself. Do not be discouraged."`,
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
              text: `"Well done, well done! You've shown a rare talent for both martial and crafting arts. I look forward to seeing how you grow in the future. Here, a token of my appreciation."`,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: `realm < pillarCreation`,
                  children: [
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: {
                            name: fiveColourKey.name,
                          },
                          amount: '1',
                        },
                        {
                          item: {
                            name: timelessStarfruit.name,
                          },
                          amount: '2',
                        },
                      ],
                    },
                  ],
                },
                {
                  condition: `realm >= pillarCreation`,
                  children: [
                    {
                      kind: 'speech',
                      character: eccentricLong.name,
                      pose: 'offering',
                      text: `"Hmm, I had a key prepared, but given where your cultivation stands, it would be wasted on you. Let this old man compensate with something more fitting."`,
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: {
                            name: fiveColourVKey.name,
                          },
                          amount: '1',
                        },
                        {
                          item: {
                            name: timelessStarfruit.name,
                          },
                          amount: '2',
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
    { kind: 'pose', character: eccentricLong.name, pose: 'thoughtful' },
    {
      kind: 'text',
      text: `As the trials conclude, the old man looks down from his platform, eyes shining as he regards you.`,
    },
    {
      kind: 'speech',
      character: eccentricLong.name,
      pose: 'smiling',
      text: `"Your progress intrigues me, young cultivator. I shall return again, when the seasons have turned yet more. Perhaps then..." His voice trails off as he looks out over the onlookers, then steps into the writhing mass and vanishes, leaving the crowd buzzing with excitement and speculation.`,
    },
    {
      kind: 'flag',
      flag: longTrialTwo,
      value: '1',
      global: true,
    },
  ],
};
