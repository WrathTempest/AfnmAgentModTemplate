import { tr } from '../../../util/translation';
import {
  FOCUS_BIAS_FOCUSED,
  FOCUS_BIAS_OTHER,
} from '../../life/manifestationAspects';
import { MANIFESTATION_ACTIONS } from './index';
import type {
  ManifestationAction,
  ManifestationActionContext,
  ManifestationActionResult,
} from './actionTypes';

const focusWeight = (
  action: ManifestationAction,
  focus: ManifestationAction['aspect'],
): number => (action.aspect === focus ? FOCUS_BIAS_FOCUSED : FOCUS_BIAS_OTHER);

/**
 * Pick and resolve a single action for the manifestation's current state.
 *
 * Filters the action list by each action's `precheck` (a cheap, deterministic
 * gate over the context) before the focus-weighted shuffle, so the resolver
 * loop only iterates actions that are actually viable at the current
 * location. This avoids running every action's `resolve` body on every
 * call: in a 210-day expedition move `advanceManifestationDays` invokes
 * this ~42 times, and without precheck filtering each invocation would run
 * the rng calls and `pickLine` filter inside every resolver until one
 * returned non-null.
 *
 * The idle action is always viable so iteration always terminates with a
 * usable entry.
 */
export const selectAndResolveAction = (
  ctx: ManifestationActionContext,
): ManifestationActionResult => {
  const candidates: ManifestationAction[] = [];
  for (const action of MANIFESTATION_ACTIONS) {
    if (action.precheck && !action.precheck(ctx)) continue;
    candidates.push(action);
  }
  if (candidates.length === 0) {
    return {
      text: tr('Let the day pass quietly.', undefined, 'manifestation-log'),
      success: false,
      aspect: 'creativity',
    };
  }
  const activities = candidates.filter((action) => action.kind !== 'idle');
  const aspectWeights = new Map<ManifestationAction['aspect'], number>();
  for (const action of activities) {
    aspectWeights.set(
      action.aspect,
      (aspectWeights.get(action.aspect) ?? 0) + action.weight,
    );
  }

  // Normalize action weights within each aspect before applying focus. This
  // keeps the number and base weights of available actions from changing the
  // focused aspect's share of the activity selection.
  const weighted = activities.map((action) => {
    const aspectWeight = aspectWeights.get(action.aspect) ?? action.weight;
    const weight =
      (action.weight / aspectWeight) * focusWeight(action, ctx.manifestation.focus);
    return {
      action,
      score: -Math.log(1 - ctx.rng.next()) / weight,
    };
  });
  weighted.sort((x, y) => x.score - y.score);

  for (const { action } of weighted) {
    const result = action.resolve(ctx);
    if (result) return result;
  }

  const idle = candidates.find((action) => action.kind === 'idle');
  const idleResult = idle?.resolve(ctx);
  if (idleResult) return idleResult;

  // Safety net (idle always returns a result, so this is unreachable).
  return {
    text: tr('Let the day pass quietly.', undefined, 'manifestation-log'),
    success: false,
    aspect: 'creativity',
  };
};

