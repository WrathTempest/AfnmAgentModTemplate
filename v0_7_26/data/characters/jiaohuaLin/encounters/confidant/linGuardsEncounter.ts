import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinPathSelected } from '../../jiaohuaLinFlags';
import { shenHendaCityName, shenHendaCityStreetName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const linGuardsEncounter: CharacterEncounter = {
  id: 'jiaohuaLinGuards',
  condition: `${jiaohuaLinPathSelected} >= 1`,
  locations: [shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are walking toward the upper terrace when two Lin house guards step into your path at the junction. Both wear polished leather over grey silk, the Lin crest stitched across their left shoulders. One holds up a hand, palm flat, and the other rests his fingers on the pommel of his sword. The second guard's eyes move from your face to your robes, reading the cut and quality.`,
    },
    {
      kind: 'text',
      text: `The street around you goes quiet. A vendor at the nearest stall pulls his awning shut with a quick jerk. Two pedestrians cross to the far side of the road.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'shouting',
      text: `Jiaohua's voice carries from behind the guards, bright and sharp. "Stand down. Both of you." The guards separate and bow, their movements stiff and synchronised. She walks between them without breaking stride, her gaze locked on the one whose hand was on his sword. He drops his grip from the pommel.`,
    },
    {
      kind: 'text',
      text: `She turns to you. The guards retreat around the corner, their boots loud on the flagstone until they fade. The vendor re-opens his awning. The street fills back in around you.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'weary',
              text: `"My father's idea of protection. He assigns a new pair every month." She reaches out and straightens the front of your robe where the guard's proximity wrinkled it, smoothing the fabric flat with both hands. "They will learn not to bother you, {forename}. I will make certain of it."`,
            },
            {
              kind: 'text',
              text: `Her hands stay on the front of your robe a moment longer than the adjustment requires. She gives the fabric a final tug, sharp and deliberate, then turns toward the upper terrace with her hand on your arm, guiding you past the junction.`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"My father's precaution. He does not approve of how often you are seen near Lin property." She folds her arms and glances down the street where the guards disappeared. "I told him you go where you please. He did not enjoy hearing it."`,
            },
            {
              kind: 'text',
              text: `She turns back to you and her arms loosen. She pulls a thin jade token from her sleeve, turns it once between her fingers, and holds it out on her palm. The Lin crest is carved into one side, her personal seal on the other.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"Carry this. It marks you as a Lin associate with my personal endorsement." She watches you take it. "My father will be annoyed that I issued one without his approval. That is his problem, not yours, {forename}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Apologies, {forename}! The house guard rotation changed last week and the new ones have not been briefed on approved visitors. How embarrassing."`,
            },
            {
              kind: 'text',
              text: `She pulls a thin jade token from her sleeve and holds it out, the Lin crest carved into one side and a registration number on the other, the jade still warm from sitting against her skin.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"Carry this. It marks you as a Lin associate, so they will not stop you again." She waits for you to take it, then adjusts her sleeve where the token sat. "And if they do, tell them to check the updated registry. My name is on the authorization, which should save you the trouble of explaining yourself."`,
            },
          ],
        },
      ],
    },
  ],
};
