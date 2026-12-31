import type { ReactNode } from 'react';
import type { Translatable } from './translatable';

// All sources are emitters with one of four power levels.
export type FormationSourcePower = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type FormationSourceId = `source${FormationSourcePower}`;

// The named channelling shards (output + inputs). Player-placeable. Ids
// describe the topology, not lore: e.g. `splitTwo` cleaves one input into
// two outputs at half strength each.
export type FormationChannelingNodeId =
  | 'multiplyForward'
  | 'turnRight'
  | 'turnLeft'
  | 'splitTwo'
  | 'splitThree'
  | 'mergeTo5'
  | 'mergeOpposite'
  | 'mergeThree'
  | 'pivotHalve'
  | 'crossHalve'
  | 'crossEnhance'
  | 'flatSplit'
  | 'forkRight'
  | 'forkLeft'
  | 'enhanceRight'
  | 'enhanceLeft'
  | 'enhanceExcessRight'
  | 'enhanceExcessLeft'
  | 'flatForward'
  | 'flatForwardHigh'
  | 'mergeCornerRight'
  | 'mergeCornerLeft'
  | 'splitTwoFull'
  | 'forkAsymmetricRight'
  | 'forkAsymmetricLeft'
  | 'addOne'
  | 'addTwo';

// Inert wall (no inputs, no output).
export type FormationBlockerId = 'blocker';

export type FormationPortalColour =
  | 'Vermillion' | 'Azure' | 'Jade' | 'Violet' | 'Golden'
  | 'Silver' | 'Obsidian' | 'Ember' | 'Teal';
export type FormationPortalNodeId = `portal${'Entrance' | 'Exit'}${FormationPortalColour}`;

