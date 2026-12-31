/**
 * The JavaScript number semantics the Rust sim has to reproduce.
 *
 * There is no `jsnum.ts`: the engine uses the language's own Math functions, so
 * this pins what they actually do. Case numbers match `self_test` in
 * `rust/combat-sim/src/util/jsnum.rs` one for one, and both sides assert the same
 * constants, so agreement here IS the parity check for that file.
 */
import { describe, expect, it } from 'vitest';

describe('JS number semantics the sim must match', () => {
  it('Math.min / Math.max propagate NaN (cases 1-4)', () => {
    expect(Math.min(NaN, 3)).toBeNaN();
    expect(Math.min(3, NaN)).toBeNaN();
    expect(Math.max(NaN, 3)).toBeNaN();
    expect(Math.max(3, 1)).toBe(3);
  });

  it('Math.round breaks ties toward +Infinity (cases 5-8)', () => {
    expect(Math.round(2.5)).toBe(3);
    // Rust's f64::round gives -3 here. This is the one that reaches the checksum.
    expect(Math.round(-2.5)).toBe(-2);
    expect(Math.round(-2.4)).toBe(-2);
    expect(Math.round(-2.6)).toBe(-3);
  });

  it('Math.sign preserves signed zero (cases 9-11)', () => {
    expect(Object.is(Math.sign(0), 0)).toBe(true);
    expect(Object.is(Math.sign(-0), -0)).toBe(true);
    expect(Math.sign(-4)).toBe(-1);
  });

  it('toFixed breaks ties upward, not to even (cases 12-17)', () => {
    // Rust's formatter rounds half to even and gives 0.12 / 0.38 / 0.62 here.
    expect(parseFloat((0.125).toFixed(2))).toBe(0.13);
    expect(parseFloat((0.375).toFixed(2))).toBe(0.38);
    expect(parseFloat((0.625).toFixed(2))).toBe(0.63);
    expect(parseFloat((0.124).toFixed(2))).toBe(0.12);
    expect(parseFloat((-0.125).toFixed(2))).toBe(-0.13);
    // 0.00785 is not exactly representable: the double is 0.007849999...,
    // which is BELOW the tie, so it rounds down rather than up.
    expect(parseFloat((0.00785).toFixed(4))).toBe(0.0078);
  });

  it('leaves whole values alone (cases 18-19)', () => {
    expect(parseFloat((7).toFixed(2))).toBe(7);
    // Likewise 1.005 is really 1.00499999..., so this is 1, not 1.01. The
    // comparison is against the exact double, never against value * 10^digits.
    expect(parseFloat((1.005).toFixed(2))).toBe(1);
  });
});
