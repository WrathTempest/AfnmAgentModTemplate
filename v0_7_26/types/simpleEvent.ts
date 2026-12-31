import type { Translatable } from './translatable';
export interface SimpleGameEvent {
  location: string;
  steps: SimpleEventStep[];
}

export type SimpleEventStep = TextStep | SpeechStep | ChoiceStep;

interface TextStep {
  kind: 'text';
  text: Translatable;
}

interface SpeechStep {
  kind: 'speech';
  character: string;
  text: Translatable;
}

interface ChoiceStep {
  kind: `choice`;
  choices: SimpleChoiceStepChoice[];
}

export interface SimpleChoiceStepChoice {
  text: Translatable;
  children: SimpleEventStep[];
}