// A formation node, the in-game equivalent of an inscribed junction in the
// channel layout. Structurally compatible with BeamGridNode (see
// src/util/beamGrid/simulateBeamGrid.ts) so it can be fed directly into the
// shared beam-grid simulator.
//
// Role is computed from structure (see getNodeRole in formationNodes.tsx):
//   output only          -> source (locked, pre-placed)
//   output + inputs      -> node (channeling shard, player pool)
//   inputs only          -> glyph (absorber, player pool / pre-placed)
export interface FormationNode {
  id: FormationNodeId;
  displayName: Translatable;
  description: Translatable;
  /** Single character used to reference this node in ASCII puzzle layouts
   *  (see formationPuzzleFromAscii). Must be unique across the registry.
   *  Reserved: '.' (empty cell) and ' ' (off-grid). */
  gridSymbol: string;
  /** SVG inner body, rendered by FormationSymbol on a 0..100 viewBox.
   *  Authored canonically (top of symbol = up). Grid rotation handles the
   *  physical orientation. */
  renderer: ReactNode;
  inputs?: {
    left?: number;
    right?: number;
    bottom?: number;
    top?: number;
  };
  anyInputSuffices?: boolean;
  output?: {
    mode: 'flat' | 'multiply' | 'add';
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
  portal?: {
    type: 'entrance' | 'exit';
    /** Fixed pairing for formation nodes. Pillar shards use their item variant instead. */
    channel?: number;
  };
  complexity:
    | 'basicRouting'
    | 'basicEnhance'
    | 'advancedRouting'
    | 'advancedEnhance'
    | 'overpowered'
    | 'special';
  custom?: boolean;
}

export interface FormationPuzzleCell {
  id: string;
  x: number;
  y: number;
}

export interface FormationPuzzlePlacement {
  nodeId: FormationNodeId;
  x: number;
  y: number;
  rotation: number;
  locked?: boolean;
}

// A named, saved formation layout: the player's non-locked node placements for a
// single puzzle, kept so they can switch back to an earlier solution or share it
// as a file. Every layout is scoped to one puzzle by `flagPrefix`; because each
// puzzle has its own fixed grid and pool, a layout from another puzzle would land
// nodes on cells that don't exist or draw from a different pool. `flagPrefix` filters
// the switch list and validates file imports.
export interface SavedFormationLayout {
  id: string;
  name: string;
  /** When true the name is regenerated from the placed nodes on every edit. Cleared
   *  once the player types a custom name. */
  autoName?: boolean;
  /** Non-locked node placements in absolute grid coordinates. `nodeId` is a plain
   *  string (a `FormationNodeId` at authoring time) matching the runtime placement. */
  placements: { nodeId: string; x: number; y: number; rotation: number }[];
  flagPrefix: string;
}

// Absorbers come in three flavours, each at one of nine thresholds:
//   absorberAllN        -- accepts N power from ANY single side
//   absorberOneN        -- accepts N power from ONE side only (canonical: top).
//                          Puzzle author rotates the placement to choose which
//                          physical side that ends up being (rotation 0=top,
//                          1=right, 2=bottom, 3=left).
//   absorberEach{S}N    -- requires N power on EVERY defined side, where {S}
//                          is a sorted string of side letters (T=top,
//                          B=bottom, L=left, R=right) listing which sides are
//                          open. The bare `absorberEachN` is the all-four
//                          case ({S} = 'TBLR'). Awakens only when each open
//                          meridian has received its threshold.
//   absorberEach{S}{Ns} -- as above, but each open side has its own threshold
//                          digit. The digits in {Ns} appear in the same order
//                          as the side letters in {S}, e.g. `absorberEachLR68`
//                          binds L to threshold 6 and R to threshold 8.
export type FormationAbsorberMode = 'All' | 'One' | 'Each';

export type FormationAbsorberThreshold = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

// custom glyph Ids that MUST be unique. Used to display the node, its sides, and its image
export type CustomGlyphId =
  | 'customSidesTLR266'
  | 'customSidesTB44'
  | 'customSidesLRB448'
  | 'customSidesLTRB3456'
  | 'customSidesLTRB4499'
  | 'customSidesLR34'
  | 'customSidesTB78';

// `e` is the prefix for 'Each' reused as it uses each functionality for inputs
// all-four-sides Each glyph; `eT`, `eTB`, etc. determines the open sides.
// Per-side thresholds: `eLR68` -> L=6, R=8.
export type CustomGlyphSymbol =
  | 'eTLR266'
  | 'eTB44'
  | 'eLRB448'
  | 'eLTRB3456'
  | 'eLTRB4499'
  | 'eLR34'
  | 'eTB78';

export type FormationGlyphId =
  | `absorberAll${FormationAbsorberThreshold}`
  | `absorberOne${FormationAbsorberThreshold}`
  | `absorberEach${FormationAbsorberThreshold}`
  | CustomGlyphId;

// Grid symbol used in puzzle layouts and win conditions.
export type FormationGlyphSymbol =
  | `a${FormationAbsorberThreshold}`
  | `o${FormationAbsorberThreshold}`
  | `e${FormationAbsorberThreshold}`
  | CustomGlyphSymbol;

// Union of every id that may appear in the formation node registry. New
// nodes MUST add their id to one of the contributing aliases above, so the
// type checker can verify puzzle and pool definitions.
export type FormationNodeId =
  | FormationSourceId
  | FormationChannelingNodeId
  | FormationBlockerId
  | FormationPortalNodeId
  | FormationGlyphId;

// Win condition: the puzzle is solved when at least `minActivated` glyphs of
// the given grid symbol are activated (each receiving any non-zero power).
// Use the glyph's grid symbol (e.g. 'a3', 'o5') not its node id.
export interface FormationWinCondition {
  glyph: FormationGlyphSymbol;
  minActivated: number;
}

// Inline puzzle definition carried by a FormationPuzzleStep.
export interface FormationPuzzleDefinition {
  cells: FormationPuzzleCell[];
  prePlaced: FormationPuzzlePlacement[];
  pool: {
    nodes: { nodeId: FormationNodeId; count: number }[];
    glyphs: { nodeId: FormationGlyphId; count: number }[];
  };
  winCondition: FormationWinCondition[];
}
