interface Point {
  x: number;
  y: number;
}

export interface LeafMotion {
  start: Point;
  control: Point;
  end: Point;
  scale: number;
  startTurn: number;
  endTurn: number;
}

export interface LeafFrame extends Point {
  offset: number;
  rotation: number;
}

/** Sample the original curve and its unwrapped rotation once for drawing. */
export function driftingLeafFrames(motion: LeafMotion): LeafFrame[] {
  const samples = 128;
  const points: Point[] = [];
  const lengths = [0];
  for (let index = 0; index <= samples; index++) {
    const t = index / samples;
    const inverse = 1 - t;
    // The original motion path repeats the start as its first control point.
    const startWeight = inverse ** 3 + 3 * inverse ** 2 * t;
    const controlWeight = 3 * inverse * t ** 2;
    points.push({
      x: startWeight * motion.start.x + controlWeight * motion.control.x + t ** 3 * motion.end.x,
      y: startWeight * motion.start.y + controlWeight * motion.control.y + t ** 3 * motion.end.y,
    });
    if (index > 0) {
      lengths.push(
        lengths[index - 1] +
          Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y),
      );
    }
  }
  const total = lengths[samples];
  let previousAngle: number | undefined;
  return points.map((point, index) => {
    // CSS offset-distance advances by arc length, rather than the cubic's t.
    const progress = total > 0 ? lengths[index] / total : index / samples;
    const from = points[Math.max(0, index - 1)];
    const to = points[Math.min(samples, index + 1)];
    let angle = Math.atan2(to.y - from.y, to.x - from.x);
    if (previousAngle !== undefined) {
      while (angle - previousAngle > Math.PI) angle -= 2 * Math.PI;
      while (angle - previousAngle < -Math.PI) angle += 2 * Math.PI;
    }
    previousAngle = angle;
    const spin = motion.startTurn + (motion.endTurn - motion.startTurn) * progress;
    return {
      offset: progress,
      x: point.x,
      y: point.y,
      rotation: angle + spin * 2 * Math.PI,
    };
  });
}

export function sampleDriftingLeaf(frames: readonly LeafFrame[], progress: number): LeafFrame {
  let left = 0;
  let right = frames.length - 1;
  while (right - left > 1) {
    const middle = Math.floor((left + right) / 2);
    if (frames[middle].offset <= progress) left = middle;
    else right = middle;
  }
  const start = frames[left];
  const end = frames[right];
  const fraction = (progress - start.offset) / (end.offset - start.offset);
  return {
    offset: progress,
    x: start.x + (end.x - start.x) * fraction,
    y: start.y + (end.y - start.y) * fraction,
    rotation: start.rotation + (end.rotation - start.rotation) * fraction,
  };
}
