import type { RootState } from '../../..';
import type { SpawnMapEventStep } from '../../../../types/event';
import type { LocationContentsState } from '../../../../types/reduxState';
import { locationMap } from '../../../../data/locations/locations';
import { selectMapEvent } from '../../../../util/mapEventUtils';
import { handleRemoveItem } from './handleRemoveItem';

export const handleSpawnMapEvent = (
  state: RootState,
  step: SpawnMapEventStep,
  flags: Record<string, number>,
): boolean => {
  const location = locationMap[step.location];
  const settings = location?.mapEventSettings;
  const contents: LocationContentsState = state.location.locations[step.location] ?? {
    buildingState: {},
    currentMapEventName: undefined,
    currentMapEventDuration: 0,
    mapEventCooldown: {},
  };
  const payment = state.inventory.items.find((item) => item.name === step.cost.item);
  const event = settings && (contents.activeMapEvents?.length ?? 0) < settings.maxActive &&
    (payment?.stacks ?? 0) >= step.cost.amount
    ? selectMapEvent(location, contents, flags, Math.random())
    : undefined;

  if (event) {
    handleRemoveItem(state, {
      kind: 'removeItem',
      item: { name: step.cost.item },
      amount: String(step.cost.amount),
    }, flags);
    state.location = {
      ...state.location,
      locations: {
        ...state.location.locations,
        [step.location]: {
          ...contents,
          activeMapEvents: [...(contents.activeMapEvents ?? []), { name: event.name, duration: 0 }],
          mapEventHistory: [event.name, ...(contents.mapEventHistory ?? [])].slice(0, 4),
        },
      },
    };
  }

  state.gameEvent.eventStepStack.push([...(event ? step.success : step.unavailable)]);
  state.gameEvent.indexStack[state.gameEvent.indexStack.length - 1]++;
  state.gameEvent.indexStack.push(-1);
  return true;
};
