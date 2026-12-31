import type { RealTechniqueElement, TechniqueElement } from './element';
import type { TechniqueEffectKind } from './techniqueEffectKind';
import type { CombatSoundPalette } from './combatAudio';

export type VfxModifier =
  | { kind: 'echo' }
  | { kind: 'material'; sprite: VfxSprite; alpha?: number; position?: 'edge' | 'core' };

/** Authored presentation only. Counters are copied from the resolved buff, never evaluated here. */
export interface VfxBuffState {
  layers: VfxIdentityLayer[];
  anchor?: 'body' | 'object' | 'sky' | 'weapon' | 'head';
  /** Anchor to an equipped object's art rather than following the owner's body. */
  item?: string;
  itemRequired?: boolean;
  progress?: { key: string; maximum: number; maximumKey?: string };
  stage?: { key: string; maximum: number };
  active?: { key: string; minimum: number };
  modifier?: VfxModifier;
  expiry?: VfxSprite;
}

/** Default selection rules. School combinations are unordered and match the complete type set. */
export interface VfxMapping {
  type: 'origin' | TechniqueElement | RealTechniqueElement[];
  noneType?: string;
  effect?: TechniqueEffectKind | TechniqueEffectKind[];
  /** Optional refinement using exact resource names referenced by the effects or their scaling. */
  resources?: string[];
}

/** Asset URLs can be imported game assets, mod asset URLs, or data URLs. */
export interface VfxSprite {
  name: string;
  image: string;
  /** Optional compositing override. Transparent sprite artwork uses source-over by default. */
  blend?: GlobalCompositeOperation;
  kind: 'beam' | 'ground' | 'spray' | 'projectile' | 'sweep' | 'burst' | 'aura';
  columns: number;
  rows: number;
  frames: number;
  /** A single crop and pivot shared by every frame, in source-cell pixels. */
  content?: { x: number; y: number; width: number; height: number };
  pivot?: { x: number; y: number };
  core?: { y: number; height: number };
  /** Register the painted beam core and blend its loop before compositing. */
  registerBeam?: boolean;
  alignFrames?: {
    alphaThreshold: number;
    rowDensity: number;
    contentWidth: number;
    padding: number;
  };
  orientation?: number;
  visualScale?: number;
  framesPerSecond?: number;
  clock?: 'battle' | 'real';
  movement?: VfxProjectileMovement;
  trail?: VfxSprite;
}

/** Movement is independent of the asset name and school. Distances use a 90px actor. */
export interface VfxProjectileMovement {
  acceleration: number;
  power: number;
  spread: number;
  flutter: number;
  flutterSpeed: number;
  size: number;
  sizePerStrength: number;
  countMultiplier: number;
  minimumCount?: number;
  fragmentUseTrail?: boolean;
  spin?: number;
  spinVariance?: number;
  indexRotation?: number;
  tumble?: number;
  swayRotation?: number;
  trailWidth?: number;
  fragmentSize?: number;
  fragmentHeight?: number;
  fragmentGravity?: number;
  fragmentCount?: number;
  impact?: boolean;
}

export type VfxDelivery =
  | 'beam'
  | 'lightning'
  | 'lightning-bolt'
  | 'ground-chain'
  | 'spray'
  | 'arc-volley'
  | 'rain'
  | 'orbit-dive'
  | 'converge'
  | 'drain'
  | 'sweep'
  | 'crescent'
  | 'contact'
  | 'impact'
  | 'binding'
  | 'field'
  | 'support';
export interface VfxLightning {
  jitter: number;
  segmentLength: number;
  branches: number;
  branchLength: number;
  duration: number;
  glowColour?: string;
  glowBlur?: number;
}

