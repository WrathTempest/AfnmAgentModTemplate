import { describe, expect, it } from 'vitest';
import { getFlatHealth } from '../../util/battleLengthToTTK';
import {
  feitengResistanceTargetHp,
} from './feitengResistanceQuest';

describe('feitengResistanceTargetHp (issue 11087)', () => {
  it('exceeds the MO Early flat-health budget so MO Late players cannot clear it in one pill', () => {
    const moEarlyHp = getFlatHealth('meridianOpening', 'Early');
    expect(feitengResistanceTargetHp).toBeGreaterThan(moEarlyHp);
  });

  it('is anchored to the MO Late flat-health budget so a single dip cannot clear it', () => {
    const moLateHp = Math.floor(getFlatHealth('meridianOpening', 'Late'));
    expect(feitengResistanceTargetHp).toBe(moLateHp);
  });
});