import { CharacterEncounter } from '../../../../../types/character';
import { jiaohuaLinName, jiaohuaLinFriendsUnlocked } from '../../jiaohuaLinFlags';
import { genericMaleCultivator3 } from '../../../genericMaleCultivator3';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

export const researcherArgumentEncounter: CharacterEncounter = {
  id: 'jiaohuaLinResearcherArgument',
  condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `Voices carry from the northern alcove. You round the corner to find Jiaohua standing over a kneeling researcher, one hand extended palm-up. The researcher clutches a formation rubbing to his chest with both arms.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [jiaohuaLinName],
      right: [genericMaleCultivator3.name],
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'stern',
      text: `"That rubbing was taken from panel seven. I catalogued panel seven three days ago. You are holding my work." Her hand stays extended, palm open.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'bowing',
      text: `"Miss Lin, I was told the northern alcove was open for independent study. I did not realize you had already..." He trails off under her gaze.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'examining',
      text: `She takes the rubbing from his hands with two fingers, examines it, and tucks it into her sleeve. "In the future, check the assignment board before touching anything north of the second junction." She turns and spots you. "Ah, {forename}! Walk with me. I need someone who does not require supervision."`,
    },
  ],
};
