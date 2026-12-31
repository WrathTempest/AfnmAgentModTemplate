/** Shared palette for the research vault. Pulled from the game's existing
 *  gold-on-dark vocabulary so the vault reads as part of the same UI rather
 *  than a new set of colours. */
export const RESEARCH_GOLD = '#d4b073';
export const RESEARCH_GOLD_DIM = 'rgba(212, 176, 115, 0.4)';
export const RESEARCH_GOLD_TEXT = '#f3e3b8';

/** The queue is one row of item-sized tiles, so it sits at the same scale and
 *  in the same bevelled frames as the material row below it. */
export const TILE_SIZE = 75;

/** A hidden result: the Research Log's unknown-recipe box, with the result's
 *  own outline masked into it instead of a question mark. */
export const HIDDEN_TILE_FILL = 'rgb(50,50,50)';
export const HIDDEN_TILE_SHAPE = 'rgb(24,24,24)';

/** A result that is uncovered and waiting to be unveiled. */
export const READY_TILE_FILL =
  'radial-gradient(circle at 50% 35%, #6d4b0f 0%, #33220a 65%, #1a1204 100%)';
export const READY_TILE_SHAPE = '#241804';

/** Drag types moved around the vault. */
export const RESEARCH_QUEUE_DRAG_TYPE = 'ResearchQueueEntry';
export const RESEARCH_MATERIAL_DRAG_TYPE = 'ResearchMaterial';
