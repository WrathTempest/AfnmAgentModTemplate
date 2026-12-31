/**
 * The house only puts a Tempered Marrow Drop on the block while the player still has body
 * refinement left to place, so the gate is the whole feature. It is a flag expression evaluated by
 * `produceAuction` (`evalExp(e.condition, flags)`), which means the two things worth proving are
 * that it survives the flag being absent entirely (a fresh save has never consumed a group pill)
 * and that it closes exactly at the cap rather than one either side of it.
 */
import { describe, expect, it } from 'vitest';
import { evalExp } from '../../util/evalExpNoFloor';
import {
  marrowCapUnspent,
  marrowGroupConsumedFlag,
  temperedMarrowPills,
} from '../items/pills/consumablePills/temperedMarrowPills';

/** The cap the pills themselves declare, so this test cannot drift from the data either. */
const CAP = temperedMarrowPills[0].groupCap!;

const gateOpen = (flags: Record<string, number>): boolean => evalExp(marrowCapUnspent, flags) !== 0;

describe('Tempered Marrow Drop on the auction block', () => {
  it('opens on a save that has never consumed one of the pills', () => {
    // The flag is absent rather than zero until pillActions writes it for the first time.
    expect(gateOpen({})).toBe(true);
  });

  it('stays open while points remain and closes once the cap is reached', () => {
    for (let spent = 0; spent < CAP; spent++) {
      expect(gateOpen({ [marrowGroupConsumedFlag]: spent }), `spent ${spent}`).toBe(true);
    }
    expect(gateOpen({ [marrowGroupConsumedFlag]: CAP })).toBe(false);
    expect(gateOpen({ [marrowGroupConsumedFlag]: CAP + 1 })).toBe(false);
  });

  it('reads the same flag pillActions writes', () => {
    // pillActions builds it as flag(consumptionGroup) + 'groupConsumed'; a mismatch here would
    // leave the gate permanently open no matter how many pills were taken.
    const group = temperedMarrowPills[0].consumptionGroup!;
    expect(marrowGroupConsumedFlag).toBe(`${group.replace(/[^\w]/gi, '_')}groupConsumed`);
  });
});
