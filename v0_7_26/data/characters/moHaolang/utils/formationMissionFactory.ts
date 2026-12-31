import { EventStep, Quest, QuestReward, Realm } from '../../../../types';
import { formationToken } from '../../../items/tokens/formationToken';
import { getNumericReward } from '../../../../util/getNumericReward';
import { tr } from '../../../../util/translation';
import { formationRepairMonth, moHaolangName } from '../moHaolangFlags';

export const createFormationTendingMission = (
  location: string,
  realm: Realm,
  eventSteps: EventStep[],
  reportBackSpeech: string,
): Quest => {
  const spiritStones = getNumericReward(2965, realm, 'Late');
  const formationPuzzle = eventSteps.find((step) => step.kind === 'formationPuzzle');
  const formationTokenStep = formationPuzzle?.success.find(
    (step) => step.kind === 'addItem' && step.item.name === formationToken.name,
  );
  const formationTokens =
    formationTokenStep?.kind === 'addItem' ? Number(formationTokenStep.amount) : undefined;
  const formationTokenReward: QuestReward[] =
    formationTokens === undefined
      ? []
      : [{ kind: 'item', item: formationToken, amount: formationTokens }];

  return {
    name: `Formation Tending: ${location}`,
    displayName: tr('Formation Tending: {location}', { location }),
    description: tr(
      '{moHaolangName} has directed you to {location}. His research has revealed the location of a formation that has been around for millennia. Your task is to investigate the area, find the formation, and correct some of its recent failings.',
      { moHaolangName, location },
    ),
    category: 'side',
    steps: [
      {
        kind: 'event',
        hint: tr(
          'Go to {location}, Mo Haolang has indicated he has uncovered a formation in need of repair there.',
          { location },
        ),
        event: {
          location,
          steps: [...eventSteps],
        },
      },
      {
        kind: 'speakToCharacter',
        hint: tr('Return to {moHaolangName} to inform him of your success.', { moHaolangName }),
        character: moHaolangName,
        event: [
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'thoughtful',
            text: reportBackSpeech,
          },
          {
            kind: 'money',
            amount: `${spiritStones}`,
          },
          {
            kind: 'flag',
            flag: formationRepairMonth,
            value: 'month + 6',
            global: true,
          },
          {
            kind: 'approval',
            character: moHaolangName,
            amount: '3',
          },
        ],
      },
    ],
    rewards: [
      ...formationTokenReward,
      {
        kind: 'money',
        amount: spiritStones,
      },
    ],
  };
};
