import { describe, expect, it } from 'vitest';
import {
  combatGainCurves,
  combatCurvePoints,
  combatCurveValue,
  type CombatMixVoice,
} from './CombatMixModel';
import { combatMix } from '../../data/audio/combatMix';

const voice = (overrides: Partial<CombatMixVoice> = {}): CombatMixVoice => ({
  start: 0,
  end: 1,
  volume: 0.5,
  rate: 1,
  offset: 0,
  layer: 'body',
  importance: 0.3,
  activity: new Float32Array(100).fill(1),
  ...overrides,
});

describe('combat mix hierarchy', () => {
  it('budgets dense battle recordings together while retaining every audible attack', () => {
    const voices = Array.from({ length: 100 }, (_, index) =>
      voice({
        mixProfile: 'battle',
        recording: `spell-${index}`,
        activity: new Float32Array(100).fill(4),
      }),
    );
    const curves = combatGainCurves(voices, 0);
    expect(curves.size).toBe(100);
    const levels = voices.map((voice) => {
      const curve = curves.get(voice);
      if (!curve) throw new Error('Missing battle gain envelope');
      return combatCurveValue(curve, 0.3);
    });
    expect(levels.every((level) => level > 0)).toBe(true);
    const combinedEnergy = Math.sqrt(levels.reduce((sum, gain) => sum + (4 * gain) ** 2, 0));
    expect(combinedEnergy).toBeLessThanOrEqual(combatMix.battleBudget + 0.001);
  });

  it('uses actual energy for repeated loud battle contacts and recovers after overlap', () => {
    const routine = voice({ mixProfile: 'battle', recording: 'routine', volume: 0.1 });
    const contacts = Array.from({ length: 40 }, () =>
      voice({
        mixProfile: 'battle',
        recording: 'contact',
        start: 0.25,
        end: 0.55,
        activity: new Float32Array(100).fill(8),
      }),
    );
    const curve = combatGainCurves([routine, ...contacts], 0).get(routine);
    expect(curve && combatCurveValue(curve, 0.1)).toBeCloseTo(1);
    expect(curve && combatCurveValue(curve, 0.4)).toBeLessThan(0.3);
    expect(curve && combatCurveValue(curve, 0.95)).toBeGreaterThan(0.95);
  });

  it('leaves sparse battle cues at their normal level', () => {
    const normal = voice({ recording: 'one spell' });
    const battle: CombatMixVoice = { ...normal, mixProfile: 'battle' };
    expect(combatGainCurves([battle], 0).get(battle)?.values).toEqual(
      combatGainCurves([normal], 0).get(normal)?.values,
    );
  });
  it('keeps the established density response when measured source energy exceeds its reference', () => {
    const loud = voice({
      activity: Float32Array.from({ length: 100 }, (_, i) => (i % 2 ? 6 : 0.4)),
    });
    const capped = voice({ activity: loud.activity.map((value) => Math.min(1, value)) });
    const others = Array.from({ length: 8 }, () => voice());
    const oldCurve = combatGainCurves([capped, ...others], 0).get(capped);
    const newCurve = combatGainCurves([loud, ...others], 0).get(loud);
    expect(newCurve?.values).toEqual(oldCurve?.values);
  });

  it('makes brief space for a single contact masked by its own loud spell, then recovers', () => {
    const sequence = Symbol('punch');
    const spell = voice({ sequence, cue: Symbol('spell'), importance: 0.8 });
    const hit = voice({ sequence, cue: Symbol('contact'), contactAt: 0.3, volume: 0.3 });
    const curves = combatGainCurves([spell, hit], 0);
    const body = curves.get(spell);
    const contact = curves.get(hit);
    const baseline = combatGainCurves([{ ...spell, sequence: undefined }, hit], 0).get(hit);
    expect(body && combatCurveValue(body, 0.2)).toBeCloseTo(1);
    expect(body && combatCurveValue(body, 0.32)).toBeLessThan(1);
    expect(body && combatCurveValue(body, 0.32)).toBeGreaterThanOrEqual(
      combatMix.contact.minimumSpell,
    );
    expect(body && combatCurveValue(body, 0.32)).toBeGreaterThan(0.6);
    expect(contact && combatCurveValue(contact, 0.32)).toBeCloseTo(
      baseline ? combatCurveValue(baseline, 0.32) : 1,
    );
    expect(body && combatCurveValue(body, 0.9)).toBeGreaterThan(0.98);
  });

  it('does not duck a quiet spell when its contact is already clear', () => {
    const sequence = Symbol('petals');
    const spell = voice({ sequence, volume: 0.03 });
    const hit = voice({ sequence, contactAt: 0.3 });
    const curve = combatGainCurves([spell, hit], 0).get(spell);
    expect(curve && combatCurveValue(curve, 0.32)).toBeCloseTo(1);
  });

  it('only makes contact space in the corresponding action and keeps other casts intact', () => {
    const sequence = Symbol('punch');
    const spell = voice({ sequence });
    const hit = voice({ sequence, contactAt: 0.3, volume: 0.3 });
    const other = voice({ sequence: Symbol('other action') });
    const curves = combatGainCurves([spell, hit, other], 0);
    const body = curves.get(spell);
    const untouched = curves.get(other);
    expect(body && combatCurveValue(body, 0.32)).toBeLessThan(1);
    expect(untouched && combatCurveValue(untouched, 0.32)).toBeCloseTo(1);
  });

  it('responds to a spell tail masking contact without permanently reducing its decay', () => {
    const sequence = Symbol('beam');
    const tail = voice({ sequence, layer: 'tail' });
    const hit = voice({ sequence, start: 0.25, end: 0.45, contactAt: 0.3, volume: 0.3 });
    const curve = combatGainCurves([tail, hit], 0).get(tail);
    expect(curve && combatCurveValue(curve, 0.2)).toBeCloseTo(1);
    expect(curve && combatCurveValue(curve, 0.32)).toBeLessThan(0.8);
    expect(curve && combatCurveValue(curve, 0.95)).toBeGreaterThan(0.98);
  });

  it('leaves an isolated decay at full level, including its overlap with its own major attack', () => {
    const cue = Symbol('one technique');
    const body = voice({ cue, end: 0.5, importance: 1 });
    const tail = voice({ cue, start: 0.25, end: 1.2, layer: 'tail', importance: 1 });
    const curve = combatGainCurves([body, tail], 0).get(tail);
    expect(curve && combatCurveValue(curve, 0.35)).toBeCloseTo(1);
    expect(curve && combatCurveValue(curve, 1)).toBeCloseTo(1);
  });

  it('ducks a decay only while another cue competes, then restores its natural level', () => {
    const tail = voice({ layer: 'tail', end: 1.2 });
    const competingAttack = voice({ start: 0.25, end: 0.55, importance: 1 });
    const curve = combatGainCurves([tail, competingAttack], 0).get(tail);
    expect(curve && combatCurveValue(curve, 0.15)).toBeCloseTo(1);
    expect(curve && combatCurveValue(curve, 0.4)).toBeLessThan(0.5);
    expect(curve && combatCurveValue(curve, 1.1)).toBeGreaterThan(0.98);
  });

  it('does not duck an audible decay for nearly silent competing sounds', () => {
    const tail = voice({ layer: 'tail' });
    const quiet = voice({ volume: 0.01, activity: new Float32Array(100).fill(0.001) });
    const curve = combatGainCurves([tail, quiet], 0).get(tail);
    expect(curve && combatCurveValue(curve, 0.4)).toBeCloseTo(1, 3);
  });

  it('leaves an isolated ordinary attack at its authored level', () => {
    const body = voice();
    const curve = combatGainCurves([body], 0).get(body);
    expect(curve).toBeDefined();
    expect(curve && combatCurveValue(curve, 0.3)).toBeCloseTo(1);
  });

  it('makes space for a major technique without silencing existing attacks', () => {
    const routine = voice();
    const major = voice({ start: 0.25, end: 0.6, importance: 1 });
    const curves = combatGainCurves([routine, major], 0);
    const background = curves.get(routine);
    const foreground = curves.get(major);
    expect(background && combatCurveValue(background, 0.15)).toBeCloseTo(1);
    expect(background && combatCurveValue(background, 0.4)).toBeLessThan(1);
    expect(background && combatCurveValue(background, 0.4)).toBeGreaterThanOrEqual(
      combatMix.minimumBody,
    );
    expect(background && combatCurveValue(background, 0.4)).toBeGreaterThan(0.5);
    expect(foreground && combatCurveValue(foreground, 0.4)).toBeCloseTo(1);
    expect(background && combatCurveValue(background, 0.95)).toBeGreaterThan(0.9);
  });

  it('reduces accumulated decays more strongly than attack bodies', () => {
    const bodies = Array.from({ length: 20 }, () => voice());
    const tails = Array.from({ length: 20 }, () => voice({ layer: 'tail' }));
    const curves = combatGainCurves([...bodies, ...tails], 0);
    const body = curves.get(bodies[0]);
    const tail = curves.get(tails[0]);
    expect(curves.size).toBe(40);
    expect(body && combatCurveValue(body, 0.3)).toBeGreaterThan(0.5);
    expect(tail && combatCurveValue(tail, 0.3)).toBeLessThanOrEqual(combatMix.minimumTail);
    expect(tail && combatCurveValue(tail, 0.3)).toBeGreaterThan(0);
  });

  it('retains all one hundred simultaneous attacks', () => {
    const voices = Array.from({ length: 100 }, () => voice());
    const curves = combatGainCurves(voices, 0);
    expect(curves.size).toBe(100);
    expect([...curves.values()].every((curve) => Math.min(...curve.values) > 0.5)).toBe(true);
  });

  it('does not treat nearly silent recordings as loud competing attacks', () => {
    const audible = voice();
    const silent = Array.from({ length: 100 }, () =>
      voice({ activity: new Float32Array(100).fill(0.001) }),
    );
    const curve = combatGainCurves([audible, ...silent], 0).get(audible);
    expect(curve && combatCurveValue(curve, 0.3)).toBeCloseTo(1);
  });

  it('continues the current envelope when another event arrives during playback', () => {
    const routine = voice();
    routine.curve = combatGainCurves([routine], 0).get(routine);
    const expected = routine.curve && combatCurveValue(routine.curve, 0.3);
    const major = voice({ start: 0.3, importance: 1 });
    const revised = combatGainCurves([routine, major], 0.3).get(routine);
    expect(revised?.values[0]).toBe(expected);
    expect(revised && combatCurveValue(revised, 0.45)).toBeLessThan(1);
  });

  it('bounds live mixing to its lookahead while retaining full offline envelopes', () => {
    const long = voice({ end: 60 });
    const future = voice({ start: 2, end: 3 });
    const curves = combatGainCurves([long, future], 0, 0.4);
    expect(curves.size).toBe(1);
    expect(curves.get(long)?.duration).toBe(0.4);
    expect(curves.get(long)?.values.length).toBe(41);
    expect(combatGainCurves([long], 0).get(long)?.duration).toBe(60);
  });

  it('compresses automation without erasing transients or exceeding its gain error budget', () => {
    const values = Float32Array.from(
      { length: 300 },
      (_, i) => 1 - Math.exp(-((i - 100) ** 2) / 250) * 0.6,
    );
    const curve = { at: 0, duration: 3, values };
    const points = combatCurvePoints(curve);
    expect(points.length).toBeLessThan(40);
    expect(points[0]).toBe(0);
    expect(points.at(-1)).toBe(299);
    for (let p = 1; p < points.length; p++) {
      const first = points[p - 1],
        last = points[p];
      for (let i = first; i <= last; i++) {
        const value =
          values[first] + ((values[last] - values[first]) * (i - first)) / (last - first);
        expect(Math.abs(value - values[i])).toBeLessThanOrEqual(0.002001);
      }
    }
  });
});
