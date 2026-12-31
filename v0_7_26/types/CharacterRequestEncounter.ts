import type { EventStep } from '.';

export interface CharacterRequestEncounter {
  condition: string;
  introSteps: EventStep[];
  character: string;
  preRewardSteps: EventStep[];
  postRewardSteps: EventStep[];
  failureSteps: EventStep[];
}
