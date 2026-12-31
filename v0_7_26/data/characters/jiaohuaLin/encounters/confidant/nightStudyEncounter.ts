import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinPathSelected } from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;
const swornPath = `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`;

export const nightStudyEncounter: CharacterEncounter = {
  id: 'jiaohuaLinNightStudy',
  condition: `${jiaohuaLinPathSelected} >= 1`,
  cooldown: { min: 4, max: 8 },
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `Your footsteps echo off the stone as you round the corner into the eastern wing. The researchers packed up before sunset, and the corridors are dark except for the formation-lanterns spaced along the main passage. The air is cool and still, carrying the faint mineral taste of deep rock.`,
    },
    {
      kind: 'text',
      text: `Light spills from the alcove at the end of the wing. Jiaohua sits on the floor with her back against the wall and her legs crossed, surrounded by parchment strips weighted down with stone chips. Three formation-lanterns hover in a semicircle around her, their light overlapping across the diagrams spread in her lap. Her hair is tied back with a plain cord instead of its usual pins, and the collar of her robe hangs loose at her throat.`,
    },
    {
      kind: 'text',
      text: `Her charcoal moves in short, precise strokes, filling in a section of lattice diagram. Her lips move as she works, counting something under her breath. A cup of cold tea sits untouched at her knee.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Announce yourself.`,
          children: [
            {
              kind: 'text',
              text: `You clear your throat. Her charcoal stops mid-stroke. She looks up, and the focus in her eyes takes a moment to soften into recognition.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'startled',
              text: `"{forename}." She sets the charcoal down. "How long have you been standing there?"`,
            },
          ],
        },
        {
          text: `Watch her work for a moment before approaching.`,
          children: [
            {
              kind: 'text',
              text: `You lean against the corridor wall and watch. Her charcoal fills in a section of lattice, crosses it out, fills it again at a different angle. She pauses, holds the parchment up to the light, and tilts her head. Then she catches sight of you in the periphery and her hand stills.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'startled',
              text: `She lowers the parchment to her lap. "I did not hear you come in, {forename}."`,
            },
          ],
        },
      ],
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
              pose: 'smiling',
              text: `"Oh good, sit, sit." She moves the parchment from the space beside her and pats the stone floor. "I have been staring at lattice patterns for three hours and my eyes are starting to lie to me. I need you to be my reference point."`,
            },
            {
              kind: 'text',
              text: `You sit where she indicated. She shifts until her shoulder rests against yours, then pulls the diagram back across her lap. Her free hand finds your knee and stays there, thumb tracing idle circles on the fabric while she works.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `"The eastern section does not connect the way I thought. Look." She tilts the diagram toward you, her cheek brushing your shoulder. "See that gap? A junction should be there. Either the builders made a mistake, or this section was never meant to connect to the rest. Isn't that interesting?"`,
            },
            {
              kind: 'text',
              text: `She talks through the problem in a low voice, tracing lines on the parchment with her charcoal. The formation-lanterns hum overhead. Her weight settles against your side, warm and steady, and the cold tea sits forgotten at her knee.`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `She shifts the parchment aside and looks up at you, the lines around her mouth softer than you see during the day. The plain cord in her hair and the loose collar make her look younger.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `"I have been at this since the afternoon and I am going in circles. The eastern lattice has a gap where a junction should be, and I cannot decide whether it was intentional or a builder's error." She holds the diagram up. "Would you look at this? Fresh eyes, {forename}."`,
            },
            {
              kind: 'text',
              text: `You take the parchment and crouch beside her, turning it toward the lantern light. The diagram shows a gap in a lattice pattern, clean lines that stop and start again with empty space between them.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `"I keep second-guessing my own readings tonight. Fresh eyes are worth more than another three hours of my own at this point."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Good, I was about to send for someone!" She gathers the nearest parchment strips into a stack. "I have a problem with the eastern lattice and I need a second opinion. Sit down, sit down, look at this."`,
            },
            {
              kind: 'text',
              text: `You sit across from her and take the diagram she holds out. The lattice shows a clear gap where a junction should connect two major channels. She taps the gap with her charcoal while you study it.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Builder error or intentional omission. The answer changes the entire survey model. I have been going back and forth since sunset and I need someone to break the tie." She picks up her cold tea, grimaces at the temperature, and sets it back down.`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'startled',
              text: `"Oh! I was not expecting company." She straightens her collar. "Since you are here, you might as well make yourself useful. I have a problem with the eastern lattice that is driving me mad."`,
            },
            {
              kind: 'text',
              text: `She holds up a diagram showing a gap in the lattice where two major channels should connect. You crouch beside her while she explains the issue, her charcoal tapping the empty space between the lines.`,
            },
          ],
        },
      ],
    },
  ],
};
