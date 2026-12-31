import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const audienceEncounter: CharacterEncounter = {
  id: 'jiaohuaLinAudience',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} < 2`,

  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `Jiaohua is standing at a workbench in the corridor with two junior researchers bent over formation rubbings beside her. She spots you passing and her hand comes up, two fingers curling inward.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      text: `"There you are! Come here, {forename}." She turns to the researchers. "Watch closely. This is what the technique looks like when someone with actual field experience does it."`,
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'offering' },
    {
      kind: 'text',
      text: `She pulls a blank formation stone from the bench and sets it in front of you. The two researchers straighten up, charcoal sticks poised over their notes.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Run the pattern she described.`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You push qi into the stone and hold it steady, the pattern glowing blue across the surface. Jiaohua steps behind you and sets one hand on your shoulder, explaining the technique to the researchers while her thumb traces a slow line down your spine through the fabric.`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"See how steady that is? No flickering, no fade." She squeezes your shoulder. "This is what I need from all of you. Take notes."`,
            },
          ],
        },
        {
          text: `Run a better pattern than the one she asked for.`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You push qi into the stone and do it your way. The pattern that spreads across the surface is denser than what she asked for, bright enough that both researchers lean forward over their notes. Jiaohua's hand, already rising toward your shoulder, stops mid-air.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"That is not what I asked for." She folds her arms, but her eyes stay on the stone and the corner of her mouth twitches. "It is better. Write that down, both of you."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `The researchers scribble notes, bow, and file out of the corridor with their rubbings tucked under their arms. The corridor goes quiet. Jiaohua stays where she is, close enough that you can smell the formation ink on her fingers.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `"I have been trying to get that through their skulls for weeks. Weeks!" She turns to face you, the workbench at her back. "Ten seconds, {forename}. That is all it took you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Use me any time you need a demonstration."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `"Any time?" She steps close and straightens the collar of your robe where it shifted during the demonstration, her fingers warm against your neck. "Careful, {forename}. I will hold you to that." Her thumb rests on your pulse point. "You have no idea how useful you are."`,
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
          text: `Step close and tilt her chin up.`,
          children: [
            {
              kind: 'text',
              text: `You step forward until her back presses against the workbench edge. Your fingers find the underside of her chin and tip her face up toward yours. Her lips part and the formation stone behind her still hums with the residual pattern you left in it.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `Her hands grip the workbench edge behind her. "You are showing off, {forename}." Her breathing has gone shallow. "I did not dismiss you yet."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Dismiss me, then."`,
                  children: [
                    {
                      kind: 'text',
                      text: `You hold her chin a moment longer, then let go and step back. Her fingers stay white-knuckled on the workbench edge. She straightens her collar, clears her throat, and walks past you toward the corridor without looking back.`,
                    },
                  ],
                },
                {
                  text: `"You will have to make me leave."`,
                  children: [
                    {
                      kind: 'speech',
                      character: jiaohuaLinName,
                      pose: 'flushed',
                      text: `Her breath comes unsteady under your fingers. "Get out of my workspace, {forename}." Her knuckles are white on the workbench and her voice has gone thin. "Now. Before I forget you work for me."`,
                    },
                  ],
                },
              ],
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
};
