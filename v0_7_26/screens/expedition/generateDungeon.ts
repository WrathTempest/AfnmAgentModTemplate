import {
  EntranceTile,
  ExitTile,
  ExpeditionPoint,
  ExpeditionTilePoint,
  ExpeditionTiles,
} from '../../types/expedition';
import { Rarity } from '../../types';
import Prando from 'prando';
import { tilesByExpeditionMap } from '../../data/locations/expeditions/tilesByExpedition';
import { getAllNeighbours, getBypassableNeighbors } from './getNeighbors';
import { randomWalk } from './getRandomWalk';
import { getDistance, naiveNearestNeighbour } from './getNearestNeighbor';

export interface Node {
  tilePoint: ExpeditionTilePoint;
  actualTile: ExpeditionTiles;
  exactCoord: ExpeditionPoint;
  coordAsKey: string;
}

export interface Connection {
  src: ExpeditionPoint;
  srcKey: string;
  dst: ExpeditionPoint;
  dstKey: string;
}

//function to decide which tile to place
function chooseTile(
  tiles: Exclude<Exclude<ExpeditionTiles, ExitTile>, EntranceTile>[],
  rng: Prando,
): ExpeditionTiles {
  const rarityToWeight: Record<Rarity, number> = {
    mundane: 0,
    qitouched: 0.5,
    empowered: 0.3,
    resplendent: 0.1,
    incandescent: 0.08,
    transcendent: 0.02,
  };
  let chance = rng.next(0, 1);
  let chosenTiles: ExpeditionTiles[] = [];
  for (let tile of tiles) {
    if (chance < rarityToWeight[tile.rarity]) chosenTiles.push(tile);
  }

  let chosenTile = chosenTiles[rng.nextInt(0, chosenTiles.length - 1)];
  if (!chosenTile) {
    chosenTile = tiles[rng.nextInt(0, tiles.length - 1)];
  }
  return chosenTile;
}

