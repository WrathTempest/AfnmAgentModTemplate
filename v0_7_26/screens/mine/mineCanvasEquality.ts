import type { MineCanvasEdge, MineCanvasNode, MineCanvasVault } from './MineCanvasTypes';

/** Game counters and tooltip callbacks can change without changing any map pixels. */
export function mineNodesEqual(
  previous: readonly MineCanvasNode[],
  next: readonly MineCanvasNode[],
): boolean {
  return (
    previous === next ||
    (previous.length === next.length &&
      next.every((node, index) => {
        const old = previous[index];
        return (
          old === node ||
          Boolean(
            old &&
            old.id === node.id &&
            old.position.x === node.position.x &&
            old.position.y === node.position.y &&
            old.size === node.size &&
            old.name === node.name &&
            old.icon === node.icon &&
            old.kind === node.kind &&
            old.rarity === node.rarity &&
            old.reached === node.reached &&
            old.unique === node.unique &&
            old.extracting === node.extracting &&
            old.signal === node.signal &&
            old.prompt === node.prompt,
          )
        );
      }))
  );
}

export function mineEdgesEqual(
  previous: readonly MineCanvasEdge[],
  next: readonly MineCanvasEdge[],
): boolean {
  return (
    previous === next ||
    (previous.length === next.length &&
      next.every((edge, index) => {
        const old = previous[index];
        return (
          old === edge ||
          Boolean(
            old &&
            old.id === edge.id &&
            old.source === edge.source &&
            old.target === edge.target &&
            old.reached === edge.reached &&
            (old.waypoints === edge.waypoints ||
              (old.waypoints?.length === edge.waypoints?.length &&
                Boolean(
                  old.waypoints?.every(
                    (point, i) =>
                      point.x === edge.waypoints?.[i].x && point.y === edge.waypoints?.[i].y,
                  ),
                ))),
          )
        );
      }))
  );
}

export function mineVaultsEqual(
  previous: readonly MineCanvasVault[],
  next: readonly MineCanvasVault[],
): boolean {
  return (
    previous === next ||
    (previous.length === next.length &&
      next.every((vault, index) => {
        const old = previous[index];
        return (
          old === vault ||
          Boolean(
            old &&
            old.key === vault.key &&
            old.x === vault.x &&
            old.y === vault.y &&
            old.image === vault.image,
          )
        );
      }))
  );
}
