import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import {
  jiaohuaLinName,
  jiaohuaLinFriendsUnlocked,
  jiaohuaLinConfidantUnlocked,
  jiaohuaLinPathSelected,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const passingGreetingEncounter: CharacterEncounter = {
  id: 'jiaohuaLinPassingGreeting',
  condition: `1`,
  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `You round the second junction where the corridor narrows and the formation-lanterns thin out. Between two pools of light, you nearly walk into Jiaohua coming the other direction. She has a rolled survey map under one arm and chalk dust across her knuckles.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'shouting',
      text: `"Oh, careful! The floor tiles ahead are loose, I nearly went down myself an hour ago." She shifts the map to her other arm and tilts it so you can see the freshly drawn section. "Good news, though. The eastern wing has a collapsed support beam blocking the main passage, and I have been rerouting the survey around it. Guess what I found behind the collapse?"`,
    },
    {
      kind: 'text',
      text: `She points to a branching line on the map where the passage splits into three smaller corridors. Her fingernail traces the leftmost route.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `"Three new corridors! This one reconnects to the main passage past the collapse. The other two dead-end, but I am not convinced they were always dead ends." She rolls the map back up and tucks it under her arm, eyes bright. "I have been having a wonderful morning."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${devotedPath}`,
          children: [
            {
              kind: 'text',
              text: `She reaches out and brushes a smudge of dust from your collar. Her fingers press flat against your chest and stay there.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"You have been in the sealed sections. I can smell the mineral deposits on you." She steps closer, her hand still on your chest, and adjusts your collar with her other hand. "When you are done, come to the eastern route. I will be there until sundown." Her thumb traces your collarbone through the fabric. "That is not a request, {forename}."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${defiantPath}`,
          children: [
            {
              kind: 'text',
              text: `She holds the map out to you, rolled tight, and waits for you to take it.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `"I finished the eastern section, but the third fork has unstable ceiling work and my researchers will not go near it." She tucks a strand of hair behind her ear. "You have been deeper in the tomb than anyone else. Would you check whether the passage is clear on your way through, {forename}?"`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"I am heading back to cross-reference these measurements, but if you are running a Mystical Region in the eastern wing today, come find me after! My researchers cannot survive past the first layer, and I am desperate for fresh observations, {forename}."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinConfidantUnlocked} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Oh, if you are heading deeper, take the left fork past the chalk marks. The right side has unstable ceiling work and I would rather not fish you out of the rubble." She tilts her head. "Do be careful past the collapse, {forename}. The corridors shift after the survey teams finish, and I have lost two lanterns to it already."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Left fork is clear, stay away from the right." She steps past you, then turns back. "Oh! There is a water flask in the alcove near the third lantern. I left it this morning. Take it if you need it, {forename}, I have another."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              text: `"Left fork is passable, avoid the right!" She gives you a quick nod and continues past. "Good luck in there, {forename}."`,
            },
          ],
        },
      ],
    },
  ],
};
