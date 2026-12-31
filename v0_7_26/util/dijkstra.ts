import FastPriorityQueue from 'fastpriorityqueue';

interface InternalNode<DijkstraNode> {
  data: DijkstraNode;
  distance: number;
  parent?: InternalNode<DijkstraNode>;
}

/**
 * Dijkstra's algorithm for finding the shortest path between two nodes.
 * Unlike A*, this performs a full traversal without heuristics to guarantee the optimal path.
 */
export const dijkstra = <DijkstraNode>(
  start: DijkstraNode,
  end: DijkstraNode,
  hash: (node: DijkstraNode) => string,
  neighbours: (node: DijkstraNode) => { node: DijkstraNode; distance: number }[],
): { success: boolean; cost: number; path: DijkstraNode[] } => {
  const startNode: InternalNode<DijkstraNode> = {
    data: start,
    distance: 0,
  };

  const endHash = hash(end);
  const visited = new Set<string>();
  const distances = new Map<string, number>();
  const nodeMap = new Map<string, InternalNode<DijkstraNode>>();

  // Priority queue ordered by distance (smallest first)
  const queue = new FastPriorityQueue<InternalNode<DijkstraNode>>(
    (a, b) => a.distance < b.distance,
  );

  queue.add(startNode);
  distances.set(hash(start), 0);
  nodeMap.set(hash(start), startNode);

  while (!queue.isEmpty()) {
    const currentNode = queue.poll()!;
    const currentHash = hash(currentNode.data);

    // If we've already visited this node, skip it
    if (visited.has(currentHash)) {
      continue;
    }

    visited.add(currentHash);

    // Check if we've reached the destination
    if (currentHash === endHash) {
      return {
        success: true,
        cost: currentNode.distance,
        path: reconstructPath(currentNode),
      };
    }

    // Explore neighbors
    const neighborsList = neighbours(currentNode.data);
    for (const neighbor of neighborsList) {
      const neighborHash = hash(neighbor.node);

      // Skip already visited nodes
      if (visited.has(neighborHash)) {
        continue;
      }

      const newDistance = currentNode.distance + neighbor.distance;
      const currentDistance = distances.get(neighborHash) ?? Infinity;

      // If we found a shorter path to this neighbor
      if (newDistance < currentDistance) {
        distances.set(neighborHash, newDistance);

        const neighborNode: InternalNode<DijkstraNode> = {
          data: neighbor.node,
          distance: newDistance,
          parent: currentNode,
        };

        nodeMap.set(neighborHash, neighborNode);
        queue.add(neighborNode);
      }
    }
  }

  // No path found
  return {
    success: false,
    cost: Infinity,
    path: [],
  };
};

function reconstructPath<DijkstraNode>(node: InternalNode<DijkstraNode>): DijkstraNode[] {
  const path: DijkstraNode[] = [];
  let current: InternalNode<DijkstraNode> | undefined = node;

  while (current !== undefined) {
    path.unshift(current.data);
    current = current.parent;
  }

  return path;
}
