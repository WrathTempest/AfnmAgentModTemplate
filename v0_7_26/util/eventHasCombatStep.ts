import { EventStep } from '../types/event';

export const eventHasCombatStep = (steps: EventStep[]): boolean => {
  for (const step of steps) {
    if (step.kind === 'combat' || step.kind === 'battle' || step.kind === 'fightCharacter') {
      return true;
    }
    if (step.kind === 'choice') {
      for (const choice of step.choices) {
        if (eventHasCombatStep(choice.children)) {
          return true;
        }
      }
    }
    if (step.kind === 'conditional') {
      for (const branch of step.branches) {
        if (eventHasCombatStep(branch.children)) {
          return true;
        }
      }
    }
  }
  return false;
};