export interface VfxScalar {
  base: number;
  perStrength?: number;
}
/** Opt-in light emission for luminous artwork. Ordinary painted effects emit no light. */
export interface VfxLight {
  colour: string;
  intensity?: number;
}
export interface VfxAction {
  name: string;
  lighting?: VfxLight;
  /** Override inherited sound art, or explicitly silence this release. */
  audio?: CombatSoundPalette | false;
  delivery: VfxDelivery;
  material?: VfxSprite;
  trail?: VfxSprite;
  /** Independent painted release/contact art, never borrowed from a support effect. */
  impact: VfxSprite;
  /** Use the piercing burst without the kinetic strike's shared rings and sparks. */
  impactPattern?: 'piercing';
  /** Authored release acceleration and local recipient recoil, independent of simulation. */
  punch?: {
    launchPower: number;
    recoil: number;
    impactDuration?: number;
    impactLimit?: number;
  };
  charge: number | VfxScalar;
  travel: number | VfxScalar;
  hold: number | VfxScalar;
  duration: number | VfxScalar;
  width: number | VfxScalar;
  count: number | VfxScalar;
  /** Local burst width, sweep width, ground/field height, or binding envelope. Projectile dimensions belong to the material's movement. */
  size?: number | VfxScalar;
  /** Optional full contact burst after a ranged release reaches its recipient. */
  impactSize?: number | VfxScalar;
  formation?: number;
  /** The strength this variant best suits. Sampling favours nearby values. */
  strength?: number;
  weight?: number;
  purpose?: 'damage' | 'control' | 'leech' | 'multiple';
  lightning?: VfxLightning;
  /** Named reusable choreography, independent of technique names or simulation rules. */
  sequence?: {
    kind:
      | 'sprite-sequence'
      | 'celestial-beam'
      | 'blade-gate'
      | 'fragment-cannon'
      | 'tribulation'
      | 'rift'
      | 'claw'
      | 'helix'
      | 'eclipse'
      | 'engulf'
      | 'meteor'
      | 'kinetic-strike'
      | 'implosion'
      | 'compression'
      | 'lens'
      | 'lance'
      | 'star'
      | 'tornado'
      | 'annihilation'
      | 'cyclone'
      | 'weave'
      | 'scythe'
      | 'sonic'
      | 'hammer'
      | 'pinpoint'
      | 'coalesce'
      | 'deathmark'
      | 'windwall'
      | 'whip'
      | 'lotus';
    /** Authored edge-light colour for this attack's moving geometry. */
    colour?: string;
    beamStyle?: 'sun' | 'moon' | 'eclipse' | 'harmonic';
    sprite?: VfxSprite;
    secondary?: VfxSprite;
    layers?: { sprite: VfxSprite; resource: string }[];
    /** Real executed hits supply the repeated contacts, rather than visual potency. */
    repeatHits?: boolean;
  };
  /** Source actual displayed objects, including objects consumed by this action. */
  origins?: {
    buffType?: string;
    resource?: string;
    launch?: boolean;
    branch?: boolean;
    /** Representative launch points per resource, sampled across its actual displayed population. */
    copies?: number;
  };
}

export interface VfxIdentityLayer {
  sprite: VfxSprite;
  /** Additive or screen blending supports painted luminous VFX authored on black. */
  blend?: GlobalCompositeOperation;
  layer: 'front' | 'back';
  x: number;
  y: number;
  width: number;
  height: number;
  alpha?: number;
  angle?: number;
  sway?: number;
  /** Continuous rotation in radians per second, independent of combat playback speed. */
  rotationSpeed?: number;
  drift?: number;
  speed?: number;
  phase?: number;
  frame?: number;
  loop?: boolean;
  scale?: number;
  frameDurations?: number[];
  blendDuration?: number;
}
export interface VfxIdentity {
  name: string;
  lighting?: VfxLight;
  layers: VfxIdentityLayer[];
  outline?: { colour: string; thickness: number; alpha: number };
  body?: { sprite: VfxSprite; alpha: number; blend?: GlobalCompositeOperation };
  ribbons?: {
    sprite: VfxSprite;
    count: number;
    radius: number;
    height: number;
    width: number;
    alpha: number;
    speed: number;
    waves: number;
  };
  particles?: {
    sprites: VfxSprite[];
    count: number;
    width: number;
    height: number;
    speed: number;
    size: number;
    alpha: number;
  };
}

/** A reusable visual vocabulary, selected through mappings or an explicit content override. */
export interface TechniqueVfx {
  name: string;
  priority?: 'featured' | 'signature';
  audio?: CombatSoundPalette | false;
  mappings?: VfxMapping[];
  attack: VfxAction[];
  support: VfxAction[];
  identity?: VfxIdentity;
}

/** Coordinates supplied by either the duel screen or a group battle. */
export interface VfxCast {
  /** The battlefield already composited the painted roots beneath the fighters. */
  groundDrawn?: boolean;
  /** Local forward and perpendicular offsets of the two cannon muzzles. */
  cannonMuzzles?: { forward: number; side: number; spacing: number };
  /** An owned weapon supplies the flight. Render only the contact artwork. */
  impactOnly?: boolean;
  id: number;
  modifiers?: readonly VfxModifier[];
  resources?: Readonly<Record<string, number>>;
  /** Several owned objects share one authored contact animation. */
  contact?: boolean;
  /** Explicit identity when different actors can occupy the same point. Otherwise inferred from coordinates. */
  recipient?: 'self' | 'other';
  x: number;
  y: number;
  tx: number;
  ty: number;
  sourceSize?: number;
  targetSize?: number;
  /** Maximum full beam thickness in local drawing units, based on the source's visible height. */
  beamHeight?: number;
  /** Size and spread of source-to-target connections. Local impacts and support keep the scene's base scale. */
  projectileScale?: number;
  /** Visible height of a launched owned object, in local effect coordinates. */
  ownedProjectileSize?: number;
  /** Fraction of airborne payloads and contact fragments to retain. Their dimensions and timing stay unchanged. */
  projectileDensity?: number;
  targets?: readonly { x: number; y: number; size?: number }[];
}
