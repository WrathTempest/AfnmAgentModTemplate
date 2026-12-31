import type { MineCanvasEdge, MineCanvasNode, MineCanvasVault } from '../MineCanvasTypes';
import type { Bounds, Pair, Scene, SceneNode, ScenePath } from './VisualTypes';
import { mineEdgesEqual, mineNodesEqual, mineVaultsEqual } from '../mineCanvasEquality';

interface PathEntry {
  path: ScenePath;
  bounds: Bounds;
}
export interface SceneSelection {
  scene: Scene;
  nodes: SceneNode[];
  vaults: readonly MineCanvasVault[];
  routes: Path2D;
  reached: Path2D;
}
const binSize = 675;
const key = (x: number, y: number): string => `${x},${y}`;

/** Index only the supplied game-visible graph. This layer never discovers or generates chambers. */
export function createSceneIndex(): {
  update(
    nodes: readonly MineCanvasNode[],
    edges: readonly MineCanvasEdge[],
    vaults: readonly MineCanvasVault[],
  ): boolean;
  select(bounds: Bounds): SceneSelection;
  nodes(): readonly SceneNode[];
  revision(): number;
  dispose(): void;
} {
  let lastNodes: readonly MineCanvasNode[] | undefined;
  let lastEdges: readonly MineCanvasEdge[] | undefined;
  let lastVaults: readonly MineCanvasVault[] = [];
  let nodes: SceneNode[] = [],
    revision = 0,
    selectionKey = '';
  const nodeBins = new Map<string, SceneNode[]>(),
    pathBins = new Map<string, PathEntry[]>();
  let selection: SceneSelection = {
    scene: { key: '', revision: 0, nodes: [], paths: [] },
    nodes: [],
    vaults: [],
    routes: new Path2D(),
    reached: new Path2D(),
  };
  return {
    nodes: () => nodes,
    revision: () => revision,
    dispose() {
      revision++;
      nodes = [];
      lastNodes = undefined;
      lastEdges = undefined;
      lastVaults = [];
      nodeBins.clear();
      pathBins.clear();
      selection = {
        scene: { key: '', revision, nodes: [], paths: [] },
        nodes: [],
        vaults: [],
        routes: new Path2D(),
        reached: new Path2D(),
      };
      selectionKey = '';
    },
    update(inputNodes, edges, vaults) {
      if (inputNodes === lastNodes && edges === lastEdges && vaults === lastVaults) return false;
      const unchanged =
        lastNodes &&
        lastEdges &&
        mineNodesEqual(lastNodes, inputNodes) &&
        mineEdgesEqual(lastEdges, edges) &&
        mineVaultsEqual(lastVaults, vaults);
      lastNodes = inputNodes;
      lastEdges = edges;
      lastVaults = vaults;
      if (unchanged) return false;
      revision++;
      selectionKey = '';
      nodeBins.clear();
      pathBins.clear();
      nodes = inputNodes.map((node) => ({
        ...node,
        key: node.id,
        x: node.position.x + node.size / 2,
        y: node.position.y + node.size / 2,
      }));
      const byId = new Map(nodes.map((node) => [node.id, node]));
      for (const node of nodes) {
        const bin = key(Math.floor(node.x / binSize), Math.floor(node.y / binSize));
        const existing = nodeBins.get(bin);
        if (existing) existing.push(node);
        else nodeBins.set(bin, [node]);
      }
      for (const edge of edges) {
        const a = byId.get(edge.source),
          b = byId.get(edge.target);
        if (!a || !b || a.signal || b.signal) continue;
        const cx = (a.x + b.x) / 2,
          cy = (a.y + b.y) / 2;
        const points: Pair[] = edge.waypoints
          ? [[a.x, a.y], ...edge.waypoints.map((point): Pair => [point.x, point.y]), [b.x, b.y]]
          : Math.abs(b.x - a.x) > Math.abs(b.y - a.y)
            ? [
                [a.x, a.y],
                [cx, a.y],
                [cx, b.y],
                [b.x, b.y],
              ]
            : [
                [a.x, a.y],
                [a.x, cy],
                [b.x, cy],
                [b.x, b.y],
              ];
        const bounds = {
          left: Math.min(...points.map(([x]) => x)),
          right: Math.max(...points.map(([x]) => x)),
          top: Math.min(...points.map(([, y]) => y)),
          bottom: Math.max(...points.map(([, y]) => y)),
        };
        const entry: PathEntry = {
          path: {
            key: edge.id,
            source: a.id,
            target: b.id,
            reached: edge.reached,
            points,
            smooth: Boolean(edge.waypoints),
          },
          bounds,
        };
        for (
          let y = Math.floor(bounds.top / binSize);
          y <= Math.floor(bounds.bottom / binSize);
          y++
        ) {
          for (
            let x = Math.floor(bounds.left / binSize);
            x <= Math.floor(bounds.right / binSize);
            x++
          ) {
            const bin = key(x, y),
              existing = pathBins.get(bin);
            if (existing) existing.push(entry);
            else pathBins.set(bin, [entry]);
          }
        }
      }
      return true;
    },
    select(bounds) {
      // The 600-world buffer includes every node/route feather and source affecting the viewport.
      const left = Math.floor((bounds.left - 600) / binSize),
        top = Math.floor((bounds.top - 600) / binSize);
      const right = Math.floor((bounds.right + 600) / binSize),
        bottom = Math.floor((bounds.bottom + 600) / binSize);
      const next = `${left},${top},${right},${bottom},${revision}`;
      if (selectionKey === next) return selection;
      selectionKey = next;
      const selected: SceneNode[] = [],
        paths = new Map<string, ScenePath>();
      for (let y = top; y <= bottom; y++)
        for (let x = left; x <= right; x++) {
          const bin = key(x, y);
          selected.push(...(nodeBins.get(bin) ?? []));
          for (const entry of pathBins.get(bin) ?? []) paths.set(entry.path.key, entry.path);
        }
      const routes = new Path2D(),
        reached = new Path2D();
      for (const path of paths.values()) {
        for (const target of path.reached ? [routes, reached] : [routes]) {
          path.points.forEach(([x, y], index) => {
            if (!index) {
              target.moveTo(x, y);
              return;
            }
            const previous = path.points[index - 1],
              next = path.points[index + 1];
            if (!path.smooth || !next) {
              target.lineTo(x, y);
              return;
            }
            const incoming = Math.hypot(x - previous[0], y - previous[1]);
            const outgoing = Math.hypot(next[0] - x, next[1] - y);
            // Keep bends inside the authored route and avoid overlapping short segments.
            const radius = Math.min(30, incoming / 2, outgoing / 2);
            if (!radius) {
              target.lineTo(x, y);
              return;
            }
            target.lineTo(
              x + ((previous[0] - x) * radius) / incoming,
              y + ((previous[1] - y) * radius) / incoming,
            );
            target.quadraticCurveTo(
              x,
              y,
              x + ((next[0] - x) * radius) / outgoing,
              y + ((next[1] - y) * radius) / outgoing,
            );
          });
        }
      }
      const vaults = lastVaults.filter(
        (vault) =>
          vault.x * 675 < (right + 1) * 675 &&
          (vault.x + 1) * 675 > left * 675 &&
          vault.y * 675 < (bottom + 1) * 675 &&
          (vault.y + 1) * 675 > top * 675,
      );
      selection = {
        nodes: selected,
        scene: {
          key: next,
          revision,
          nodes: selected.filter((node) => !node.signal),
          paths: Array.from(paths.values()),
        },
        routes,
        reached,
        vaults,
      };
      return selection;
    },
  };
}
