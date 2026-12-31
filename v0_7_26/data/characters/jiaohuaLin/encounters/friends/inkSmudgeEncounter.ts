import { CharacterEncounter } from '../../../../../types/character';
import { jiaohuaLinName, jiaohuaLinFriendsUnlocked } from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

export const inkSmudgeEncounter: CharacterEncounter = {
  id: 'jiaohuaLinInkSmudge',
  condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `You round the corner into the eastern corridor and the scratch of a brush on parchment reaches you before anything else. Jiaohua sits cross-legged at a low desk pushed against the wall, a formation rubbing pinned flat under stone weights. Three ink sticks of different grades line the desk's edge, and a ceramic water dish holds her spare brushes upright. She works fast, her wrist turning in short precise strokes as she copies the rubbing's notation onto fresh paper.`,
    },
    {
      kind: 'text',
      text: `A streak of black ink runs from the corner of her jaw down to her collarbone, dried in a jagged line that follows the tendon of her neck. Her collar is pushed aside to keep it clean, the pale skin of her throat exposed above the robe's neckline, and she works on without any sign she knows it is there.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'examining',
      text: `She glances up when your shadow crosses her desk. "Good. Hold the lantern two inches to the left. The notation in the lower corner is fading and I need better light before I lose the fine strokes."`,
    },
    {
      kind: 'text',
      text: `You take the lantern from its bracket and hold it where she pointed. The light catches the ink on her jaw, and the streak gleams wet where a fresh smudge has layered over the dried line. She reaches up to tuck a strand of hair behind her ear, and her ink-stained fingers leave a dark thumbprint on her cheekbone.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'startled',
      text: `She catches you looking. Her brush stops mid-stroke. "What?" Her free hand goes to her face, finds the ink, and comes away stained. She stares at her fingertips, then touches her jaw and finds more. Her hand drops to her lap.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'blushing',
      text: `"How long has that been there." She wipes her jaw with her sleeve, smearing it worse and spreading the thumbprint on her cheekbone into a grey smudge. She looks at her sleeve, sees the damage, and sets her brush down with a sharp click against the desk. "Do not answer that, {forename}."`,
    },
    {
      kind: 'text',
      text: `She picks the brush back up, dips it in fresh ink, and turns to the rubbing with her jaw still streaked dark and the thumbprint on her cheek settled into a faint grey shadow. You hold the lantern steady while she fills three more strips of parchment, the only sound her brush and the low hum of the formation-lanterns along the corridor walls.`,
    },
  ],
};
