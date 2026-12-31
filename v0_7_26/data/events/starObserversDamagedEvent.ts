import { GameEvent, TriggeredEvent } from '../../types';
import { fallingStarObservatoryName } from '../locations/locationNames';

const starObserversDamagedEvent: GameEvent = {
  location: fallingStarObservatoryName,
  steps: [], //event where observatory laments loss of xidian and their warehouse -- explain the lore reason behind what the weird thing left behind in xidian is
};

export const starObserversDamagedTrigger: TriggeredEvent = {
  event: starObserversDamagedEvent,
  name: 'starObserversDamagedTriggerEvent',
  trigger: `0`, //`${xidianOutpostDestroyedFlag} == 1 && ${joinedObservers} == 1`,
  locations: [fallingStarObservatoryName],
  screens: ['location'],
};
