import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinPathSelected } from '../../jiaohuaLinFlags';
import { shenHendaCityName, linGardenTerraceName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;
const swornPath = `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`;

export const teaSummonsEncounter: CharacterEncounter = {
  id: 'jiaohuaLinTeaSummons',
  condition: `${jiaohuaLinPathSelected} >= 1`,
  cooldown: { min: 4, max: 8 },
  locations: [shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: linGardenTerraceName,
    },
    {
      kind: 'text',
      text: `A Lin household servant finds you in the lower district and presses a folded note into your hand. The paper is thick and warm to the touch, bearing a single line of Jiaohua's handwriting: the upper terrace of the Lin guest house, within the hour.`,
    },
    {
      kind: 'text',
      text: `The terrace overlooks the rooftops of the upper city. Tiled eaves descend in layers toward the market district, and the last of the evening light catches on copper rain gutters and gilded finials. A low table is set with a tea service for two, the pot steaming, the cups already warming on a stone tray. Jiaohua sits on the near cushion with one knee drawn up, her back straight, watching the city below.`,
    },
    {
      kind: 'text',
      text: `She turns her head when she hears you on the stairs. The lantern light from the corridor behind you catches the gold of her hair and the thin chain at her throat.`,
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
              text: `"Sit." She pats the cushion beside her, not across. "I have had a long day and I wanted you here."`,
            },
            {
              kind: 'text',
              text: `You take the cushion beside her. She pours your tea first, then her own, and sets the pot down. Her hand finds your arm and rests there, fingers curling around your wrist. She says nothing for a long moment, watching the city lights come on one by one as the evening deepens.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `"No formations tonight. No house politics." Her thumb presses against the inside of your wrist. "Sometimes I just want you where I can reach you, {forename}."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `She rises when you reach the terrace and pours your cup first, holding it out with both hands. She waits for you to sit before she takes her own seat.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"I spent the afternoon arguing with House Lin's finance council. They want to cut the tomb expedition budget." She cradles her own cup, the steam curling untouched between her fingers. "I wanted your advice before the next session, {forename}. You know the fieldwork better than anyone on the council."`,
            },
            {
              kind: 'text',
              text: `You sit across from her. The tea is pale gold and smells of dried jasmine. She watches you over the rim of her cup, waiting for you to speak first, and the tension in her shoulders loosens as the evening settles around you both.`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Sit, sit, pour yourself tea. I have news about the tomb survey, and I would rather discuss it somewhere the walls do not have Lin family ears built into them."`,
            },
            {
              kind: 'text',
              text: `You pour for both of you and take the opposite cushion. She wraps her hands around the cup and breathes in the steam. The city noise is faint up here, reduced to the distant clatter of carts and the murmur of foot traffic in the streets below.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"The finance council wants to reduce the tomb expedition budget by a third. They think the survey has produced enough results to justify winding down." She takes a long drink. "I need to find something significant enough to change their minds before the next council session."`,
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
              text: `"Thank you for coming, {forename}! Sit." She gestures to the opposite cushion. "I wanted a conversation that did not involve formation diagrams or house politics for once. Is that so much to ask?"`,
            },
            {
              kind: 'text',
              text: `You pour tea for both of you and sit. The evening is warm, the terrace quiet, and the city below hums with the distant noise of the market closing for the night. She drinks and watches the rooftops in silence that feels easy rather than strained.`,
            },
          ],
        },
      ],
    },
  ],
};
