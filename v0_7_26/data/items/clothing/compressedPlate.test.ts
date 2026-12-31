import { describe, expect, test } from 'vitest';
import { getBuffStatsTooltipString } from '../../../util/getBuffStatsTooltipString';
import {
  compressedPlate,
  compressedPlatePlus,
  compressedPlateS,
  compressedPlateUV,
} from './compressedPlate';

// Regression for issue #7810: the Sublime variants of Compressed Plate specify
// a `max` on the Compressed Power buff's power stat so the tooltip tells the
// player the cap on power gained from stacks ("Power: +5% per stack up to a
// maximum of +45%"). The base (Normal) and Perfect variants were missing the
// `max` field, so their Compressed Power tooltip only showed "+5% per stack"
// without a cap. Add a parallel `max` to those variants to match the Sublime
// reading.

// Pull the inner "Compressed Power" buff out of the outer "Compressed Plate"
// / "Compressed Plate+" / "Compressed Plate S" / "Compressed Plate U (V)"
// equip buff so we exercise the same nested buff the player sees when hovering
// the child icon in the tooltip.
const compressedPowerFrom = (item: typeof compressedPlate) => {
  const outer = item.buffs![0].buff;
  const roundStart = outer.onRoundStartEffects![0];
  // The Compressed Plate buffs always embed a `buffSelf` here; narrow so the
  // returned type is the inner Buff rather than `BuffEffect`.
  if (roundStart.kind !== 'buffSelf') {
    throw new Error('Expected buffSelf on Compressed Plate roundStart effect');
  }
  if (!('name' in roundStart.buff)) {
    throw new Error('Expected a concrete buff on Compressed Plate roundStart effect');
  }
  return roundStart.buff;
};

const variables = {
  power: 100,
  artefactpower: 100,
  maxhp: 1000,
  maxbarrier: 0,
  maxtoxicity: 100,
};

describe('Compressed Plate tooltip (issue #7810)', () => {
  test('Sublime Compressed Power tooltip shows maximum power from stacks', () => {
    const buff = compressedPowerFrom(compressedPlateS);
    const result = getBuffStatsTooltipString(buff, { variables, realm: 'coreFormation' });
    expect(result).not.toBeNull();
    const line = result!.statLines[0];
    // The cap is 0.05 * 9 = 0.45, rendered as 45% via the percentageScaled path.
    expect(line).toContain('Power');
    expect(line).toContain('per stack');
    expect(line).toContain('maximum of');
    expect(line).toContain('45%');
  });

  test('Normal Compressed Plate must also show maximum power from stacks', () => {
    // Before the fix the Normal variant had no `max` on the Compressed Power
    // power stat, so this line omitted "up to a maximum of ..." entirely.
    const buff = compressedPowerFrom(compressedPlate);
    const result = getBuffStatsTooltipString(buff, { variables, realm: 'coreFormation' });
    expect(result).not.toBeNull();
    const line = result!.statLines[0];
    expect(line).toContain('Power');
    expect(line).toContain('per stack');
    expect(line).toContain('maximum of');
    // The Normal Compressed Power stacks cap (startStacks 4 + 3) is 7 stacks
    // = 0.35 power = 35% via the percentageScaled path.
    expect(line).toContain('35%');
  });

  test('Perfect Compressed Plate+ must also show maximum power from stacks', () => {
    // Before the fix the Perfect variant had no `max` on the Compressed Power
    // power stat either, so this line omitted "up to a maximum of ...".
    const buff = compressedPowerFrom(compressedPlatePlus);
    const result = getBuffStatsTooltipString(buff, { variables, realm: 'coreFormation' });
    expect(result).not.toBeNull();
    const line = result!.statLines[0];
    expect(line).toContain('Power');
    expect(line).toContain('per stack');
    expect(line).toContain('maximum of');
    // The Perfect Compressed Power stacks cap (startStacks 5 + 3) is 8 stacks
    // = 0.40 power = 40% via the percentageScaled path.
    expect(line).toContain('40%');
  });

  test('Sublime upgrade Compressed Plate U (V) keeps its maximum power reading', () => {
    // Sanity check that the UV upgrade's existing cap is preserved.
    const buff = compressedPowerFrom(compressedPlateUV);
    const result = getBuffStatsTooltipString(buff, { variables, realm: 'pillarCreation' });
    expect(result).not.toBeNull();
    const line = result!.statLines[0];
    expect(line).toContain('Power');
    expect(line).toContain('per stack');
    expect(line).toContain('maximum of');
    expect(line).toContain('50%');
  });
});
