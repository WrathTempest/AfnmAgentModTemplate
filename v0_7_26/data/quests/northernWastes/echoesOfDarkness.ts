import { Quest } from '../../../types/quest';
import { diaoShuName } from '../../characters/characterNames';
import {
  shadowedOasisFirstVisit,
  shadowedOasisTeleportationDiscovered,
} from '../../locations/coreFormation/demonicCultivatorBase';
import { researchCampName } from '../../locations/locationNames';

export const echoesOfDarkness: Quest = {
  name: 'Echoes of Darkness',
  description: 'Diao Shu has asked you to investigate the Shadowed Oasis Ruin.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: 'Travel to the Shadowed Oasis Ruin in the south east of the Northern Wastes, and discover what lies within.',
      completionCondition: shadowedOasisFirstVisit,
    },
    {
      kind: 'condition',
      hint: 'Destroy the teleportation formation within the central chamber.',
      completionCondition: shadowedOasisTeleportationDiscovered,
    },
    {
      kind: 'speakToCharacter',
      character: diaoShuName,
      hint: 'Return to Diao Shu and inform her of the goings-on within the ruin.',
      event: [
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Ah, you're back! Tell me, what have you discovered?"`,
        },
        {
          kind: 'text',
          text: 'You recount your discovery of the demonic cultivators within the ruin, including the teleportation formation you found and destroyed.',
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'thoughtful',
          text: `"So, that's how they keep getting more of their members into the wastes. Well, into the whole region I guess. I fully support your proposal of getting out there and breaking the rest of their formations. Go on, really ruin their day."`,
        },
        {
          kind: 'speech',
          character: diaoShuName,
          pose: 'smiling',
          text: `"Well done though, I'll send some researchers over to catalogue anything left in the ruins. Once again, you've been a massive help. Thanks."`,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'echoesOfDarknessCompleted',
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
          text: `"Be seeing you, {forename}."`,
        },
      ],
    },
  ],
  rewards: [],
};
