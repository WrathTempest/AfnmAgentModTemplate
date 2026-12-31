import { describe, expect, it } from 'vitest';
import { craftingLayer } from './craftingLayers';

/**
 * The harmony frame and the completion materials are positioned from the
 * cauldron's measured bounding box, which extends below the pot and across the
 * left half of the action bar. The harmony overlay is interactive (it carries
 * the harmony tooltip), so whenever it outranks the action bar it swallows the
 * clicks on every button it covers: the first two rows of actions went dead.
 */
describe('crafting layer order', () => {
  it('puts the action bar above the cauldron overlays', () => {
    // The bug: ui was 11, harmony 12, so the harmony rect took the clicks.
    expect(craftingLayer.ui).toBeGreaterThan(craftingLayer.harmony);
    expect(craftingLayer.ui).toBeGreaterThan(craftingLayer.completionMaterials);
  });

  it('keeps the harmony readout above the falling ingredients', () => {
    expect(craftingLayer.harmony).toBeGreaterThan(craftingLayer.completionMaterials);
  });

  it('keeps the cauldron overlays above the bars and the pot', () => {
    expect(craftingLayer.completionMaterials).toBeGreaterThan(craftingLayer.background);
  });

  it('keeps the settings buttons above the overlay art that overlaps them', () => {
    expect(craftingLayer.screenButtons).toBeGreaterThan(craftingLayer.ui);
  });

  /**
   * The tournament crowd stands in the right hand strip the action bar fills, and a
   * spectator's speech bubble rises off their head into it. The bubble was painted under
   * the bar and vanished behind the buttons. It is pointer-events-none, so unlike the
   * harmony rect above it can outrank the bar without taking any clicks.
   */
  it('puts the crowd chatter above the action bar but under the settings buttons', () => {
    expect(craftingLayer.crowdChatter).toBeGreaterThan(craftingLayer.ui);
    expect(craftingLayer.screenButtons).toBeGreaterThan(craftingLayer.crowdChatter);
  });
});
