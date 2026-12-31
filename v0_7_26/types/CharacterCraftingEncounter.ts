import type { EventStep } from '.';

export interface CharacterCraftingEncounter {
  condition: string;
  introSteps: EventStep[];
  exitSteps: EventStep[];
  character: string;
}
