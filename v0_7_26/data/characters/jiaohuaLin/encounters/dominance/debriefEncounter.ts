import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const debriefEncounter: CharacterEncounter = {
  id: 'jiaohuaLinDebrief',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} < 2`,

  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are crossing the market district when Jiaohua falls into step beside you. Her arm hooks through yours and she matches your pace, pulling you left at the next junction.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      text: `"Perfect timing! Walk with me." She steers you toward a quieter street where the vendor stalls thin out and the foot traffic drops. "I read your last expedition notes, and {forename}, what you described inside that Mystical Region does not match anything my team has catalogued. Not one thing."`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'thoughtful',
      text: `"The structures inside, were they stone or something else? How deep did you get before it collapsed?" Her grip tightens on your arm as she pulls you around a fruit cart. "Because if what you saw is what I think it is, this changes everything."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Answer her questions.`,
          children: [
            {
              kind: 'text',
              text: `You describe what you saw: stone structures that shifted as you moved through them, corridors that folded back on themselves. Jiaohua nods along, her free hand producing a strip of parchment and a charcoal stick from her sleeve. She writes while you talk, her arm still looped through yours.`,
            },
          ],
        },
        {
          text: `"What are you looking for?"`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `She glances sideways at you, eyes bright. "Something older than the tomb itself! That region should not contain what you described, which is exactly why I need every detail. Now. Tell me everything."`,
            },
            {
              kind: 'text',
              text: `You tell her what you can. She starts writing.`,
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'serious' },
    {
      kind: 'text',
      text: `She pulls you into a narrow alley between two tea houses where the awnings block the sun and the stone walls hold the morning cold. She turns to face you, parchment in one hand, and pins you against the wall with her shoulder while she reads back what she wrote.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'examining',
      text: `She reads back her notes, tapping each line with the charcoal. "I need you to go back in with a fresh key and confirm all of this. Can you do that for me, {forename}? Every detail." Her free hand rests on your chest, warm and deliberate, holding you in place against the stone.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Tell me when."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `Her hand presses flat against your chest. "Tomorrow. First light." She folds the parchment one-handed and tucks it into her sleeve, her eyes on yours, and her whole face softens. "I knew I could count on you, {forename}."`,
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
          text: `Take the parchment from her hand.`,
          children: [
            {
              kind: 'text',
              text: `You pluck the parchment from her fingers. She blinks. You unfold it, scan her notes, and add a correction at the bottom in your own hand, the charcoal warm from her grip. You fold it and tuck it into her collar, your fingers brushing the hollow of her throat.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `She pulls the parchment from her collar and reads your correction. "You remembered the stroke direction already." Her free hand goes to the spot where your fingers touched her throat. "Come find me tomorrow, {forename}. I have follow-up questions."`,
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
