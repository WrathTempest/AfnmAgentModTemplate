import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const provisionEncounter: CharacterEncounter = {
  id: 'jiaohuaLinProvision',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} < 2`,

  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `You are walking back through the western corridor with your pack heavy on one shoulder. Sweat has soaked through the collar of your robe and your legs still ache from the Mystical Region.`,
    },
    {
      kind: 'text',
      text: `Jiaohua rounds the corridor junction ahead of you. She spots the pack on your shoulder and her stride shifts, cutting straight toward you. Her hand catches the strap and lifts it off your shoulder before you can speak.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `She sets the pack on the stone floor and crouches beside it, flipping the flap open. "Oh, you went deep this time!" Her hands sort through the contents, turning each piece in the torchlight before setting it down. "This is from past the outer layers. And this. {forename}, look at what you brought me."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"You told me to bring back everything."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `She looks up at you from where she crouches, her fingers still wrapped around something from the pack, and her whole face brightens. "You did! And you listened." The corner of her mouth lifts. "I could get used to that."`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
          ],
        },
        {
          text: `Crouch beside her and take it back.`,
          children: [
            {
              kind: 'text',
              text: `You drop to one knee beside her and close your hand over hers on the piece she is holding. Her fingers tighten for one breath before they loosen, and you slide it from her grip and set it back in the pack.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'flushed',
              text: `"You could have just said so, {forename}." Her eyes stay on your hand where it rests on the pack.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `She stands and brushes dust from her knees. Two pieces from your pack sit in her palm, separated from the rest. She tucks them into her sleeve and turns back to you.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'offering',
      text: `"I am borrowing these for the survey. My team has been desperate for fragments from this deep." She holds out a fresh key, dark metal with teeth cut in a pattern you have not seen before. "And I need you back in there tomorrow. Same region, but further. Push past where you turned around, {forename}. I want to see what is on the other side."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Take the key. "I'll go deeper."`,
          children: [
            {
              kind: 'text',
              text: `You take the key from her hand. Her fingers brush yours during the pass and linger, warm against your knuckles.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `She steps close and brushes the dust from your shoulder, her palm flat against the fabric. "That is exactly what I needed." Her hand slides to your collar and straightens it where the strap twisted the fold. "Come find me first thing when you are back, {forename}. I want to hear everything you saw."`,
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
          text: `Take the key and reach into her sleeve for the pieces.`,
          children: [
            {
              kind: 'text',
              text: `You take the key with one hand and slide the other into her sleeve. Your fingers find the two pieces and close around them. Her wrist presses warm against the back of your hand inside the silk.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `She holds still while your hand withdraws from her sleeve. "Those are for my research, {forename}." Her fingers close around your wrist before you pull away. "Bring me something better tomorrow and you can keep them."`,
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
