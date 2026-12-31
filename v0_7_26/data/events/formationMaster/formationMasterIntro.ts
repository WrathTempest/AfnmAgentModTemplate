import { GameEvent, TriggeredEvent } from '../../../types';
import { formationMasterName } from '../../characters/characterNames';
import { formationsLearned } from '../../flags/unlockFlags';
import { formationTutorSteps } from '../../formations/formationTutorSteps';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  jiaoRestStopName,
  mausoleumGateName,
  shenHendaCityName,
  xiDianOutpostName,
} from '../../locations/locationNames';

export const formationMasterIntroEvent: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: `As you arrive, you notice a group of cultivators watching a demonstration. Stepping into the crowd you get close enough to hear what is being said.`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      pose: 'pointing',
      text: `"Now you can clearly see these wondrous effects! These weapons are clearly not just for show, they are a part of a formation! No longer must you scrounge together whatever you have in an attempt to progress, formations are the answer!"`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      text: `"We free cultivators have been put down for too long, and this is the breakthrough we need! With formations, we can finally match up to the sects and nobles, and their endless supply of resources!"`,
    },
    {
      kind: 'text',
      text: `With a flourish of his hands and a flashing lustrous orb glowing brightly, numerous blades, bells, and shields revolve around the man, emitting shocking pressure.`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      pose: 'shouting',
      text: `"This is the power of formations! With the right weapons and the right formation, you can achieve anything! I will sell the recipes for these stunning pieces, for a fraction of the price sects would charge!"`,
    },
    {
      kind: 'flag',
      flag: 'formationMasterMet',
      value: `1`,
      global: true,
    },
    {
      kind: 'text',
      text: `The man turns around and all the swirling weapons and shields fly into his storage ring as he steps back from the crowd.`,
    },
    {
      kind: 'speech',
      character: formationMasterName,
      pose: 'smiling',
      text: `"Any who has desires for power or questions step forward now, I can deliver you the power you seek!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm interested in how those are made."`,
          showCondition: `${formationsLearned} == 0`,
          children: [...formationTutorSteps],
        },
        {
          text: `Inspect the man's wares.`,
          children: [
            {
              kind: 'speech',
              character: formationMasterName,
              text: `"A disciple of the Nine Mountain Sect? Well, your spirit stones are as good as anyone else's. Come and take a look."`,
            },
            {
              kind: 'updateCharacterDefinition',
              character: formationMasterName,
            },
            {
              kind: 'tradeWithCharacter',
              character: formationMasterName,
            },
          ],
        },
        {
          text: `Ignore the man's ramblings.`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: formationMasterName,
      pose: 'smiling',
      text: `"If you see me in the future, feel free to ask me about formations, I will be happy to impart my knowledge!"`,
    },
    {
      kind: 'text',
      text: `The crowd is riled up and you can see the passion of nearby free cultivators reaching a height you didn't know possible. Making your way out of the crowd, you return to what you were doing before, thinking about that man's words.`,
    },
  ],
};

export const formationMasterIntro: TriggeredEvent = {
  event: formationMasterIntroEvent,
  name: 'formationMasterIntro',
  trigger: `(craftskill > 15) && (formationMasterMet == 0)`,
  screens: ['location'],
  locations: [
    xiDianOutpostName,
    fallingStarObservatoryName,
    jiaoRestStopName,
    shenHendaCityName,
    mausoleumGateName,
    crystalShoreName,
  ],
};
