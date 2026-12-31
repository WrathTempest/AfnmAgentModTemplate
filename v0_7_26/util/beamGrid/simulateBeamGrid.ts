import type { Position } from '../../types/breakthrough';
import type { Beam } from '../../types/pillarGrid';

// Generic node shape used by the beam-grid simulator. Any concrete node type
// (pillar shards, formation glyphs, etc.) that wants to participate in beam
// routing must conform to this structural interface.
export interface BeamGridNode {
  id: string;
  inputs?: {
    left?: number;
    right?: number;
    bottom?: number;
    top?: number;
  };
  /** When true the node activates as soon as any single input is satisfied. */
  anyInputSuffices?: boolean;
  output?: {
    mode: 'flat' | 'multiply' | 'add';
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
  /** Optional portal mechanic (entrance accumulates power, exit re-emits). */
  portal?: {
    type: 'entrance' | 'exit';
    /** Optional fixed channel, otherwise the placement's item variant determines pairing. */
    channel?: number;
  };
}

export interface BeamGridPosition {
  x: number;
  y: number;
  rotation: number;
}

export interface BeamGridPlacement<TNode extends BeamGridNode = BeamGridNode> {
  node: TNode;
  pos: BeamGridPosition;
  variantIndex?: number;
}

export interface BeamGridActivation {
  nodeName: string;
  variantIndex?: number;
  position: string;
  power?: number;
}

export interface BeamGridResult {
  beams: Beam[];
  activatedNodes: BeamGridActivation[];
  /**
   * Total qi that has reached each input node, keyed by "x-y" position. Present
   * for nodes that received any incoming beam, whether or not they activated, so
   * placed-but-unlit nodes can still display their accumulated power.
   */
  receivedPower: Record<string, number>;
}

const calculateNewBeamPower = (
  mode: 'flat' | 'multiply' | 'add',
  inputPower: number,
  outputPower: number,
): number => {
  if (mode === 'multiply') {
    return Math.ceil(inputPower * outputPower);
  } else if (mode === 'add') {
    return inputPower + outputPower;
  }
  return outputPower;
};

const rotateVector = (vector: Position, rotation: number): Position => {
  vector = { ...vector };
  for (let i = 0; i < rotation; i++) {
    const temp = vector.x;
    vector.x = -vector.y;
    vector.y = temp;
  }
  return vector;
};

const traceBeam = (
  start: Position,
  vector: Position,
  grid: Set<string>,
  occupied: Set<string>,
): { end: Position; hit: 'wall' | 'node' } => {
  const currentPos = { x: start.x, y: start.y };
  let hitWall = false;
  let hitNode = false;
  while (!hitWall && !hitNode) {
    currentPos.x += vector.x;
    currentPos.y += vector.y;
    if (!grid.has(`${currentPos.x}-${currentPos.y}`)) {
      hitWall = true;
    } else if (occupied.has(`${currentPos.x}-${currentPos.y}`)) {
      hitNode = true;
    }
  }
  // When the beam runs off the edge of the placed grid, extend it one further
  // tile past the wall so the rendered beam is always at least two cells long.
  // The strength label is only drawn on beams longer than one cell, and without
  // this extension a shard on the grid edge has no neighbouring tile, so its
  // outgoing beam is only one cell and the strength disappears. Shards can
  // only be placed on grid cells, so the tile immediately past the wall is
  // always empty. No shard is possible there.
  if (hitWall) {
    currentPos.x += vector.x;
    currentPos.y += vector.y;
  }
  return { end: currentPos, hit: hitNode ? 'node' : 'wall' };
};

type InputFace = 'left' | 'right' | 'bottom' | 'top';

// Given a node, its rotation, and the direction a beam is travelling, return
// which of the node's input faces that beam lands on (or null if it lands on a
// face the node does not accept as an input). A beam moving in a direction hits
// the face whose outward normal points back along that direction.
const matchedInputDirection = (
  node: BeamGridNode,
  rotation: number,
  moveVector: Position,
): InputFace | null => {
  const inputs = node.inputs;
  if (!inputs) return null;
  const faces: { base: Position; dir: InputFace }[] = [
    { base: { x: 1, y: 0 }, dir: 'left' },
    { base: { x: -1, y: 0 }, dir: 'right' },
    { base: { x: 0, y: -1 }, dir: 'bottom' },
    { base: { x: 0, y: 1 }, dir: 'top' },
  ];
  for (const { base, dir } of faces) {
    const v = rotateVector(base, rotation);
    if (v.x === moveVector.x && v.y === moveVector.y && inputs[dir]) {
      return dir;
    }
  }
  return null;
};

export const simulateBeamGrid = <TNode extends BeamGridNode>(
  grid: string[],
  placements: BeamGridPlacement<TNode>[],
): BeamGridResult => {
  const beams: Beam[] = [];
  const activatedNodes: BeamGridActivation[] = [];

  const gridSet = new Set(grid);
  const nodePositionSet = new Set<string>(placements.map((e) => `${e.pos.x}-${e.pos.y}`));

  const portalEntrancePower: Record<number, number> = {};

  const incomingBeams: Record<
    string,
    { direction: 'left' | 'right' | 'bottom' | 'top'; power: number; beam: Beam }[]
  > = {};

  const unprocessed: {
    node: TNode;
    pos: BeamGridPosition;
    variantIndex?: number;
    beam?: Beam;
  }[] = placements
    .filter((e) => !e.node.inputs && e.node.portal?.type !== 'exit')
    .map((e) => ({ ...e }));

  const processOutputBeams = (
    start: BeamGridPosition,
    outputMode: 'flat' | 'multiply' | 'add',
    inputPower: number,
    outputPower: number,
    baseVector: Position,
  ) => {
    const moveVector = rotateVector(baseVector, start.rotation);
    const power = Math.min(calculateNewBeamPower(outputMode, inputPower, outputPower), 9);
    const { end, hit } = traceBeam(start, moveVector, gridSet, nodePositionSet);

    if (hit === 'node') {
      const hitNode = placements.find((e) => e.pos.x === end.x && e.pos.y === end.y);

      if (hitNode && hitNode.node.inputs) {
        const nodeId = `${hitNode.pos.x}-${hitNode.pos.y}`;
        const inputDirection = matchedInputDirection(
          hitNode.node,
          hitNode.pos.rotation,
          moveVector,
        );

        if (inputDirection) {
          // Beams always reach the node and stack; the per-direction value is
          // the node's overall cost shown on each face, not a per-beam gate.
          // Activation compares SUM of incoming qi against the max per-side cost.
          const newBeam: Beam = { start, end, power, isConnected: true };
          beams.push(newBeam);
          if (!incomingBeams[nodeId]) incomingBeams[nodeId] = [];
          incomingBeams[nodeId].push({ direction: inputDirection, power, beam: newBeam });

          const requiredInputs: ('left' | 'right' | 'bottom' | 'top')[] = [];
          if (hitNode.node.inputs.left) requiredInputs.push('left');
          if (hitNode.node.inputs.right) requiredInputs.push('right');
          if (hitNode.node.inputs.bottom) requiredInputs.push('bottom');
          if (hitNode.node.inputs.top) requiredInputs.push('top');

          const receivedInputs = incomingBeams[nodeId].map((b) => b.direction);
          const totalIncoming = incomingBeams[nodeId].reduce((sum, b) => sum + b.power, 0);

          if (!hitNode.node.anyInputSuffices) {
            const allReceived = requiredInputs.every((input) => receivedInputs.includes(input));
            // Activation rule: when fewer than all 4 sides are inputs, the
            // incoming qi on each required side must individually meet that
            // side's threshold. (When all 4 sides are inputs, activation is
            // handled in the deferred pass via anyInputSuffices and uses the
            // total-exceeds-any rule.)
            const eachSideMet = requiredInputs.every((dir) => {
              const sumForDir = incomingBeams[nodeId]
                .filter((b) => b.direction === dir)
                .reduce((s, b) => s + b.power, 0);
              return sumForDir >= (hitNode.node.inputs?.[dir] ?? 0);
            });
            if (allReceived && eachSideMet) {
              unprocessed.push({
                node: hitNode.node,
                pos: hitNode.pos,
                variantIndex: hitNode.variantIndex,
                beam: {
                  ...newBeam,
                  power: totalIncoming,
                },
              });
            }
          } else if (hitNode.node.portal?.type === 'entrance') {
            // Portal entrances with anyInputSuffices absorb each incoming beam
            // independently. Activating once per beam (with that beam's power)
            // lets the entrance accumulate power from multiple sides without
            // double-counting the running total.
            const thresholdValue = Math.max(
              hitNode.node.inputs?.left ?? 0,
              hitNode.node.inputs?.right ?? 0,
              hitNode.node.inputs?.bottom ?? 0,
              hitNode.node.inputs?.top ?? 0,
            );
            if (power >= thresholdValue) {
              unprocessed.push({
                node: hitNode.node,
                pos: hitNode.pos,
                variantIndex: hitNode.variantIndex,
                beam: { ...newBeam, power },
              });
            }
          }
        } else {
          beams.push({ start, end, power, isConnected: false });
        }
      } else {
        beams.push({ start, end, power, isConnected: false });
      }
    } else {
      beams.push({ start, end, power, isConnected: false });
    }
  };

  const processActivatedNode = (entry: {
    node: TNode;
    pos: BeamGridPosition;
    variantIndex?: number;
    beam?: Beam;
  }) => {
    const nodeId = `${entry.pos.x}-${entry.pos.y}`;
    const node = entry.node;

    activatedNodes.push({
      nodeName: node.id,
      variantIndex: entry.variantIndex,
      position: nodeId,
      power: entry.beam?.power ?? 0,
    });

    if (node.portal?.type === 'entrance') {
      const channel = node.portal.channel ?? entry.variantIndex ?? 0;
      const beamPower = entry.beam?.power ?? 0;
      let storedPower = beamPower;
      if (node.output) {
        const outputValue =
          node.output.top || node.output.left || node.output.right || node.output.bottom || 1;
        storedPower = calculateNewBeamPower(node.output.mode, beamPower, outputValue);
      }
      // Sum every absorbed beam into the channel's running total. The cap of
      // 9 applies per emitted beam (see processOutputBeams), not to the sum
      // of all inputs; multiple entrances or multiple input faces on one
      // entrance must combine freely so the exits can divide the full value.
      portalEntrancePower[channel] = (portalEntrancePower[channel] ?? 0) + storedPower;
      return;
    }

    if (node.output) {
      if (node.output.left) {
        processOutputBeams(entry.pos, node.output.mode, entry.beam?.power ?? 0, node.output.left, {
          x: -1,
          y: 0,
        });
      }
      if (node.output.top) {
        processOutputBeams(entry.pos, node.output.mode, entry.beam?.power ?? 0, node.output.top, {
          x: 0,
          y: -1,
        });
      }
      if (node.output.right) {
        processOutputBeams(entry.pos, node.output.mode, entry.beam?.power ?? 0, node.output.right, {
          x: 1,
          y: 0,
        });
      }
      if (node.output.bottom) {
        processOutputBeams(
          entry.pos,
          node.output.mode,
          entry.beam?.power ?? 0,
          node.output.bottom,
          { x: 0, y: 1 },
        );
      }
    }
  };

  const drainQueue = () => {
    while (unprocessed.length > 0) {
      processActivatedNode(unprocessed.pop()!);
    }
  };

  drainQueue();

  // Portal pass.
  //
  // Portals form channels (one per colour/variant): every entrance of a colour
  // pools its absorbed power, and every exit of that colour shares the pool
  // equally. Because an exit beam can land on another colour's entrance, the
  // channels cannot all be emitted in one go. A downstream entrance only knows
  // its full power once the upstream channel has fired and the grid re-simmed.
  //
  // We resolve one channel per phase, and the order matters: a channel must fire
  // only after every other channel that feeds it has already fired, otherwise
  // the feeder's power lands on an entrance whose channel is already resolved
  // and is lost. So we sort first on dependency (a channel fed by another
  // unresolved channel waits), then on accumulated power within that (the
  // strongest ready channel fires next). Channels caught in a feed cycle have no
  // dependency-free option, so the cycle is broken on power alone. After firing
  // a channel we drain the queue, letting its beams accumulate into downstream
  // entrances before the next pick. Each channel is emitted EXACTLY once.
  const exitsByChannel: Record<number, BeamGridPlacement<TNode>[]> = {};
  for (const placement of placements) {
    if (placement.node.portal?.type === 'exit') {
      const channel = placement.node.portal.channel ?? placement.variantIndex ?? 0;
      if (!exitsByChannel[channel]) exitsByChannel[channel] = [];
      exitsByChannel[channel].push(placement);
    }
  }

  const placementAt: Record<string, BeamGridPlacement<TNode>> = {};
  for (const placement of placements) {
    placementAt[`${placement.pos.x}-${placement.pos.y}`] = placement;
  }

  // Base (unrotated) emission directions a node's output uses. Exits with no
  // output default to emitting upward, mirroring emitChannelExits below.
  const outputBaseVectors = (node: TNode): Position[] => {
    const out = node.output;
    if (!out) return [{ x: 0, y: -1 }];
    const dirs: Position[] = [];
    if (out.top) dirs.push({ x: 0, y: -1 });
    if (out.left) dirs.push({ x: -1, y: 0 });
    if (out.right) dirs.push({ x: 1, y: 0 });
    if (out.bottom) dirs.push({ x: 0, y: 1 });
    return dirs;
  };

  // Follow a beam from a node along one direction, passing through any
  // channeling nodes that redirect it, and record every portal-entrance channel
  // it ultimately reaches. Routing only, so power and thresholds are ignored;
  // the visited guard stops routing cycles from looping forever.
  const gatherReachedEntrances = (
    fromPos: BeamGridPosition,
    vector: Position,
    reached: Set<number>,
    visited: Set<string>,
  ) => {
    const { end, hit } = traceBeam(fromPos, vector, gridSet, nodePositionSet);
    if (hit !== 'node') return;
    const key = `${end.x}-${end.y}`;
    const target = placementAt[key];
    if (!target) return;
    if (target.node.portal?.type === 'entrance') {
      reached.add(target.node.portal.channel ?? target.variantIndex ?? 0);
      return;
    }
    // Only a node whose matching input face is hit and which has an output
    // redirects the beam onward; anything else absorbs or stops it.
    if (!matchedInputDirection(target.node, target.pos.rotation, vector)) return;
    if (!target.node.output) return;
    if (visited.has(key)) return;
    visited.add(key);
    for (const base of outputBaseVectors(target.node)) {
      gatherReachedEntrances(
        target.pos,
        rotateVector(base, target.pos.rotation),
        reached,
        visited,
      );
    }
  };

  // Static feeds graph: channel -> the set of other channels its exits feed.
  // Routing does not change as channels fire, so this is computed once.
  const channelFeeds: Record<number, Set<number>> = {};
  for (const channelKey of Object.keys(exitsByChannel)) {
    const channel = parseInt(channelKey);
    const reached = new Set<number>();
    for (const exit of exitsByChannel[channel]) {
      const visited = new Set<string>();
      for (const base of outputBaseVectors(exit.node)) {
        gatherReachedEntrances(exit.pos, rotateVector(base, exit.pos.rotation), reached, visited);
      }
    }
    reached.delete(channel); // a channel feeding itself must not block itself
    channelFeeds[channel] = reached;
  }

  const emitChannelExits = (channel: number) => {
    const totalPower = portalEntrancePower[channel] ?? 0;
    if (totalPower <= 0) return;
    const exits = exitsByChannel[channel];
    const powerPerExit = Math.ceil(totalPower / exits.length);
    if (powerPerExit <= 0) return;

    for (const exit of exits) {
      activatedNodes.push({
        nodeName: exit.node.id,
        variantIndex: exit.variantIndex,
        position: `${exit.pos.x}-${exit.pos.y}`,
      });
      if (exit.node.output) {
        const { mode, top, left, right, bottom } = exit.node.output;
        if (top) processOutputBeams(exit.pos, mode, powerPerExit, top, { x: 0, y: -1 });
        if (left) processOutputBeams(exit.pos, mode, powerPerExit, left, { x: -1, y: 0 });
        if (right) processOutputBeams(exit.pos, mode, powerPerExit, right, { x: 1, y: 0 });
        if (bottom) processOutputBeams(exit.pos, mode, powerPerExit, bottom, { x: 0, y: 1 });
      } else {
        processOutputBeams(exit.pos, 'flat', powerPerExit, powerPerExit, { x: 0, y: -1 });
      }
    }
  };

  const resolvedChannels = new Set<number>();
  for (;;) {
    // Channels still holding power that have not fired yet.
    const active = Object.keys(exitsByChannel)
      .map((k) => parseInt(k))
      .filter((c) => !resolvedChannels.has(c) && (portalEntrancePower[c] ?? 0) > 0);
    if (active.length === 0) break;

    // A channel is blocked while any still-unresolved channel feeds it.
    const blocked = new Set<number>();
    for (const feeder of active) {
      for (const fed of channelFeeds[feeder]) {
        if (active.includes(fed)) blocked.add(fed);
      }
    }

    // Prefer dependency-free channels; if every active channel is blocked, they
    // form a feed cycle, so release the deadlock by considering them all.
    let pool = active.filter((c) => !blocked.has(c));
    if (pool.length === 0) pool = active;

    // Within the chosen pool, fire the one holding the most accumulated power.
    let bestChannel = pool[0];
    for (const channel of pool) {
      if ((portalEntrancePower[channel] ?? 0) > (portalEntrancePower[bestChannel] ?? 0)) {
        bestChannel = channel;
      }
    }

    resolvedChannels.add(bestChannel);
    emitChannelExits(bestChannel);
    drainQueue();
  }

  for (const [nodeId, beamsForNode] of Object.entries(incomingBeams)) {
    const hitNode = placements.find((e) => `${e.pos.x}-${e.pos.y}` === nodeId);
    if (!hitNode?.node.anyInputSuffices) continue;
    // Portal entrances with anyInputSuffices are activated per-beam in the
    // main flow above so each beam's power accumulates correctly. Skip them
    // here to avoid duplicate activation entries.
    if (hitNode.node.portal?.type === 'entrance') continue;
    const totalPower = beamsForNode.reduce((sum, b) => sum + b.power, 0);
    const thresholdValue = Math.max(
      hitNode.node.inputs?.left ?? 0,
      hitNode.node.inputs?.right ?? 0,
      hitNode.node.inputs?.bottom ?? 0,
      hitNode.node.inputs?.top ?? 0,
    );
    if (totalPower < thresholdValue) continue;
    activatedNodes.push({
      nodeName: hitNode.node.id,
      variantIndex: hitNode.variantIndex,
      position: nodeId,
      power: totalPower,
    });
  }

  const receivedPower: Record<string, number> = {};
  for (const [nodeId, beamsForNode] of Object.entries(incomingBeams)) {
    receivedPower[nodeId] = Math.min(
      beamsForNode.reduce((sum, b) => sum + b.power, 0),
      9,
    );
  }

  return { beams, activatedNodes, receivedPower };
};
