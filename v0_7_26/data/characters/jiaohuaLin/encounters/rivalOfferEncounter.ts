import { CharacterEncounter } from '../../../../types/character';
import { jiaohuaLinRivalOffer, jiaohuaLinFriendsUnlocked } from '../jiaohuaLinFlags';
import { genericJinshuAgent } from '../../genericJinshuAgent';
import {
  shenHendaCityName,
  shenHendaCityStreetName,
  mausoleumGateName,
} from '../../../locations/locationNames';
import { getNumericReward } from '../../../../util/getNumericReward';

export const rivalOfferEncounter: CharacterEncounter = {
  id: 'jiaohuaLinRivalOffer',
  condition: `${jiaohuaLinFriendsUnlocked} >= 1 && ${jiaohuaLinRivalOffer} == 0`,

  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are cutting through the south market when a man steps out from under a tea shop awning and falls into stride beside you. Weapon-pattern stitching runs up both his sleeves, the kind House Jinshu uses on their retainers. He smells of forge smoke and lamp oil.`,
    },
    {
      kind: 'speech',
      character: genericJinshuAgent.name,
      pose: 'stern',
      text: `He keeps his eyes on the road ahead, matching your pace through the crowd. "You are the one doing the fieldwork in the Tomb of Lu Bu Lin. House Jinshu has been following the Lin findings. The inheritance shards you have been pulling out of those realms are worth more than the princess is telling you."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Get to the point."`,
          children: [],
        },
        {
          text: `"How do you know what I have been pulling out?"`,
          children: [
            {
              kind: 'speech',
              character: genericJinshuAgent.name,
              text: `"You think the Lin family keeps secrets?" He scratches the side of his nose. "Everyone in the upper city knows what comes out of that tomb. The princess just thinks they don't."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericJinshuAgent.name,
      pose: 'offering',
      text: `He pulls a folded contract from his sleeve and holds it between two fingers. "House Jinshu wants those inheritance shards. We will pay you directly in spirit stones for each one you bring us. No middleman, no council politics, no waiting for the Lin family to decide what your work is worth."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I am not selling Jiaohua's research to a rival house."`,
          children: [
            {
              kind: 'speech',
              character: genericJinshuAgent.name,
              pose: 'stern',
              text: `He folds the contract back into his sleeve and tucks it away. "Her shards. Right." His mouth flattens. "Ask her sometime whose name is on the findings when they reach the council." He turns and walks back toward the tea shop.`,
            },
            {
              kind: 'flag',
              flag: jiaohuaLinRivalOffer,
              value: '1',
              global: true,
            },
          ],
        },
        {
          text: `"How much per shard?"`,
          children: [
            {
              kind: 'speech',
              character: genericJinshuAgent.name,
              pose: 'offering',
              text: `He presses a heavy pouch into your hand. The spirit stones inside click against each other, dense and warm. "That is for the conversation. Bring your next shard to House Jinshu in the upper city and we settle ongoing terms."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Take the spirit stones and agree.`,
                  children: [
                    {
                      kind: 'text',
                      text: `You pocket the pouch. He nods once and cuts back through the market stalls.`,
                    },
                    {
                      kind: 'money',
                      amount: `${getNumericReward(2000, 'coreFormation', 'Late')}`,
                    },
                    {
                      kind: 'flag',
                      flag: jiaohuaLinRivalOffer,
                      value: '2',
                      global: true,
                    },
                  ],
                },
                {
                  text: `Push the pouch back.`,
                  children: [
                    {
                      kind: 'speech',
                      character: genericJinshuAgent.name,
                      text: `He weighs the pouch in his palm. "The offer stays open for one week. After that, we find someone else." He tucks the pouch away and walks off.`,
                    },
                    {
                      kind: 'flag',
                      flag: jiaohuaLinRivalOffer,
                      value: '1',
                      global: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
