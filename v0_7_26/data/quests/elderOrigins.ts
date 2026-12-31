import { Quest } from '../../types';
import { firstElderName } from '../characters/firstElder';
import { makerShardWitnessed } from '../soulShardDelve/makerShard';

export const eldersOrigins: Quest = {
  name: "Elder's Origins",
  description:
    'The first elder has asked you to explore the soul shard of his creator, to find out how and why he died and to search for a way to restore it.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      hint: 'Delve the soul shard and see the memories within.',
      completionCondition: makerShardWitnessed,
    },
    {
      kind: 'speakToCharacter',
      character: firstElderName,
      hint: 'Report back to the first elder and tell him what you saw in the soul shard.',
      event: [
        {
          kind: 'speech',
          character: firstElderName,
          text: `"Ah, you have returned, and I feel that you have something to share. So sit, and speak."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I saw the memories of your creator, the one you call the Maker. He was killed."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'sad',
          text: `"Killed." He says, and there is a long pause. "I... I see. W-who did this to him?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Someone called the First Disciple."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'weary',
          text: `He reaches up a hand to rub at his eyes. "The First Disciple? I have not heard that name. I..." He pauses once more. "I guess I should have known as much. He could never have failed to breakthrough on his own. But your description, the strength of this attacker. How have we not heard of a progenitor with his name?"`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'smiling',
          text: `"What else did you learn? Did you find a way to restore my world?" He says, his eyes lighting with eagerness once more.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I'm sorry. Not yet."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElderName,
          pose: 'smiling',
          text: `"Well, I have faith you will manage it, one day. Thank you for what you've shared. It has answered questions I've agonised over for so long."`,
        },
        {
          kind: 'speech',
          character: firstElderName,
          text: `"Take care."`,
        },
      ],
    },
    {
      kind: 'condition',
      hint: "Find a way to enter the First Elder's world. (Not available in this game version)",
      completionCondition: '0',
    },
  ],
  rewards: [],
};
