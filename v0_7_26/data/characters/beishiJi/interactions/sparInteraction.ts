import { SparCharacterInteraction } from '../../../../types/character';
import { beishiJiAidFlag, beishiJiName } from '../beishiJiFlags';

export const sparInteraction: SparCharacterInteraction = {
  condition: '1',
  introSteps: [
    {
      kind: 'text',
      text: `You see ${beishiJiName} relaxing as you approach. As she spots you, she smiles and rushes over to you.`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'smiling',
      text: `"Why, {forename}, care to exchange some pointers? I've been experimenting and could use actual experience."`,
    },
  ],
  victorySteps: [
    {
      kind: 'approval',
      character: beishiJiName,
      amount: '1',
    },
    {
      kind: 'flag',
      flag: beishiJiAidFlag,
      value: `${beishiJiAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'startled',
      text: `"Wow, I really thought that was going to work this time. You're just too strong {forename}."`,
    },
  ],
  defeatSteps: [
    {
      kind: 'flag',
      flag: beishiJiAidFlag,
      value: `${beishiJiAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'laughing',
      text: `"Finally haha, thank you for going easy on me! With this, I'll be the one saving you next time {forename}!."`,
    },
  ],
  cooldown: 3,
};
