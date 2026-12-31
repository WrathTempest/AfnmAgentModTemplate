/**
 * Stacking order for the crafting screen's top level layers.
 *
 * The cauldron overlays (the harmony frame and the ingredients arcing into the
 * pot) are anchored to the cauldron's measured bounds, and those bounds run
 * down over the top rows of the action bar. Anything painted above the action
 * bar there also wins the hit test, so the buttons underneath stop responding
 * to clicks. The action bar is the only thing the player drives a craft with,
 * so it sits above every interactive crafting layer and nothing that takes a
 * click may be added on top of it. `craftingLayers.test.ts` pins that order.
 */
export interface CraftingLayers {
  background: number;
  completionMaterials: number;
  harmony: number;
  ui: number;
  crowdChatter: number;
  screenButtons: number;
}

export const craftingLayer: CraftingLayers = {
  /** Progress bars, condition readout and the cauldron itself. */
  background: 1,
  /** Ingredients arcing into the cauldron on craft completion. */
  completionMaterials: 11,
  /** Harmony frame and its readouts, above the ingredients so falling
   *  materials cannot hide the feedback the player is tracking. */
  harmony: 12,
  /** Player facing overlay: recipe, buffs, qi pool, avatar and the action bar. */
  ui: 13,
  /** Tournament crowd speech bubbles. The stands stand behind the whole screen,
   *  but a bubble rises off a spectator's head into the rows of the action bar
   *  standing in front of them, so the bubbles alone are painted over it. The
   *  crowd is pointer-events-none end to end, so nothing here can take a click
   *  off a button. */
  crowdChatter: 14,
  /** Settings, stats and log buttons, above the overlay's avatar art. */
  screenButtons: 15,
};
