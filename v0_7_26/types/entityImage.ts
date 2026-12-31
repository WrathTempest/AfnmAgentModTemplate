import type { PlayerDualCultivationArtOverride } from './dualCultivation';

/**
 * Unified image system for every combat-capable entity (players, figments,
 * lifeforms, enemies). One entity's full imagery is an `EntityImage`: a base
 * `ImagePack` plus any number of conditional variant packs. At render time the
 * active pack is resolved against the entity's live variables (see
 * `resolveImagePack`), which also auto-expands every empty slot from the
 * slots that are present.
 */

/** Pixel translation applied to a pose's art when rendered. */
export interface ImageOffset {
  x: number;
  y: number;
}

/**
 * One set of image slots for an entity. Every slot is a final, renderable URL
 * (asset import, mod:// URL, or customimg:// / data: URL). All slots are
 * optional: `resolveImagePack` fills the gaps from the slots that are present.
 *
 * Each rendered pose also accepts an optional `<slot>Scale` and `<slot>Offset`
 * (flat fields, not a nested object) that size and nudge that pose's art. These
 * are almost always uniform per entity, so they are usually left unset and
 * supplied once at the entity root; set them per slot only when a specific
 * pose's art needs different framing (e.g. a larger lunge frame).
 */
export interface ImagePack {
  /** Mirror every pose in this pack horizontally. */
  flipX?: boolean;
  dualCultivationImageOverrides?: PlayerDualCultivationArtOverride[];
  /**
   * Human-readable label shown in the variants editor. Optional; when empty
   * the editor falls back to the variant's position ("Variant 2"). Has no
   * effect on resolution, purely a UI affordance.
   */
  title?: string;
  /**
   * Expression evaluated against the entity's variables. The first variant
   * whose condition is non-zero (or empty) wins. Ignored on the base pack.
   */
  condition?: string;
  /** Idle / portrait pose, shown in most UI contexts and as the combat default. */
  idle?: string;
  idleScale?: number;
  idleOffset?: ImageOffset;
  /** Shown when the entity is hit. */
  hit?: string;
  hitScale?: number;
  hitOffset?: ImageOffset;
  /** Shown while using a support-priority technique. */
  support?: string;
  supportScale?: number;
  supportOffset?: ImageOffset;
  /** Shown while using a defensive-priority technique. */
  defensive?: string;
  defensiveScale?: number;
  defensiveOffset?: ImageOffset;
  /** Shown while using a utility-priority technique. */
  utility?: string;
  utilityScale?: number;
  utilityOffset?: ImageOffset;
  /** Shown while using an offensive-priority technique. */
  offensive?: string;
  offensiveScale?: number;
  offensiveOffset?: ImageOffset;
  /** Shown while using an aggressive-priority technique. */
  aggressive?: string;
  aggressiveScale?: number;
  aggressiveOffset?: ImageOffset;
  /** Crafting station: support technique. */
  craftingSupport?: string;
  /** Crafting station: stabilize technique. */
  craftingStabilize?: string;
  /** Crafting station: refine technique. */
  craftingRefine?: string;
  /** Crafting station: fusion technique. */
  craftingFusion?: string;
  dualCultivationIdle?: string;
  dualCultivationSatisfaction?: string;
  dualCultivationPain?: string;
}

/** The set of image slot names an `ImagePack` can carry. */
export type AnimationType =
  | 'idle'
  | 'hit'
  | 'support'
  | 'defensive'
  | 'utility'
  | 'offensive'
  | 'aggressive'
  | 'craftingSupport'
  | 'craftingStabilize'
  | 'craftingRefine'
  | 'craftingFusion'
  | 'dualCultivationIdle'
  | 'dualCultivationSatisfaction'
  | 'dualCultivationPain';

/**
 * The complete imagery for one entity: the base image slots inline, plus
 * prioritized conditional `variants`. Variants are checked top to bottom; the
 * first whose `condition` evaluates non-zero (or is empty) overrides the base
 * slots for that render. This is the same flat shape uploaded custom-image
 * packages already use, so it persists without migration.
 */
export interface EntityImage extends ImagePack {
  variants?: ImagePack[];
}

/**
 * A fully-expanded pack: every render slot is guaranteed present. This is what
 * `resolveImagePack` returns and what callers map onto their entity's image
 * fields.
 */
export interface ResolvedImagePack {
  dualCultivationImageOverrides?: PlayerDualCultivationArtOverride[];
  flipX?: boolean;
  idle: string;
  idleScale: number;
  idleOffset?: ImageOffset;
  hit: string;
  hitScale: number;
  hitOffset?: ImageOffset;
  support: string;
  supportScale: number;
  supportOffset?: ImageOffset;
  defensive: string;
  defensiveScale: number;
  defensiveOffset?: ImageOffset;
  utility: string;
  utilityScale: number;
  utilityOffset?: ImageOffset;
  offensive: string;
  offensiveScale: number;
  offensiveOffset?: ImageOffset;
  aggressive: string;
  aggressiveScale: number;
  aggressiveOffset?: ImageOffset;
  craftingSupport: string;
  craftingStabilize: string;
  craftingRefine: string;
  craftingFusion: string;
}

export type CustomPortraitFrame = Pick<ResolvedImagePack, 'idleScale' | 'idleOffset' | 'flipX'>;
