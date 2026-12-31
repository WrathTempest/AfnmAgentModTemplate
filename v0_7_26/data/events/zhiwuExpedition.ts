import { EventStep } from '../../types/event';
import { zhiwuName } from '../characters/characterNames';
import { zhiwuIncursionQuestStarted } from '../quests/zhiwuIncursionFlags';

export const zhiwuExpeditionArrival: EventStep = {
  kind: 'conditional',
  branches: [
    {
      condition: `${zhiwuIncursionQuestStarted} && zhiwuExpeditionArrivalSeen == 0`,
      children: [
        {
          kind: 'text',
          text: 'You run your tongue over the grit coating your teeth. Beside you, Zhiwu spreads his leaves into the dry air. Their edges curl almost at once. He draws them close and catches your sleeve with a root. The fine hairs cling to the cloth as you turn back towards him.',
        },
        {
          kind: 'speech',
          character: zhiwuName,
          pose: 'offering',
          text: '"HOLD THIS." Zhiwu lays a leaf across your palm. It feels hot and stiff, its silver veins bright beneath the surface. "ZHIWU DREW TOO QUICKLY."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Cup the leaf to keep it steady. "Slowly. We can wait."',
              children: [
                {
                  kind: 'speech',
                  character: zhiwuName,
                  text: 'The leaf softens against your hand as its veins dim. "BETTER. CREATOR WOULD HAVE SEEN THAT BEFORE ZHIWU DID."',
                },
              ],
            },
            {
              text: '"Tell me what you need me to do."',
              children: [
                {
                  kind: 'speech',
                  character: zhiwuName,
                  text: '"KEEP IT OPEN. LIKE THAT." A root presses lightly against your thumb, spreading it further along the edge. "THE QI HERE MOVES DIFFERENTLY. ZHIWU IS LEARNING HOW MUCH TO TAKE."',
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: zhiwuName,
          pose: 'offering',
          text: 'Zhiwu lifts the leaf from your hand and turns it over, checking its underside. "CREATOR HELD THE SEEDLINGS LIKE THAT WHEN THEY TOOK TOO MUCH. ZHIWU USED TO WATCH."',
        },
        {
          kind: 'speech',
          character: zhiwuName,
          pose: 'smiling',
          text: '"I COULD SHOW THEM THIS PLACE." He folds the leaf and turns towards the ruins. "FIRST WE MUST FIND THE WAY THROUGH. COME, FRIEND-RIVAL. ZHIWU WILL WATCH THE QI."',
        },
        { kind: 'flag', flag: 'zhiwuExpeditionArrivalSeen', value: '1', global: true },
        { kind: 'clearCharacter' },
      ],
    },
  ],
};
