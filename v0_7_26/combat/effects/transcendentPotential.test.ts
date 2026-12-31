import { describe, expect, test, beforeAll } from 'vitest';
import { evaluateCondition } from '../../util/evaluateCondition';
import { crystallizedWisdom } from '../../data/life/forms/tier2/illusionist/mirrorSage';
import { transcendentPotential } from '../../data/life/forms/tier3/mirrorSage/transcendentSage';

beforeAll(() => {
  // The Transcendent Potential passive now listens for the
  // `createBuff.Crystallized Wisdom` trigger (fired by createBuff whenever
  // Crystallized Wisdom is created or stacked on the source). Resolve the
  // listening effect definition once so each test stays focused on the
  // threshold it pins, not on the lookup path.
  const triggered = transcendentPotential.triggeredBuffEffects ?? [];
  if (
    triggered.length !== 1 ||
    triggered[0].trigger !== 'createBuff.' + crystallizedWisdom.name
  ) {
    throw new Error(
      'Transcendent Potential must listen for createBuff.Crystallized Wisdom; the trigger path changed and these tests need to be updated.',
    );
  }
});

describe('Transcendent Potential condition', () => {
  // The listening effect for createBuff.Crystallized Wisdom is a single
  // buffSelf with a `count: 20, mode: 'more'` condition over the
  // crystallizedWisdom reference. Pull it out of the buff definition once
  // so each test targets the same effect.
  const listeningEffect = () => {
    const triggered = transcendentPotential.triggeredBuffEffects ?? [];
    const entry = triggered.find((e) => e.trigger === 'createBuff.' + crystallizedWisdom.name);
    if (!entry || entry.effects.length !== 1) {
      throw new Error('Expected a single createBuff.Crystallized Wisdom trigger entry');
    }
    return entry.effects[0];
  };

  test('condition passes at exactly 20 stacks', () => {
    const cond = listeningEffect().condition!;
    expect(evaluateCondition(cond, { 'Crystallized Wisdom': 20 }, 0)).toBe(true);
  });

  test('condition fails at 19 stacks', () => {
    const cond = listeningEffect().condition!;
    expect(evaluateCondition(cond, { 'Crystallized Wisdom': 19 }, 0)).toBe(false);
  });

  test('condition passes at 25 stacks', () => {
    const cond = listeningEffect().condition!;
    expect(evaluateCondition(cond, { 'Crystallized Wisdom': 25 }, 0)).toBe(true);
  });

  test('condition uses the correct buff name (crystallizedWisdom.name)', () => {
    const cond = listeningEffect().condition!;
    // The condition references crystallizedWisdom by object reference, so its
    // name is the lookup key. Verify the key matches the imported buff's name.
    if (cond.kind === 'buff' && typeof cond.buff !== 'string') {
      expect(cond.buff.name).toBe('Crystallized Wisdom');
      expect(cond.buff.name).toBe(crystallizedWisdom.name);
    } else {
      throw new Error('Expected buff condition with named buff reference');
    }
  });
});
