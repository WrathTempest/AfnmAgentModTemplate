import { CharacterEncounter } from '../../../../../types/character';
import { getRelPathFlag } from '../../../../../util/getRelPathFlag';
import { jiaohuaLinName, jiaohuaLinPathSelected } from '../../jiaohuaLinFlags';
import {
  mausoleumGateName,
  shenHendaCityName,
  shenHendaCityStreetName,
} from '../../../../locations/locationNames';
import { genericFemaleCultivator } from '../../../genericFemaleCultivator';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;
const swornPath = `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`;

export const competitorEncounter: CharacterEncounter = {
  id: 'jiaohuaLinCompetitor',
  condition: `${jiaohuaLinPathSelected} >= 1`,
  cooldown: { min: 5, max: 10 },
  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are leaving the formation supply shop when a woman in layered green silk steps directly into your path, close enough that you have to stop. She is tall, sharp-featured, and wears a jade comb in her hair that marks her as minor nobility.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [jiaohuaLinName],
      right: [genericFemaleCultivator.name],
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      text: `"You are the one working with Jiaohua Lin on the tomb survey, yes? I have heard your name come up in several interesting conversations." She tilts her head, studying you. "I represent a consortium of independent researchers. We could use someone with your field experience, and we pay better than House Lin's gratitude."`,
    },
    {
      kind: 'text',
      text: `Before you can respond, a hand lands on the woman's shoulder from behind. Jiaohua's fingers press into the green silk, and the woman goes rigid.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `Jiaohua steps around the woman and positions herself between you, her back half-turned toward you. "The Mei consortium's last three expeditions lost money, lost personnel, and lost the confidence of every backer in the upper city." She smiles, bright and pleasant, and the woman flinches. "You are recruiting in my district, from my people, and you are doing it badly."`,
    },
    {
      kind: 'text',
      text: `The woman's mouth opens and shuts. She glances at Jiaohua's hand on her shoulder, at you behind Jiaohua, and takes a half-step back. Jiaohua lets her go.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'worried',
      text: `"I meant no offense, Lady Lin. It was merely a professional inquiry."`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'stern',
      text: `"Then take your professional inquiry elsewhere."`,
    },
    {
      kind: 'text',
      text: `The woman bows, shallow and quick, and walks away into the market crowd. Her footsteps quicken once she clears the nearest stall.`,
    },
    {
      kind: 'setCharacter',
      character: jiaohuaLinName,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'text',
              text: `Jiaohua turns to face you. Her hand rises to your collar and straightens a fold that was already straight, her fingertips pressing against your chest.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"You are mine, {forename}." Her fingers smooth the fabric flat, warm and deliberate. "If anyone else approaches you with an offer, tell them to speak to me first. I will handle it."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `Jiaohua turns to you and pushes a strand of hair behind her ear, her shoulders loosening.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"I know you can handle that yourself. I stepped in because the Mei consortium plays dirty, and I did not want them getting a foothold." She folds her arms. "If you want to hear their offer properly, I will not stop you. But I wanted you to know what they are."`,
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
              text: `"The Mei consortium has been circling our survey results for months. They cannot do the work themselves, so they try to poach the people who can." She glances in the direction the woman left. "You are free to work with whomever you choose, {forename}, but if you take a contract with them, everything you learn about the tomb becomes theirs. I would rather you know that before someone makes it sound like a simple job offer."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"The Mei consortium is not what they present themselves as. Their field record is poor and their backers are losing patience." She adjusts her sleeve. "You are free to work with whomever you choose, {forename}, but I thought you should hear the full picture."`,
            },
          ],
        },
      ],
    },
  ],
};
