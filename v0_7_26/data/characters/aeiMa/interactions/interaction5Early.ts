import { TalkCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { fifthMountainName } from '../../../locations/locationNames';
import { lowerYanshiYunIsland } from '../../../locations/pillarCreation/lowerYanshiYunIsland';
import { firstElder } from '../../firstElder';
import { aeiMaName } from '../aeiMaFlags';
import { aeiMaRekindleChoice } from './aeiMaRekindleInteraction';

const loversPath = `${getRelPathFlag(aeiMaName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(aeiMaName, 'sworn')} == 1`;

export const interaction5Early: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `Aei Ma stands with her face tilted toward the sky, hair loose against her back. Her lips are moving, but no sound comes out. She does not notice you.`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Aei Ma stands rigid, her gaze fixed on something far above the mountains. She does not react as you approach.`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `You find ${aeiMaName} standing with her head tilted back, gaze fixed on the sky. She does not notice your approach.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"${aeiMaName}?"`,
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: loversPath,
                  children: [
                    {
                      kind: 'text',
                      text: `She blinks, her eyes refocusing. When she sees you, the tension in her shoulders drops.`,
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'worried',
                      text: `"Hey. Sorry, I was... it keeps happening. The stars, the moon. Something up there is pulling at me." She reaches for your hand. "It's hard to explain."`,
                    },
                  ],
                },
                {
                  condition: swornPath,
                  children: [
                    {
                      kind: 'text',
                      text: `She tears her gaze away from the sky and turns to face you, shaking off whatever held her attention.`,
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'worried',
                      text: `"Oh, {forename}. Sorry. The sky keeps calling to me, and each time it's harder to look away. I don't know what it means yet."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'text',
                      text: `She startles, head snapping down to find you.`,
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'thoughtful',
                      text: `"Oh, sorry {forename}. More and more frequently I'm taken by the moon and the stars, and I feel like they're trying to speak to me. Weird, I know..."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Does it feel different, now that I've reached Life Flourishing?"`,
                  showCondition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'serious',
                      text: `Aei Ma steps close enough for the pressure against your skin to stir the loose hair at her temples. "Yes. There's a power around you. Like you're more... real, somehow." She looks down at your hand and takes it. "But it still feels like you. Don't get too far ahead of me, okay."`,
                    },
                  ],
                },
                {
                  text: `"You're hearing voices?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'thoughtful',
                      text: `"Not... voices. It sort of feels like the qi within me is receiving... signals? Resonance? With the sky, the moon, everything up there."`,
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'weary',
                      text: `She sighs. "Perhaps I should visit the ${firstElder.name} and get his advice."`,
                    },
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: loversPath,
                          children: [
                            {
                              kind: 'speech',
                              character: aeiMaName,
                              pose: 'serious',
                              text: `"I'll figure it out. But for now, I need to finish my exercises." She leans into you briefly. "I'll come find you after."`,
                            },
                          ],
                        },
                        {
                          condition: swornPath,
                          children: [
                            {
                              kind: 'speech',
                              character: aeiMaName,
                              pose: 'serious',
                              text: `"I'll get to the bottom of it. But for now, I need to finish training. Watch my back out there, {brother/sister}."`,
                            },
                          ],
                        },
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: aeiMaName,
                              pose: 'serious',
                              text: `"In the meantime, I must finish my exercise for today, I'll see you around {forename}."`,
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `Ask for cultivation advice.`,
                  children: [
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      text: `"Just fight, fight, and fight some more. Stronger foes, harder challenges, that's what will push you to the peak, and beyond. If you want specific advice, I'd suggest exploring the ${fifthMountainName} or ${lowerYanshiYunIsland.name}. For Pillar Creation, those areas contain a high enough qi density to try your luck in finding pillar shards."`,
                    },
                    {
                      kind: 'speech',
                      character: aeiMaName,
                      pose: 'shrugging',
                      text: `"If that's not your style, go talk to Pi Lip. I'm sure he'll have a different perspective that might suit you."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        aeiMaRekindleChoice,
        {
          text: 'Leave without disturbing her',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
};
