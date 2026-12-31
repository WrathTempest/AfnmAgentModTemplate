import { expect, it } from 'vitest';
import { driftingLeafFrames, sampleDriftingLeaf, type LeafMotion } from './driftingLeafMotion';

const motion: LeafMotion = {
  start: { x: 1010, y: 100 },
  control: { x: 500, y: 400 },
  end: { x: -10, y: 200 },
  scale: 0.5,
  startTurn: 0,
  endTurn: 2,
};

it('preserves the motion path endpoints and interpolates by arc length', () => {
  const frames = driftingLeafFrames(motion);
  expect(sampleDriftingLeaf(frames, 0)).toMatchObject({ x: 1010, y: 100, offset: 0 });
  expect(sampleDriftingLeaf(frames, 1)).toMatchObject({ x: -10, y: 200, offset: 1 });
  for (const progress of [0.1, 0.4, 0.9]) {
    const point = sampleDriftingLeaf(frames, progress);
    expect(Number.isFinite(point.rotation)).toBe(true);
    expect(point.x).toBeLessThan(1010);
    expect(point.x).toBeGreaterThan(-10);
    const index = frames.findIndex((frame) => frame.offset >= progress);
    expect(point.x).toBeLessThanOrEqual(frames[index - 1].x);
    expect(point.x).toBeGreaterThanOrEqual(frames[index].x);
  }
});

it('uses increasing arc-length offsets and unwraps tangent rotations across the negative x axis', () => {
  const frames = driftingLeafFrames({ ...motion, endTurn: 0 });
  let previousOffset = -1;
  let previousRotation: number | undefined;
  for (const frame of frames) {
    expect(frame.offset).toBeGreaterThan(previousOffset);
    previousOffset = frame.offset;
    if (previousRotation !== undefined)
      expect(Math.abs(frame.rotation - previousRotation)).toBeLessThan(0.1);
    previousRotation = frame.rotation;
  }
});
