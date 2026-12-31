import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinPathSelected } from '../../jiaohuaLinFlags';
import {
  shenHendaCityName,
  tombOfLuBuLinName,
  tombCorridorName,
} from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const watchingYouEncounter: CharacterEncounter = {
  id: 'jiaohuaLinWatchingYou',
  condition: `${jiaohuaLinPathSelected} >= 1`,
  locations: [shenHendaCityName, tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `You feel the weight of someone's gaze on the back of your neck. The sensation is steady and deliberate, a pressure that pins you between the shoulder blades. When you turn, Jiaohua is standing ten paces behind you with her arms folded across her chest, watching. Her eyes hold yours the moment they meet.`,
    },
    {
      kind: 'text',
      text: `The light catches her golden hair where it falls across one shoulder. Her arms are folded tight, her weight settled on one hip, and a thin layer of dust has gathered on her boots.`,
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
              pose: 'sensuous',
              text: `"Don't stop on my account." She closes the distance between you, her steps unhurried, her gaze running from your hands to your shoulders and back. "I was enjoying the view."`,
            },
            {
              kind: 'text',
              text: `She stops beside you, close enough that her sleeve brushes your arm. Her fingers find the back of your collar and adjust it, a small tug that straightens the fabric where it has creased from your work. Her knuckles press against the nape of your neck, warm through the cloth.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Oh, the shoulder correction held! I can see it from here." Her hand lingers at your collar, fingertips tracing the seam down to the edge of your shoulder. "I will be in the eastern wing until sundown. Find me when you are finished here, {forename}."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `She walks toward you, but her stride slows the closer she gets. She stops just outside arm's reach and lets her arms fall to her sides.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `"You felt that." She pushes a strand of hair behind her ear. "I was watching you train yesterday as well. You were too focused to bother."`,
            },
            {
              kind: 'text',
              text: `She tilts her head, studying your stance. Her gaze moves from your feet to your hands, reading the position the way she reads formation diagrams.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"You have been adjusting the stance since last week. It looks good!" She folds her arms again, looser this time. "I would ask what changed, but I think I already know. You corrected the shoulder yourself." The corner of her mouth shifts. "That is exactly what I was hoping to see, {forename}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `"I was looking at the formation lines behind you. Purely professional." She unfolds her arms and walks past, but her gaze flicks across your face before settling on the wall. "The second junction has shifted since last week, which is very exciting. I need to update the survey."`,
            },
            {
              kind: 'text',
              text: `She pulls a charcoal stick from her sleeve and marks a notation on the wall beside the junction, her strokes quick and precise along the formation groove that runs directly behind where you were standing.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"You may accompany me while I map the rest of the section, if you have nothing better to do." She tucks the charcoal away and glances at you over her shoulder with a quick smile. "I could use someone to hold the lantern, {forename}."`,
            },
          ],
        },
      ],
    },
  ],
};
