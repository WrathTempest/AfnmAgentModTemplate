/**
 * Whether this buff should be hidden from a buff row, surfacing only in the
 * expanded effects panel.
 *
 * Detection is explicit: the buff definition declares this with
 * `deweight: true`. Mark every buff that the player doesn't need to see during
 * a fight (or a craft) here. Passive mastery markers, item markers that get
 * refreshed every round, and similar. The row is space-constrained, so these
 * should be the first to spill into the expand list.
 *
 * Typed structurally (not against a concrete buff type) so both combat `Buff`s
 * and `CraftingBuff`s can share the one detection rule.
 */
export const isDeweightedBuff = (buff: { deweight?: boolean }): boolean => buff.deweight === true;