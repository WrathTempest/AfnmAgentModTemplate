import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const correctionEncounter: CharacterEncounter = {
  id: 'jiaohuaLinCorrection',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} >= 2 && ${jiaohuaLinDomEncounters} < 4`,

  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `The western corridors are empty, the survey teams packed up and their lanterns left burning in iron brackets along the walls. Damp stone and stale air press close in the narrow passage. You are three junctions deep when Jiaohua steps out of a side passage and stops in the middle of the corridor, arms folded, blocking your path.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'stern',
      text: `"There you are, {forename}. You used the corridor past the seventh junction yesterday." She stays where she is. "I told you that section was off-limits until my surveyors finished with it."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinDominance} >= 2`,
          children: [
            {
              kind: 'text',
              text: `She walks forward and puts her hand flat on your chest, pushing you back one step, two, until your shoulders meet the corridor wall. The stone is cold through your robe. Her palm stays where it is, fingers spread wide, and she holds you there with steady pressure and no urgency at all.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `"You could have collapsed a ceiling on yourself. You could have triggered something my team has not mapped yet." Her thumb traces a slow line across your collarbone. "I need you to do what I tell you, {forename}. Not what you feel like doing."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `She crosses the distance between you and shoves you back against the corridor wall. The stone jars your shoulder blades and her hand lands hard on your chest, fingers bunched in the fabric of your robe. Her eyes are bright and hard, and her breathing has picked up.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'angry',
              text: `"You could have brought a ceiling down on yourself. You could have triggered something my team has not even found yet." Her grip tightens on your robe. "When I say a section is off-limits, I mean it, {forename}."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"It will not happen again."`,
          children: [
            {
              kind: 'text',
              text: `You stay against the wall. Her hand softens on your chest, the grip loosening from a fist to a flat palm, and she steps in close enough that you can smell the sandalwood and ink on her collar.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `Her thumb traces back across your collarbone to the hollow of your throat and rests there. "Good {boy/girl}." She holds your gaze. "You come to me before you go anywhere I have not cleared. Every time. Say it."`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I will come to you first."`,
                  children: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'smiling',
                      text: `Her mouth curves. She pats your chest twice, light and proprietary, and steps back. "Good. Now come with me. I will show you which sections are open and where I need you today."`,
                    },
                    {
                      kind: 'approval',
                      character: jiaohuaLinName,
                      amount: '1',
                    },
                    {
                      kind: 'flag',
                      flag: jiaohuaLinDominance,
                      value: `${jiaohuaLinDominance} + 1`,
                      global: true,
                    },
                    {
                      kind: 'flag',
                      flag: jiaohuaLinDomEncounters,
                      value: `${jiaohuaLinDomEncounters} + 1`,
                      global: true,
                    },
                  ],
                },
                {
                  text: `"I will be more careful."`,
                  children: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'stern',
                      text: `Her thumb presses harder into the hollow of your throat. "That is not what I asked you to say." She holds your gaze and drops her hand. "Careful is not good enough, {forename}. I want you where I can find you."`,
                    },
                    {
                      kind: 'flag',
                      flag: jiaohuaLinDomEncounters,
                      value: `${jiaohuaLinDomEncounters} + 1`,
                      global: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: `Catch her wrist and pull it off your chest.`,
          children: [
            {
              kind: 'text',
              text: `You wrap your fingers around her wrist and lift her hand off your chest. She pulls against your grip and you hold it, stepping off the wall and into her until she has to tilt her chin up to keep your gaze. Her back meets the opposite wall and your hand pins her wrist against the stone beside her head.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `Her breath comes fast against your jaw. "Let go of my wrist, {forename}."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Tell me which sections are open and I will let go."`,
                  children: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'flushed',
                      text: `She swallows. "The eastern wing through the fifth junction. The north passage as far as the sealed door." Her pulse beats fast under your fingers. "The rest is mine until my surveyors finish. That is the deal." You release her wrist and she stays against the wall, rubbing the skin where your hand was. "Next time, ask me first. I would have told you all of this yesterday."`,
                    },
                    {
                      kind: 'flag',
                      flag: jiaohuaLinDomEncounters,
                      value: `${jiaohuaLinDomEncounters} + 1`,
                      global: true,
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
};
