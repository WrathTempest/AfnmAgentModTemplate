import type { WorldSceneChange, WorldSceneTracks } from '../types/worldSceneAnimation';
import type { WorldScene, WorldSceneInputs, WorldSceneStep } from '../types/worldScene';
import { sampleWorldTracks } from './worldSceneAnimation';

function matches<T>(
  conditions: Record<string, (input: T) => boolean> | undefined,
  inputs: Record<string, T>,
) {
  if (!conditions) return true;
  for (const [role, check] of Object.entries(conditions)) {
    if (!Object.hasOwn(inputs, role) || !check(inputs[role])) return false;
  }
  return true;
}

/** Test a proposed cast and location without running any scene steps. */
export function worldSceneWeight(scene: WorldScene, inputs: WorldSceneInputs): number {
  return scenePreference(scene, inputs)?.weight ?? 0;
}

export function scenePreference(scene: WorldScene, inputs: WorldSceneInputs) {
  const { site, location, features, participants, weight } = scene.inputs;
  if (location && !location(inputs.location)) return;
  if (!matches(features, inputs.features) || !matches(participants, inputs.participants)) return;
  if (site && (!inputs.location.site || !site(inputs.location.site, inputs.features))) return;
  const score = weight?.(inputs) ?? 1;
  const preference = typeof score === 'number' ? { weight: score, penalty: 0 } : score;
  if (Number.isFinite(preference.weight) && preference.weight > 0) return preference;
}

type Animation = Extract<WorldSceneStep, { kind: 'animation' }>;
type BoundAnimation = Omit<Animation, 'tracks' | 'updates' | 'path'> & {
  path?: ReturnType<NonNullable<Animation['path']>>;
  updates?: readonly WorldSceneChange[];
  tracks: WorldSceneTracks;
};

/** A branch is chosen once, when playback reaches it. Updates run between animations. */
function* sequence(
  steps: readonly WorldSceneStep[],
  inputs: WorldSceneInputs,
): Generator<BoundAnimation, void> {
  for (const step of steps) {
    if (step.kind === 'animation') {
      const updates = typeof step.updates === 'function' ? step.updates(inputs) : step.updates;
      const tracks = typeof step.tracks === 'function' ? step.tracks(inputs, updates) : step.tracks;
      yield { ...step, tracks, updates, path: step.path?.(inputs) };
    } else if (step.kind === 'update') step.apply(inputs);
    else if (step.kind === 'choice') {
      const count = step.options.length;
      if (!count) continue;
      const draw = Math.floor((inputs.random ?? Math.random)() * count);
      yield* sequence(step.options[((inputs.visits ?? 0) + draw) % count], inputs);
    } else yield* sequence(step.when(inputs) ? step.then : (step.otherwise ?? []), inputs);
  }
}

export function startWorldScene(
  scene: WorldScene,
  inputs: WorldSceneInputs,
  resumeSeconds?: number,
) {
  if (!worldSceneWeight(scene, inputs)) return;
  const steps = sequence(scene.steps, inputs);
  let current = steps.next();
  let elapsed = resumeSeconds ?? 0;
  let nextUpdate = 0;
  function applyDueUpdates() {
    if (current.done) return;
    const updates = current.value.updates;
    if (!updates) return;
    while (nextUpdate < updates.length && updates[nextUpdate].at <= elapsed) {
      updates[nextUpdate++].apply(inputs);
    }
  }
  // A restored cast already owns the effects of every impact up to this frame.
  if (resumeSeconds !== undefined && !current.done) {
    const updates = current.value.updates ?? [];
    while (nextUpdate < updates.length && updates[nextUpdate].at <= elapsed) nextUpdate++;
  } else applyDueUpdates();
  return {
    get finished() {
      return !!current.done;
    },
    get animation() {
      return current.done ? undefined : current.value;
    },
    advance(seconds: number) {
      if (current.done || seconds <= 0 || !Number.isFinite(seconds)) return;
      elapsed += seconds;
      applyDueUpdates();
      while (!current.done && elapsed >= current.value.duration) {
        elapsed -= current.value.duration;
        current = steps.next();
        nextUpdate = 0;
        applyDueUpdates();
      }
    },
    /** The renderer interpolates between simulation steps. Never replay updates while sampling. */
    frame(lagSeconds = 0) {
      if (current.done) return [];
      return sampleWorldTracks(current.value.tracks, Math.max(0, elapsed - lagSeconds));
    },
  };
}
