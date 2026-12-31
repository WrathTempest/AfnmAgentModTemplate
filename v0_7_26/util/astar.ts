import FastPriorityQueue from 'fastpriorityqueue';

interface InternalNode<AStarNode> {
  data: AStarNode;
  g: number;
  h: number;
  f: number;
  parent?: InternalNode<AStarNode>;
}

export const aStar = <AStarNode>(
  start: AStarNode,
  end: AStarNode,
  hash: (node: AStarNode) => string,
  heuristic: (node: AStarNode) => number,
  neighbours: (node: AStarNode) => { node: AStarNode; distance: number }[],
): { success: boolean; cost: number; path: AStarNode[] } => {
  const startNode: InternalNode<AStarNode> = {
    data: start,
    g: 0,
    h: heuristic(start),
    f: 0,
  };
  startNode.f = startNode.h;

  const endHash = hash(end);

  let bestNode = startNode;

  const closedDataSet = new Set<string>();

  const openHeap = new FastPriorityQueue<InternalNode<AStarNode>>((a, b) => a.f < b.f);
  openHeap.add(startNode);

  const openDataMap = new Map<string, InternalNode<AStarNode>>();
  openDataMap.set(hash(startNode.data), startNode);

  while (!openHeap.isEmpty()) {
    const node = openHeap.poll()!;
    openDataMap.delete(hash(node.data));

    const nodeHash = hash(node.data);
    if (nodeHash === endHash) {
      // done
      return {
        success: true,
        cost: node.g,
        path: reconstructPath(node),
      };
    }

    // not done yet
    closedDataSet.add(nodeHash);

    const neighbors = neighbours(node.data);
    for (let i = 0; i < neighbors.length; i++) {
      let neighborData = neighbors[i];
      const neighbourHash = hash(neighborData.node);
      if (closedDataSet.has(neighbourHash)) {
        // skip closed neighbors
        continue;
      }

      const gFromThisNode = node.g + neighborData.distance;
      let neighborNode = openDataMap.get(neighbourHash);

      let update = false;
      if (neighborNode === undefined) {
        neighborNode = {
          data: neighborData.node,
          g: 0,
          h: heuristic(neighborData.node),
          f: 0,
        };
        openDataMap.set(neighbourHash, neighborNode);
      } else {
        if (neighborNode.g < gFromThisNode) {
          // skip this one because another route is faster
          continue;
        }
        update = true;
      }

      // found a new or better route.
      // update this neighbor with this node as its new parent
      neighborNode.parent = node;
      neighborNode.g = gFromThisNode;
      neighborNode.f = gFromThisNode + neighborNode.h;

      if (neighborNode.h < bestNode.h) {
        bestNode = neighborNode;
      }

      if (update) {
        openHeap.removeOne((node) => node.data === neighborNode!.data);
      }

      openHeap.add(neighborNode);
    }
  }

  // all the neighbors of every accessible node have been exhausted
  return {
    success: false,
    cost: bestNode.g,
    path: reconstructPath(bestNode),
  };
};

function reconstructPath<AStarNode>(node: InternalNode<AStarNode>): AStarNode[] {
  if (node.parent !== undefined) {
    const pathSoFar = reconstructPath(node.parent);
    pathSoFar.push(node.data);
    return pathSoFar;
  } else {
    // this is the starting node
    return [node.data];
  }
}
