import { useEffect, useRef } from 'react';
import type { Node, ReactFlowInstance, XYPosition } from 'reactflow';
import type { GameLocation } from '../../types/location';
import { getLocationCenter } from '../../util/getLocationSize';

export function useWorldMapCamera(
  flow: ReactFlowInstance<object, object> | undefined,
  playerFitNodes: Node[],
  location: Pick<GameLocation, 'name' | 'position' | 'size'> | undefined,
  playerPosition: XYPosition,
  controllerActive: boolean,
) {
  const lastCenteredLocation = useRef<string | null>(null);
  const wasControllerActive = useRef(false);

  useEffect(() => {
    if (!flow?.viewportInitialized || !location || playerFitNodes.length === 0) return;

    const firstOpen = lastCenteredLocation.current === null;
    const locationChanged = lastCenteredLocation.current !== location.name;
    const controllerActivated = controllerActive && !wasControllerActive.current;

    if (firstOpen && !controllerActive) {
      flow.fitView({ nodes: playerFitNodes, padding: 1, duration: 0 });
    } else if (locationChanged || controllerActivated) {
      // The controller cursor stays at the viewport centre. Aim it at the
      // location circle, rather than the player icon above that circle.
      const center = controllerActive
        ? getLocationCenter(location)
        : { x: playerPosition.x + 50, y: playerPosition.y + 50 };
      flow.setCenter(center.x, center.y, {
        zoom: flow.getZoom(),
        duration: firstOpen ? 0 : 500,
      });
    }

    lastCenteredLocation.current = location.name;
    wasControllerActive.current = controllerActive;
  }, [flow, playerFitNodes, location, playerPosition, controllerActive]);
}
