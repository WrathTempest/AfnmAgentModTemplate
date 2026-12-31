import { describe, expect, test } from 'vitest';
import React from 'react';
import { BuffEffect } from '../../types/buff';
import {
  addEffectMechanicAuxTooltips,
  shouldHideEffectAuxTooltip,
} from './renderCombatStats';

describe('hideAuxTooltip - per-effect gating of mechanic and buff aux tooltips (issue #8943)', () => {
  describe('shouldHideEffectAuxTooltip', () => {
    test('returns false when the effect has no hideAuxTooltip field', () => {
      expect(shouldHideEffectAuxTooltip({ kind: 'barrier' } as BuffEffect, {})).toBe(false);
      expect(
        shouldHideEffectAuxTooltip(
          { kind: 'buffSelf', buff: 'Self' } as unknown as BuffEffect,
          {},
        ),
      ).toBe(false);
    });

    test('returns false when the effect is undefined', () => {
      expect(shouldHideEffectAuxTooltip(undefined, {})).toBe(false);
    });

    test('returns true when the expression evaluates truthy', () => {
      expect(shouldHideEffectAuxTooltip({ hideAuxTooltip: '1' }, {})).toBe(true);
      expect(shouldHideEffectAuxTooltip({ hideAuxTooltip: '5 > 0' }, {})).toBe(true);
    });

    test('returns false when the expression evaluates falsy', () => {
      expect(shouldHideEffectAuxTooltip({ hideAuxTooltip: '0' }, {})).toBe(false);
      expect(shouldHideEffectAuxTooltip({ hideAuxTooltip: '5 < 0' }, {})).toBe(false);
    });

    test('reads scope variables supplied by the caller', () => {
      // The buff tooltip feeds its condition scope through. A common idiom is
      // gating on internal state like `stacks`; make sure that round-trips.
      expect(
        shouldHideEffectAuxTooltip({ hideAuxTooltip: 'stacks >= 3' }, { stacks: 5 }),
      ).toBe(true);
      expect(
        shouldHideEffectAuxTooltip({ hideAuxTooltip: 'stacks >= 3' }, { stacks: 1 }),
      ).toBe(false);
    });
  });

  describe('addEffectMechanicAuxTooltips', () => {
    test('adds the Barrier aux tooltip when a barrier effect has no hideAuxTooltip', () => {
      const aux: React.ReactNode[] = [];
      const alreadyCreated = new Set<string>();
      addEffectMechanicAuxTooltips(
        [{ kind: 'barrier', amount: { value: 100, stat: 'power' } } as BuffEffect],
        aux,
        alreadyCreated,
        {},
      );
      expect(aux).toHaveLength(1);
      expect(alreadyCreated.has('Barrier')).toBe(true);
    });

    test('suppresses the Barrier aux tooltip when every barrier effect opts out', () => {
      const aux: React.ReactNode[] = [];
      const alreadyCreated = new Set<string>();
      // The "familiar context" is anything truthy in the caller's scope. Using
      // the literal '1' keeps the test independent of stat defaults so it
      // asserts the suppression behaviour, not the value of a specific stat.
      addEffectMechanicAuxTooltips(
        [{ kind: 'barrier', amount: { value: 100, stat: 'power' }, hideAuxTooltip: '1' } as BuffEffect],
        aux,
        alreadyCreated,
        {},
      );
      expect(aux).toHaveLength(0);
      expect(alreadyCreated.has('Barrier')).toBe(false);
    });

    test('keeps the Barrier aux tooltip when at least one barrier effect does not opt out', () => {
      const aux: React.ReactNode[] = [];
      const alreadyCreated = new Set<string>();
      // Two barrier effects: the first opts out, the second does not. The
      // mechanic aux tooltip is shared, so as long as ANY effect of the kind
      // still wants it, we surface it.
      addEffectMechanicAuxTooltips(
        [
          { kind: 'barrier', amount: { value: 50, stat: 'power' }, hideAuxTooltip: '1' } as BuffEffect,
          { kind: 'barrier', amount: { value: 100, stat: 'power' } } as BuffEffect,
        ],
        aux,
        alreadyCreated,
        {},
      );
      expect(aux).toHaveLength(1);
    });

    test('suppresses the Temporary Health aux tooltip when every tempHealth effect opts out', () => {
      const aux: React.ReactNode[] = [];
      const alreadyCreated = new Set<string>();
      addEffectMechanicAuxTooltips(
        [
          { kind: 'temporaryHealth', amount: { value: 50 }, hideAuxTooltip: '1' } as BuffEffect,
          { kind: 'temporaryHealth', amount: { value: 80 }, hideAuxTooltip: 'stacks > 0' } as BuffEffect,
        ],
        aux,
        alreadyCreated,
        { stacks: 5 },
      );
      expect(aux).toHaveLength(0);
      expect(alreadyCreated.has('Temporary Health')).toBe(false);
    });

    test('keeps the Temporary Health aux tooltip when one effect opts out but its condition is false', () => {
      const aux: React.ReactNode[] = [];
      const alreadyCreated = new Set<string>();
      // hideAuxTooltip is set but the condition is false, so the aux tooltip
      // should still appear.
      addEffectMechanicAuxTooltips(
        [{ kind: 'temporaryHealth', amount: { value: 80 }, hideAuxTooltip: 'stacks > 10' } as BuffEffect],
        aux,
        alreadyCreated,
        { stacks: 1 },
      );
      expect(aux).toHaveLength(1);
    });

    test('does not interfere with each kind - barrier opt-out leaves tempHealth aux visible', () => {
      const aux: React.ReactNode[] = [];
      const alreadyCreated = new Set<string>();
      addEffectMechanicAuxTooltips(
        [
          { kind: 'barrier', amount: { value: 100 }, hideAuxTooltip: '1' } as BuffEffect,
          { kind: 'temporaryHealth', amount: { value: 80 } } as BuffEffect,
        ],
        aux,
        alreadyCreated,
        {},
      );
      expect(aux).toHaveLength(1);
      expect(alreadyCreated.has('Barrier')).toBe(false);
      expect(alreadyCreated.has('Temporary Health')).toBe(true);
    });
  });
});