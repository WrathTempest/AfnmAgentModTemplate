import { Quest } from '../../../types/quest';
import { diaoShuName } from '../../characters/characterNames';
import {
  puppetConstructed,
  puppetFactoryDoorPassed,
  puppetFactoryOverseerPassed,
  puppetFactoryPowerPuzzlePassed,
  puppetFactoryPuppetReady,
  puppetFactoryUnlocked,
} from '../../locations/coreFormation/puppetFactory';
import { researchCampName } from '../../locations/locationNames';

export const ancientIndustry: Quest = {
  name: 'Ancient Industry',
  description: 'Diao Shu has asked you to investigate the Clockwork Forge Ruin.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: 'Enter the Clockwork Forge Ruin',
      completionCondition: puppetFactoryUnlocked,
    },
    {
      kind: 'condition',
      hint: 'Find a way to enter the ruin',
      completionCondition: puppetFactoryDoorPassed,
    },
    {
      kind: 'condition',
      hint: 'Restore power to the manufactory',
      completionCondition: puppetFactoryPowerPuzzlePassed,
    },
    {
      kind: 'condition',
      hint: 'Deal with the metal giant',
      completionCondition: puppetFactoryOverseerPassed,
    },
    {
      kind: 'condition',
      hint: 'Bring the resources to construct a new puppet',
      completionCondition: `${puppetFactoryPuppetReady} == 1 || ${puppetConstructed} == 1`,
    },
    {
      kind: 'condition',
      hint: 'Insert a crystal to complete the puppet',
      completionCondition: puppetConstructed,
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Return to Diao Shu and tell her about the manufactory.',
      event: [
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Ah, you're back! Tell me, what have you discovered?"`,
        },
        {
          kind: 'text',
          text: 'You recount your discovery of the manufactory and the puppet you constructed.',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'startled',
          text: `"Fascinating! I've heard of these constructs, but never seen one in person. I can't wait to see what it can do. I'll get some researchers over there immediately! Well done, {forename}. You've been a great help to us."`,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'ancientIndustryCompleted',
        },
        {
          kind: 'reputation',
          name: researchCampName,
          amount: '3',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"See you around."`,
        },
      ],
    },
  ],
  rewards: [],
};
