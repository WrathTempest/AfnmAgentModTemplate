import { Connection, Node } from './generateDungeon';

export function getAllNeighbours(
  reachedConnections: Connection[],
  node: Node,
  allNodes: Node[],
): Node[] {
  const neighborNodes: Node[] = [];
  const nodeCoord = node.coordAsKey;
  for (const connection of reachedConnections) {
    const dstCoord = connection.dstKey;
    const srcCoord = connection.srcKey;
    for (const neighborNode of allNodes) {
      if (
        (nodeCoord == dstCoord && neighborNode.coordAsKey == srcCoord) ||
        (nodeCoord == srcCoord && neighborNode.coordAsKey == dstCoord)
      ) {
        neighborNodes.push(neighborNode);
      }
    }
  }
  return neighborNodes;
}

export function getBypassableNeighbors(nodes: Node[], connections: Connection[], allNodes: Node[]) {
  nodes.forEach((c) => {
    if (c.actualTile.kind === 'rest') {
      nodes.push(...getAllNeighbours(connections, c, allNodes));
    }
  }); // for each node, check if its a rest, then push its neighbors to the array

  nodes = [...new Set(nodes.map((coord) => coord))]; //distinct it again to remove dupes
  return nodes;
}
