import type { Translatable } from './translatable';
export interface Tutorial {
  name: string;
  steps: TutorialStep[];
  skippable?: boolean;
  /** Screen, dialog, or tab IDs on which this explanation belongs. */
  contexts?: string[];
  /** Explain on first visit without waiting for a story flag. */
  autoStart?: boolean;
}

export type TutorialStep =
  | ClickTutorialStep
  | DescribeTutorialStep
  | GeneralTutorialStep
  | SuspendContStep;

export interface ClickTutorialStep {
  kind: 'click';
  elementId: string;
  description?: string;
}

export interface DescribeTutorialStep {
  kind: 'describe';
  elementId: string;
  description: Translatable;
}

export interface GeneralTutorialStep {
  kind: 'general';
  description: Translatable;
  elementId?: undefined;
}

export interface SuspendContStep {
  kind: 'wait';
  elementId: string;
  description?: string;
}
