import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinFriendsUnlocked } from '../../jiaohuaLinFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../../../../locations/locationNames';
import { genericMaleCultivator3 } from '../../../genericMaleCultivator3';
import { genericFemaleCultivator } from '../../../genericFemaleCultivator';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;
const swornPath = `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`;

export const politicalWhispersEncounter: CharacterEncounter = {
  id: 'jiaohuaLinPoliticalWhispers',
  condition: `${jiaohuaLinFriendsUnlocked} >= 1`,
  cooldown: { min: 5, max: 10 },
  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are passing the archway outside the Lin district market when two cultivators catch your ear, their voices pitched low but not low enough. You catch your own name before you catch theirs.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'stern',
      text: `"...every time I've seen them at the tomb site, the Lin princess is there too. Standing close. Directing the work." He shifts his weight and folds his arms. "Nobody outside the family gets that close to Lin operations unless they are owned."`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      text: `"Maybe they're just useful. Lin doesn't waste time on people who can't deliver." She glances toward the market crowd. "Either way, I wouldn't want to be the one House Jinshu sends to find out."`,
    },
    {
      kind: 'text',
      text: `They notice you at the same moment. The man's mouth snaps shut. The woman's eyes widen, and she grabs his elbow and steers him into the market crowd. Their robes disappear between the stalls.`,
    },
    {
      kind: 'text',
      text: `A hand settles on the small of your back from behind, warm through the fabric, and you catch the scent of sandalwood and formation ink.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smug',
      text: `"Oh, I heard all of that." Jiaohua steps up beside you, her gaze tracking the two cultivators through the crowd. "Charming, aren't they?"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'text',
              text: `Her hand slides from your back to your arm, fingers hooking into the crook of your elbow. She turns you toward the market, already walking.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"Let them talk. The more they speculate about what you are to me, the fewer people will try to approach you with offers." Her grip tightens on your arm. "That suits me perfectly."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `She drops her hand from your back and steps to the side, her mouth thin, leaving a proper gap between you.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"People will draw their own conclusions about us regardless of what we do." She looks at you, one eyebrow raised. "I stopped paying attention to market gossip years ago. Far more productive, {forename}."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Court gossip is inevitable when a noble house takes an interest in someone outside their ranks. It is the price of being interesting!" She folds her arms. "If it bothers you, I can have a word with the right people. One conversation would stop it."`,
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
              text: `"People talk. It means we are doing something worth talking about, {forename}." She brushes a strand of golden hair behind her ear and gives you a conspiratorial look. "I consider it a compliment."`,
            },
          ],
        },
      ],
    },
  ],
};