export function generateDungeon(
  name: string,
  rng: Prando,
  explored: string[],
): {
  nodes: Node[];
  connections: Connection[];
  exitConnectedToExplored: boolean;
} {
  //assign the tiles by name
  const expeditionTiles = tilesByExpeditionMap[name];
  //make sure they exist
  if (!expeditionTiles) {
    return { nodes: [], connections: [], exitConnectedToExplored: false };
  }

  //nodes to be returned
  const nodes: Node[] = [];
  //connections to be returned
  const connections: Connection[] = [];

  function connectPoints(point: ExpeditionPoint, neighbourPoint: ExpeditionPoint) {
    //scooped from wasteland
    connections.push({
      src: point,
      srcKey: point.x + ',' + point.y,
      dst: neighbourPoint,
      dstKey: neighbourPoint.x + ',' + neighbourPoint.y,
    });
  }

  // Walk distance is wide enough that the per-tile scatter is not a tight
  // cluster: with 1-5 steps the reachable region from any existing point is
  // only 2-12 units, so 29-38 tiles end up packed in a small area and the
  // nearest-neighbour graph collapses to a line of courtyards regardless of
  // seed. 4-8 steps gives a 4-16 unit reach, so the cloud spreads out and
  // the layout varies between runs.
  let numTiles = rng.nextInt(29, 38);
  let steps = rng.nextInt(3, 7);

  let usableTiles = expeditionTiles.filter(
    (e) =>
      e.kind !== 'entrance' &&
      e.kind !== 'exit' &&
      e.kind !== 'extract' &&
      e.kind !== 'rest' &&
      e.kind !== 'challenge',
  );
  const entrance = expeditionTiles.find((e) => e.kind === 'entrance');
  const exit = expeditionTiles.find((e) => e.kind === 'exit');
  const extract = expeditionTiles.find((e) => e.kind === 'extract');
  const rest = expeditionTiles.find((e) => e.kind === 'rest');
  const challenge = expeditionTiles.filter((e) => e.kind === 'challenge');

  const placed: Record<string, ExpeditionPoint> = {};
  const placedCount: Record<string, number> = {};
  const tilePoints: ExpeditionPoint[] = [];

  let refPoint: ExpeditionPoint = { x: 0, y: 0 };

  //this for loop handles generating the random points and populating the placed record
  for (let i = 0; i < numTiles; i++) {
    //check first point -- assign entrance
    if (!placed['0,0']) {
      placed['0,0'] = refPoint;
      tilePoints.push({ x: 0, y: 0 });
    }

    //randomly choose a point from list
    refPoint = tilePoints[rng.nextInt(0, tilePoints.length - 1)];

    //use randomly choosen refPoint to run walk and reassign refPoint
    refPoint = [...randomWalk(refPoint, steps, rng)][0];

    //assemble resulting position key
    let newKey = refPoint.x + ',' + refPoint.y;

    //check its not already placed
    if (placed[newKey]) {
      numTiles += 1;
      continue;
    }

    //add it to placed list
    placed[newKey] = refPoint;
    tilePoints.push(refPoint);
  }

  //create array of all points generated
  const allPoints = Object.values(placed);
  //for each point, connect to n closest neighbours
  for (const point of allPoints) {
    const neighbours = naiveNearestNeighbour(point, allPoints, rng.nextInt(1, 2));
    if (point.x === 0 && point.y === 0) {
      continue;
    }
    for (const neighbour of neighbours) {
      connectPoints(point, neighbour);
    }
  }

  // strip out longest connections with small angles
  for (const point of allPoints) {
    for (let i = 0; i < connections.length; i++) {
      const desti = connections[i].dst;
      const v1 = [point.x - desti.x, point.y - desti.y];

      for (let j = i + 1; j < connections.length; j++) {
        const destj = connections[j].dst;
        const v2 = [point.x - destj.x, point.y - destj.y];

        const angle = Math.acos(
          (v1[0] * v2[0] + v1[1] * v2[1]) /
            (Math.sqrt(v1[0] * v1[0] + v1[1] * v1[1]) * Math.sqrt(v2[0] * v2[0] + v2[1] * v2[1])),
        );

        if (angle < Math.PI / 6) {
          connections.splice(j, 1);
          j--;
        }
      }
    }
  }

  function discoverConnectedNodes(index: number, connected: boolean[]) {
    if (connected[index]) {
      return;
    }
    connected[index] = true;

    const point = allPoints[index];
    const pointKey = point.x + ',' + point.y;

    for (const connection of connections) {
      if (connection.srcKey === pointKey) {
        const dstIndex = allPoints.findIndex((p) => p.x + ',' + p.y === connection.dstKey);
        if (dstIndex !== -1) {
          discoverConnectedNodes(dstIndex, connected);
        }
      }
      if (connection.dstKey === pointKey) {
        const srcIndex = allPoints.findIndex((p) => p.x + ',' + p.y === connection.srcKey);
        if (srcIndex !== -1) {
          discoverConnectedNodes(srcIndex, connected);
        }
      }
    }
  }

  while (true) {
    const connected = allPoints.map(() => false);
    discoverConnectedNodes(allPoints.length - 1, connected);

    if (connected.every((e) => e)) {
      break;
    }

    const connectedPoints = allPoints.filter((_, i) => connected[i]);
    const disconnectedPoints = allPoints.filter((_, i) => !connected[i]);

    // connect the closest point of the disconnected to the closest point of the connected
    let shortestDistance = Infinity;
    let connectedPoint: ExpeditionPoint | undefined = undefined;
    let disconnectedPoint: ExpeditionPoint | undefined = undefined;

    for (let i = 0; i < disconnectedPoints.length; i++) {
      const point = disconnectedPoints[i];
      const neighbour = naiveNearestNeighbour(point, connectedPoints, 1)[0];

      const distance = getDistance(neighbour, point);

      if (distance < shortestDistance) {
        shortestDistance = distance;
        connectedPoint = neighbour;
        disconnectedPoint = point;
      }
    }

    connectPoints(disconnectedPoint!, connectedPoint!);
  }

  const destinations = connections
    .map((e) => e.dst)
    .sort((a, b) => getDistance({ x: 0, y: 0 }, a) - getDistance({ x: 0, y: 0 }, b));

  const sources = connections
    .map((e) => e.src)
    .sort((a, b) => getDistance({ x: 0, y: 0 }, a) - getDistance({ x: 0, y: 0 }, b));

  for (const point of allPoints) {
    let retry = true;
    let chosenTile = chooseTile(usableTiles, rng);

    if (chosenTile.kind === 'puzzle' && nodes.find((e) => e.actualTile === chosenTile)) {
      while (retry) {
        chosenTile = chooseTile(usableTiles, rng);
        if (nodes.find((e) => e.actualTile !== chosenTile)) {
          retry = false;
        }
      }
    } //check to make sure any defined puzzle tile only appears in the dungeon once

    nodes.push({
      tilePoint: { ...point, name: chosenTile.name },
      actualTile: chosenTile,
      exactCoord: point,
      coordAsKey: point.x + ',' + point.y,
    });
  }

  if (extract) {
    for (const point of allPoints) {
      const matchingDest = destinations.filter((e) => e.x === point.x && e.y === point.y);
      const matchingSrc = sources.filter((e) => e.x === point.x && e.y === point.y);
      if (
        !matchingDest.length &&
        matchingSrc.length <= 1 &&
        (placedCount['extract'] ? placedCount['extract'] < 2 : true) &&
        point.x !== 0 &&
        point.y !== 0
      ) {
        //increase the extract tile count
        placedCount['extract'] ? (placedCount['extract'] += 1) : (placedCount['extract'] = 1);
        //replace the current point node with extract node
        const replaceIndex = nodes.findIndex((e) => e.exactCoord == point);
        nodes.splice(replaceIndex, 1, {
          tilePoint: { ...point, name: extract.name },
          actualTile: extract,
          exactCoord: point,
          coordAsKey: point.x + ',' + point.y,
        });
      }
    }
  }

  if (rest) {
    // Collect every point that has multiple connections, then randomly pick
    // up to 3 of them to become rest tiles. The original loop converted the
    // first 3 candidates it found in iteration order, so the rest layout was
    // determined by allPoints order rather than by the map structure.
    const restCandidates: ExpeditionPoint[] = [];
    for (const point of allPoints) {
      const matchingDest = destinations.filter((e) => e.x === point.x && e.y === point.y);
      if (matchingDest.length >= 2 && point.x !== 0 && point.y !== 0) {
        restCandidates.push(point);
      }
    }

    // Partial Fisher-Yates: shuffle the first 3 positions so we randomly
    // select up to 3 rest placements.
    const maxRests = Math.min(3, restCandidates.length);
    for (let i = 0; i < maxRests; i++) {
      const j = rng.nextInt(i, restCandidates.length - 1);
      [restCandidates[i], restCandidates[j]] = [restCandidates[j], restCandidates[i]];
    }

    for (let i = 0; i < maxRests; i++) {
      const point = restCandidates[i];
      //replace the current point node with rest node
      const replaceIndex = nodes.findIndex((e) => e.exactCoord == point);
      nodes.splice(replaceIndex, 1, {
        tilePoint: { ...point, name: rest.name },
        actualTile: rest,
        exactCoord: point,
        coordAsKey: point.x + ',' + point.y,
      });
    }
  }

  if (entrance) {
    nodes.sort(
      (a, b) =>
        getDistance({ x: 0, y: 0 }, a.exactCoord) - getDistance({ x: 0, y: 0 }, b.exactCoord),
    );
    nodes.splice(0, 1, {
      tilePoint: { x: 0, y: 0, name: entrance.name },
      actualTile: entrance,
      exactCoord: { x: 0, y: 0 },
      coordAsKey: '0,0',
    });
  }

  if (exit) {
    nodes.sort(
      (a, b) =>
        getDistance({ x: 0, y: 0 }, a.exactCoord) - getDistance({ x: 0, y: 0 }, b.exactCoord),
    );

    nodes.splice(nodes.length - 1, 1, {
      tilePoint: { ...nodes[nodes.length - 1].tilePoint, name: exit.name },
      actualTile: exit,
      exactCoord: nodes[nodes.length - 1].tilePoint,
      coordAsKey: nodes[nodes.length - 1].tilePoint.x + ',' + nodes[nodes.length - 1].tilePoint.y,
    });
  }

  // Attempt to place a challenge tile (65% chance, max 1)
  if (challenge && rng.next(0, 1) < 0.65) {
    let newY = nodes[nodes.length - 1].tilePoint.x;
    let newX = nodes[nodes.length - 1].tilePoint.y;
    let newTilePoint: ExpeditionPoint = { x: newX, y: newY };
    if (!nodes.find((e) => e.exactCoord === newTilePoint)) {
      let chosenTile = chooseTile(challenge, rng);
      nodes.push({
        tilePoint: { ...newTilePoint, name: chosenTile.name },
        actualTile: chosenTile,
        exactCoord: newTilePoint,
        coordAsKey: newTilePoint.x + ',' + newTilePoint.y,
      });

      nodes.sort(
        (a, b) =>
          getDistance({ x: 0, y: 0 }, a.exactCoord) - getDistance({ x: 0, y: 0 }, b.exactCoord),
      );

      let neighbour = naiveNearestNeighbour(newTilePoint, allPoints, 1);
      connectPoints(newTilePoint, neighbour[0]);
    }
  }

  const neighborNodes = explored.flatMap((e) => {
    const foundNode = nodes.find((w) => w.coordAsKey === e);

    if (!foundNode) {
      console.error('Missing node for coord:', e);
      return [];
    }

    return getAllNeighbours(connections, foundNode, nodes);
  }); // this is an array of all explored nodes, and their neighbors

  const neighborsCopy = [...neighborNodes];
  let neighborsDistinct = [...new Set(neighborsCopy.map((coord) => coord))]; // distinct it, to make sure duplicates aren't included

  let originalCount = neighborsDistinct.length; //get original length
  neighborsDistinct = getBypassableNeighbors(neighborsDistinct, connections, nodes); //get neighbors for bypassable nodes -- currently just 'rest'
  let postCount = neighborsDistinct.length; //get post length

  //if lengths differ enter loop
  while (originalCount < postCount) {
    originalCount = postCount; //reassign original
    neighborsDistinct = getBypassableNeighbors(neighborsDistinct, connections, nodes); //run it again for potential chaining bypassable nodes
    postCount = neighborsDistinct.length; //reassign post
  }

  const visibleNodes = ['0,0'];
  visibleNodes.push(...neighborsDistinct.map((e) => e.coordAsKey));

  // Check if exit is connected to explored before forcing it to be visible
  const exitNode = nodes.find((n) => n.actualTile.kind === 'exit');
  const exitConnectedToExplored = exitNode
    ? neighborsDistinct.some((n) => n.coordAsKey === exitNode.coordAsKey)
    : false;

  // Always include the exit tile in visible nodes so players can see its location
  if (exitNode && !visibleNodes.includes(exitNode.coordAsKey)) {
    visibleNodes.push(exitNode.coordAsKey);
  }

  return {
    nodes: visibleNodes.map((e) => nodes.find((w) => w.coordAsKey === e)!),
    connections: connections,
    exitConnectedToExplored,
  };
}
