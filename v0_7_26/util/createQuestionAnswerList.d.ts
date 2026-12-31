import { EventStep } from '../types/event';
export interface QuestionAnswer {
  question: string;
  answer: EventStep[];
}
export declare const createQuestionAnswerList: (
  key: string,
  questions: QuestionAnswer[],
  exit: QuestionAnswer,
  showExitOnAllComplete?: boolean,
) => EventStep[];
