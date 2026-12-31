import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import {
  jiaohuaLinName,
  jiaohuaLinFriendsUnlocked,
  jiaohuaLinConfidantUnlocked,
  jiaohuaLinPathSelected,
} from '../../jiaohuaLinFlags';
import { genericMaleCultivator3 } from '../../../genericMaleCultivator3';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../../../../locations/locationNames';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;

export const reputationPrecedesEncounter: CharacterEncounter = {
  id: 'jiaohuaLinReputationPrecedes',
  condition: `1`,
  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are passing through the market square when a young cultivator steps into your path, one hand raised. His sect badge marks him as a junior from one of the smaller houses. Behind him, two more hover near a pillar, watching.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      text: `"You are the one traveling with the Lin heir, yes? I have a proposition regarding access to..."`,
    },
    {
      kind: 'text',
      text: `Jiaohua's voice cuts across him from behind your shoulder, and the two cultivators by the pillar straighten before you even register her presence.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smug',
      text: `"Oh, how exciting, another proposition." She steps between you and the cultivator, her smile bright and entirely unhelpful. "Third floor, east wing, Lin administrative office. They love external inquiries. Off you go."`,
    },
    {
      kind: 'text',
      text: `The cultivator looks between you and Jiaohua. His companions have already started backing away. He bows once, too quickly, and follows them into the crowd.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${devotedPath}`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
            {
              kind: 'text',
              text: `Jiaohua watches them go. Her hand finds the small of your back, and she steers you away from the junction, her grip firm through the fabric.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"Third time this month." Her hand stays where it is, warm and steady. "I have already posted a standing notice at the Lin administrative office naming you as a protected associate. Anyone who approaches you without clearance answers to me." She glances at you, mouth curving. "You do not get a say in this, {forename}. It is already done."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1 && ${defiantPath}`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'stern' },
            {
              kind: 'text',
              text: `Jiaohua steps up beside you, arms folded, and stares after the retreating cultivators until they round the corner.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"You could have handled that yourself." She unfolds her arms and glances at you. "I stepped in because it was faster. These people see you near Lin property and assume you are a point of access." She turns to face you fully. "You are not a door, {forename}. They need to learn that."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinPathSelected} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `She pulls a printed card from her sleeve and turns it between her fingers. "I had these made last week. Lin liaison office address, submission guidelines, office hours." She tucks it back. "Next time, hand them one before they finish their opening sentence, {forename}. It saves time."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinConfidantUnlocked} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'weary',
              text: `"Well, that was tedious." She adjusts her sleeve where the movement of stepping forward has rumpled the cuff. "Your proximity to the Lin house attracts that sort, I am afraid. I will have a word with the right people, {forename}. Should cut it down."`,
            },
          ],
        },
        {
          condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"If anyone else approaches you about Lin business, tell them to file a formal request. They know the process." She smooths the front of her robe and gives you a quick, conspiratorial look. "It will not happen often, {forename}. But now you have the standard response ready."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'weary',
              text: `"How tiresome. Some people have no sense of when they are not wanted." She gives you a brief, warm look. "If it happens again, send them to the Lin administrative office, {forename}. That will sort them out."`,
            },
          ],
        },
      ],
    },
  ],
};
