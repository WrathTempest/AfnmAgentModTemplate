import { choreograph, sampleAttachment } from './worldSceneChoreography';
import type { WorldScenePlane } from '../types/worldSceneSite';
import type {
  WorldAttachmentPath,
  WorldMark,
  WorldMovement,
} from '../types/worldSceneChoreography';
import { expect, it } from 'vitest';
import type { WorldSceneTrack } from '../types/worldSceneAnimation';
import { interpolate, sampleMotion, sampleWorldTrack } from './worldSceneAnimation';

it('uses linear motion by default and the curve of each destination keyframe', () => {
  const track: WorldSceneTrack = {
    kind: 'sprite',
    image: 'mod://scene/lantern.webp',
    width: 2,
    x: [
      { time: 1, value: 2 },
      { time: 3, value: 6 },
      { time: 5, value: 14, interpolation: 'smoothstep' },
      { time: 7, value: 6, interpolation: 'easeOut' },
    ],
    y: 0,
  };
  expect(sampleMotion(track.x, 0)).toBe(2);
  expect(sampleMotion(track.x, 1.5)).toBe(3);
  expect(sampleMotion(track.x, 3)).toBe(6);
  expect(sampleMotion(track.x, 3.5)).toBe(7.25);
  expect(sampleMotion(track.x, 6)).toBe(8);
  expect(sampleMotion(track.x, 9)).toBe(6);
  expect(interpolate(0.25, 'easeIn')).toBe(0.0625);
  expect(interpolate(0.25, 'easeInOut')).toBe(0.125);
  expect(interpolate(0.75, 'easeInOut')).toBe(0.875);
});

it('keeps facing relative to the scene independently of travel direction', () => {
  const actor: WorldSceneTrack = {
    kind: 'actor',
    participant: 'traveller',
    pose: 'idle',
    x: (t) => t,
    y: 0,
    facing: (t) => (t < 1 ? 'forward' : 'backward'),
  };
  expect(sampleWorldTrack(actor, 0)).toMatchObject({ x: 0, facing: 'forward' });
  expect(sampleWorldTrack(actor, 2)).toMatchObject({ x: 2, facing: 'backward' });
});

it('projects a coordinated beat onto the current bank and keeps its timing when seeking', () => {
  const marks = new Map<'courier' | 'fish', WorldMark>([
    ['courier', { forward: 0, lateral: 0, altitude: 0 }],
    ['fish', { forward: 0, lateral: 0, altitude: 0, swims: true }],
  ]);
  const score = choreograph<'courier' | 'fish', WorldMovement>(marks, [
    {
      duration: 1,
      actions: {
        courier: { to: [1, 0], speedLimit: 0.25 },
        fish: { to: [1, 1], arc: 0.25, interpolation: 'smoothstep' },
      },
    },
    { duration: 2, actions: { courier: {}, fish: {} } },
  ]);
  const shore: WorldScenePlane = {
    x: 0,
    z: 0,
    dx: 1,
    dz: 0,
    bank: { water: (x, y) => [x, y] },
    project: (forward, lateral, wet) => [forward, wet ? lateral + 3 : lateral],
  };
  expect(score.duration).toBe(6);
  const first = score.sample(1, shore);
  expect(first.cast.get('courier')?.x).toBe(0.25);
  expect(first.cast.get('fish')).toMatchObject({
    x: 0.15625,
    z: 3.15625,
    height: 0.1875,
    swimming: true,
  });
  expect(score.sample(5, shore).cast.get('courier')?.x).toBe(1);
  expect(score.sample(1, { ...shore, project: (x, y) => [-x, y] }).cast.get('courier')?.x).toBe(
    -0.25,
  );
  expect(score.sample(1, shore)).toEqual(first);
});

it('follows both moving hands during an arcing handoff and the receiver after it', () => {
  const path: WorldAttachmentPath<'giver' | 'receiver'> = {
    from: 'giver',
    moves: [{ to: 'receiver', start: 1, end: 3, arc: 2 }],
  };
  const at = (t: number) =>
    sampleAttachment(path, t, (role) => (role === 'giver' ? [t, 1] : [t * 3, 3]));
  expect(at(0)).toEqual([0, 1]);
  expect(at(2)).toEqual([4, 0]);
  expect(at(5)).toEqual([15, 3]);
});
