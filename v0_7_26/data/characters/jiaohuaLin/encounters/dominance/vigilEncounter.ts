import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const vigilEncounter: CharacterEncounter = {
  id: 'jiaohuaLinVigil',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} >= 2 && ${jiaohuaLinDomEncounters} < 4`,

  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `You are sitting against the corridor wall with your sleeve rolled up and a shallow cut across your forearm seeping blood into the crook of your elbow. You came out of a Mystical Region a few minutes ago, and your legs are too heavy to stand on yet.`,
    },
    {
      kind: 'text',
      text: `Footsteps. Jiaohua rounds the corridor corner and stops when she sees you on the floor. Her gaze drops to the blood on your arm and her stride changes, quick and purposeful.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinDominance} >= 2`,
          children: [
            {
              kind: 'text',
              text: `She crouches beside you and takes your arm, turning it to examine the cut. She pulls a cloth and a vial from her sleeve, wets the cloth, and starts cleaning the wound. Her grip on your wrist is firm and sure.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"You did not come find me when you were done." She presses the cloth against the cut, her thumb holding the edges together. "I was waiting, {forename}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `She crouches beside you and reaches for your arm. Her fingers hover over the blood before she pulls the sleeve back and tilts your forearm into the corridor light. She wets a cloth from a vial in her sleeve and presses it to the wound, her touch careful.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `"You should have come to find me!" She glances up at your face, then back to the cut. "I have better supplies than whatever you were planning to use, {forename}."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Let her work.`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'examining' },
            {
              kind: 'text',
              text: `You hold still while she cleans the cut and wraps it with a strip of linen from her sleeve. Her fingers are quick and precise, each wrap pulling tight, and when she finishes she holds your wrist in both hands and runs her thumb along the bandage to smooth it flat.`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
          ],
        },
        {
          text: `Catch her wrist while she bandages you.`,
          children: [
            {
              kind: 'text',
              text: `You wrap your fingers around her wrist while she ties off the bandage. Her hands go still. You lift her wrist and press your mouth to the inside where you can feel her pulse against your lips, fast and hard.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `"I am trying to bandage you." Her voice comes out unsteady. Her wrist stays where it is, pulse hammering against your lips.`,
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'weary' },
    {
      kind: 'text',
      text: `She settles against the wall beside you, her shoulder warm against yours in the cold corridor. Her hand rests on your bandaged forearm, fingers light on the linen. The formation residue fades to a low hum and the torchlight steadies.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'stern',
      text: `"I cannot keep finding you like this, {forename}." She turns her head toward you, her cheek close to your shoulder. "I need you intact. I need you in one piece. Do not make me worry about you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Rest your head against hers.`,
          children: [
            {
              kind: 'text',
              text: `You let your head tip sideways until it rests against the crown of hers. Her golden hair is warm and smells of sandalwood and ink. Her fingers tighten on your forearm, and her breathing slows to match yours.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `Her hand slides from your forearm to your hand and laces her fingers through yours. "Stay here. Just for a minute." Her thumb traces the back of your hand. "Just like this, {forename}."`,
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
          text: `Pull her against you.`,
          children: [
            {
              kind: 'text',
              text: `You slide your arm around her waist and pull her against your side. She stiffens for a heartbeat, then her weight settles into you. Her hand comes up to your chest, fingers pressing flat over the fabric.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `"You are injured, {forename}." Her fingers curl into the front of your robe and her weight settles heavier against your side. "You should be resting, not..." She presses her face into the curve of your neck. "Fine. Do not let go."`,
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
