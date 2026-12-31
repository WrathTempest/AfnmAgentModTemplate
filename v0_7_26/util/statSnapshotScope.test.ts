/**
 * The generation/scope counters the lazy stat memo is keyed against.
 *
 * Case numbers match `self_test` in `rust/combat-sim/src/util/stat_snapshot_scope.rs`
 * one for one, so a Rust failure names the assertion to read here.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import {
  beginStatSnapshotScope,
  endStatSnapshotScope,
  getSnapshotGeneration,
  getSnapshotScopeDepth,
  markStatSnapshotBoundary,
} from './statSnapshotScope';

/** Unwinds any scope a previous test left open, so each case starts at depth 0. */
const resetScopes = (): void => {
  while (getSnapshotScopeDepth() > 0) endStatSnapshotScope();
};

describe('statSnapshotScope', () => {
  beforeEach(resetScopes);

  it('does not advance the generation when a scope is entered (cases 1, 2)', () => {
    const start = getSnapshotGeneration();
    beginStatSnapshotScope();
    expect(getSnapshotGeneration() - start).toBe(0);
    expect(getSnapshotScopeDepth()).toBe(1);
    endStatSnapshotScope();
  });

  it('advances once per boundary (case 3)', () => {
    beginStatSnapshotScope();
    const start = getSnapshotGeneration();
    markStatSnapshotBoundary();
    markStatSnapshotBoundary();
    expect(getSnapshotGeneration() - start).toBe(2);
    endStatSnapshotScope();
  });

  it('does not advance when a NESTED scope ends (cases 4, 5)', () => {
    beginStatSnapshotScope();
    const start = getSnapshotGeneration();
    beginStatSnapshotScope();
    endStatSnapshotScope();
    expect(getSnapshotGeneration() - start).toBe(0);
    expect(getSnapshotScopeDepth()).toBe(1);
    endStatSnapshotScope();
  });

  it('advances when the OUTERMOST scope ends (cases 6, 7)', () => {
    beginStatSnapshotScope();
    const start = getSnapshotGeneration();
    endStatSnapshotScope();
    expect(getSnapshotGeneration() - start).toBe(1);
    expect(getSnapshotScopeDepth()).toBe(0);
  });

  it('does not underflow the depth on an unbalanced end (cases 8, 9)', () => {
    const start = getSnapshotGeneration();
    endStatSnapshotScope();
    expect(getSnapshotScopeDepth()).toBe(0);
    // Still advances: the depth is already 0, which is the outermost case.
    expect(getSnapshotGeneration() - start).toBe(1);
  });
});
