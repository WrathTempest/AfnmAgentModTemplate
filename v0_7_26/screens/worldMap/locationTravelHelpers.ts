import { addMetric, maxMetric } from '../../util/playerMetrics';
import { XYPosition, Node } from 'reactflow';
import { GameLocation } from '../../types';
import type { AppDispatch, RootState } from '../../store';
import { advanceDays } from '../../store/slices/calendarSlice';
import { changeCurrentLocation } from '../../store/slices/locationSlice';
import { dijkstra } from '../../util/dijkstra';
import { getMoveSpeedMultiplier } from '../../util/getMoveSpeedMultiplier';
import { MapNetwork } from './layoutMapGraph';
import type { SoundEffectName } from '../../types/audio';

interface TravelHelpersConfig {
  network: MapNetwork;
  nodes: Node[];
  locationData: RootState['location'];
  player: RootState['player']['player'];
  breakthrough: RootState['breakthrough'];
  daysRemainingInMonth: number;
  dispatch: AppDispatch;
  playSfx: (sfx: SoundEffectName, delay?: number) => void;
}

export interface TravelHelpers {
  calculateRawTravelDistance: (location: GameLocation) => number | undefined;
  calculateRawTravelDistanceBetween: (
    startLocationName: string,
    location: GameLocation,
  ) => number | undefined;
  calculateTravelDistance: (location: GameLocation) => number | undefined;
  calculateEventTravelDistance: (location: GameLocation) => number | undefined;
  doTravel: (destinationName: string, distance: number) => void;
}

export function createTravelHelpers(config: TravelHelpersConfig): TravelHelpers {
  const {
    network,
    nodes,
    locationData,
    player,
    breakthrough,
    daysRemainingInMonth,
    dispatch,
    playSfx,
  } = config;

  const calculateRawTravelDistanceBetween = (
    startLocationName: string,
    location: GameLocation,
  ): number | undefined => {
    if (location.name === startLocationName) return 0;

    const link = network[startLocationName]?.find((e) => e?.location?.name === location.name);
    if (link) {
      return link.distance;
    }

    if (nodes.length) {
      const nodeMap = new Map<string, XYPosition>();
      for (const node of nodes) {
        if (!node.data?.location?.name || !node.position) {
          continue;
        }
        nodeMap.set(node.data.location.name, node.position);
      }

      const path = dijkstra<string>(
        startLocationName,
        location.name,
        (e) => e,
        (node) =>
          (network[node] ?? [])
            .filter((e) => nodeMap.has(e.location.name))
            .map((e) => ({ node: e.location.name, distance: e.rawDistance })),
      );

      if (path.success) {
        return Math.ceil(path.cost * getMoveSpeedMultiplier(player, breakthrough));
      }
    }

    return undefined;
  };

  const calculateRawTravelDistance = (location: GameLocation): number | undefined => {
    if (location.name === locationData.current) {
      return undefined;
    }
    return calculateRawTravelDistanceBetween(locationData.current, location);
  };

  const calculateTravelDistance = (location: GameLocation): number | undefined => {
    const distance = calculateRawTravelDistance(location);
    return distance !== undefined && distance <= 29 ? distance : undefined;
  };

  const calculateEventTravelDistance = (location: GameLocation): number | undefined => {
    const distance = calculateTravelDistance(location);
    return distance !== undefined && distance <= daysRemainingInMonth ? distance : undefined;
  };

  const doTravel = (destinationName: string, distance: number) => {
    dispatch(advanceDays(distance));
    addMetric('travelDays', distance);
    addMetric('travelDaysByMethod/' + (player.mount ? 'mounted' : 'onFoot'), distance);
    maxMetric('longestOverlandJourneyDays', distance);
    dispatch(changeCurrentLocation(destinationName));
    if (player.mount) {
      playSfx('Fly');
    } else {
      playSfx('Footstep');
    }
  };

  return {
    calculateRawTravelDistance,
    calculateRawTravelDistanceBetween,
    calculateTravelDistance,
    calculateEventTravelDistance,
    doTravel,
  };
}
