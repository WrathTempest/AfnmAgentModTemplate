import { Character, CharacterState } from '../types/character';
import { FallenStarState } from '../types/reduxState';
import { evalExp } from './evalExpNoFloor';
import { CharacterRelationshipDefinition } from '../types/character';
import { getCachedUnlockedLocations } from './unlockedLocations';

export const getCharacterLocation = (
  character: Character,
  state: CharacterState,
  flags: Record<string, number>,
  isFollowing: boolean,
  currentPlayerLocation: string,
  starData: FallenStarState,
): string => {
  if (isFollowing) {
    return currentPlayerLocation;
  }

  const path = state.relationshipPath;
  const relationshipArray: CharacterRelationshipDefinition[] =
    path && character.relationshipPaths?.[path]
      ? character.relationshipPaths[path]
      : (character.relationship ?? []);
  if (relationshipArray.length > 0) {
    const relDef = relationshipArray[state.relationshipIndex];
    if (
      relDef &&
      state.approval >= relDef.requiredApproval &&
      relDef.progressionEvent &&
      (!relDef.progressionEvent.requirement ||
        evalExp(relDef.progressionEvent.requirement.condition, flags)) &&
      relDef.progressionEvent.locationOverride &&
      getCachedUnlockedLocations(flags).names.has(relDef.progressionEvent.locationOverride)
    ) {
      return relDef.progressionEvent.locationOverride;
    }
  }

  const assignment = character.locationOverrides?.findLast((entry) =>
    evalExp(entry.condition, flags),
  );
  if (assignment) {
    return assignment.location;
  }

  const def = character.definitions[state.defIndex];

  const currentLocation = def?.locations?.findLast((e) => evalExp(e.condition, flags));

  if (!currentLocation) {
    return '';
  }

  switch (currentLocation.kind) {
    case 'wander':
      return currentLocation.route[state?.locationCycleIndex ?? 0]?.location;
    case 'random':
      return currentLocation.locations[state?.locationCycleIndex ?? 0]?.location;
    case 'static':
      return currentLocation.location;
    case 'star':
      var min: number = 0;
      var max: number = 100;
      var location: string = '';
      const locations: string[] = [];
      Object.entries(starData.activeSites).forEach(([locationName, site]) => {
        if (currentLocation.mode === 'highest') {
          if (min < site.remainingThreatPercentage) {
            min = site.remainingThreatPercentage;
            location = locationName;
          }
        } else if (currentLocation.mode === 'more' && currentLocation.percentage) {
          if (currentLocation.percentage <= site.remainingThreatPercentage) {
            locations.push(locationName);
          }
          location = locations[locations.length - 1];
        } else if (currentLocation.mode === 'less' && currentLocation.percentage) {
          if (currentLocation.percentage >= site.remainingThreatPercentage) {
            locations.push(locationName);
          }
          location = locations[locations.length - 1];
        } else {
          if (max > site.remainingThreatPercentage) {
            max = site.remainingThreatPercentage;
            location = locationName;
          }
        }
      });
      if (location === '') {
        location = currentLocation.fallbackLocation;
      }
      return location;
  }
};
