import { ChoiceStepChoice, EventStep } from '../types/event';
import { QuestionAnswer } from '../types/QuestionAnswer';

export const createQuestionAnswerList = (
  key: string,
  questions: QuestionAnswer[],
  exit: QuestionAnswer,
  showExitOnAllComplete?: boolean,
): EventStep[] => [
  {
    kind: 'label',
    label: key,
  },
  {
    kind: 'choice',
    choices: [
      ...questions.map(
        (qa, i): ChoiceStepChoice => ({
          text: qa.question,
          showCondition: `${key}choice${i} == 0`,
          children: [
            {
              kind: 'flag',
              flag: `${key}choice${i}`,
              value: '1',
              global: false,
            },
            ...qa.answer,
            {
              kind: 'gotoLabel',
              label: key,
            },
          ],
        }),
      ),
      {
        text: exit.question,
        showCondition: showExitOnAllComplete
          ? questions.map((_, i) => `${key}choice${i}`).join(' == 1 && ')
          : undefined,
        children: [...exit.answer],
      },
    ],
  },
];
