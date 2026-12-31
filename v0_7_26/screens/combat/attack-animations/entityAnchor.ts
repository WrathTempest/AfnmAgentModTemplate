// Attack and impact VFX aim at a combatant's on-screen box, which is measured as
// a fixed square (the #avatar box in AvatarComponent). The visible character sits
// in the upper portion of that box while the lower portion is empty ground /
// base-plate space, so the box's geometric centre (height * 0.5) lands around the
// feet rather than on the body. Anchor a little higher so hits land on the torso.
//
// This is the single knob for the vertical hit point: raise it toward 0.5 to move
// hits down toward the feet, lower it toward 0 to move them up toward the head.
export const ENTITY_ANCHOR_Y_RATIO = 0.4;

// The point on an entity's box that attacks originate from and land on.
export const entityAnchor = (rect: DOMRect): { x: number; y: number } => ({
  x: rect.left + rect.width / 2,
  y: rect.top + rect.height * ENTITY_ANCHOR_Y_RATIO,
});
