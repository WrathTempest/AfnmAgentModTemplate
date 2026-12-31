import type { GameLocation } from '../types/location';
import type { QuestStep } from '../types/quest';

export const isQuestStepAtLocation = (
  step: QuestStep,
  location: Pick<GameLocation, 'name' | 'buildings'>,
): boolean => {
  if (step.kind === 'guidance') {
    return step.locations?.includes(location.name) ?? step.location === location.name;
  }
  if (step.kind === 'event') {
    return step.locations?.includes(location.name) ?? step.event.location === location.name;
  }
  if (step.kind === 'missionHall') {
    return (
      Boolean(step.locations?.includes(location.name)) ||
      Boolean(location.buildings?.some((building) => building.kind === 'mission'))
    );
  }
  return false;
};
