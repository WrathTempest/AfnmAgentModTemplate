import { TokenItem } from '../../../types';
import { RecipeHarmonyType } from '../../../types/crafting';

import icon from '../../../assets/item/tokens/formationToken.png';

/**
 * The node glyphs of the Vault of Infinite Reflections. Each is inscribed by a
 * sublime craft in one harmony, and once set into the vault's circuit it never
 * leaves it, so these never enter the player's inventory. They are registered
 * as items so the craft screens can show what is being made.
 */
export const researchGlyphItems: Record<RecipeHarmonyType, TokenItem> = {
  returningCycle: {
    kind: 'token',
    name: 'Returning Cycle Glyph',
    description:
      'A coiled channel is cut into this copper plate, with ten evenly spaced measure marks leading into a deep reservoir node. A stabilising glyph bridges the reservoir back to the channel mouth, and the copper around it is polished smooth from repeated handling.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  formless: {
    kind: 'token',
    name: 'Formless Glyph',
    description:
      'A palm of grey jade with the glyph cut freehand in one sitting. Turn it under a lamp and the strokes throw light at angles that change as it moves, so each reading of the plate puts the deepest cut somewhere new. Carvers who work this way stack the failed plates beside the bench, and the stack always stands higher than a visitor expects.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  forge: {
    kind: 'token',
    name: 'Forge Glyph',
    description:
      'Punched into a slab of black iron with hammer and chisel, the metal standing proud around each blow where it was driven aside. The plate holds the smell of quench oil, and its underside carries the ring marks of the anvil it was worked against. A smith inscribing one judges the depth by the pitch of the strike rather than by looking.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  alchemical: {
    kind: 'token',
    name: 'Alchemical Glyph',
    description:
      'Bitten into copper by a reagent paste left to work overnight, which leaves every channel rounded at the bottom where the liquid pooled. Green bloom creeps in from the plate edges and has to be wiped back with vinegar each season. Every vault guards its own paste recipe, and the channels of two vaults never quite match.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  inscription: {
    kind: 'token',
    name: 'Pattern Glyph',
    description:
      'Ruled onto white stone with a straightedge and brass compasses, each junction meeting at an angle a student can measure and repeat. The channels run shallow and even end to end, cut in four passes with progressively finer blades. Copies circulate between vaults, and a careful copy trades for as much as the plate it was taken from.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  resonance: {
    kind: 'token',
    name: 'Resonance Glyph',
    description:
      'A disc of bell bronze with the glyph cut around its rim, thin enough to flex under thumb pressure. Struck on the edge it holds a note for a long count, and the carver files the channel deeper until the note sits where they want it. Vault stewards test the pitch by ear each year and file again as the metal ages.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  enhancingEcho: {
    kind: 'token',
    name: 'Echo Glyph',
    description:
      'Cut into layered slate, the glyph repeating down through four laminations at each smaller scale, the deepest so fine it reads as a smudge until the plate is tilted. Splitting the slate to reach the lower layers ruins most attempts, and the plates that survive carry hairline cracks along one edge. The ruined halves go back onto the bench as practice stock.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  eccentricDecree: {
    kind: 'token',
    name: 'Decree Glyph',
    description:
      'Cut into red sandstone with every stroke running against the grain, so the channel walls crumble as the work proceeds and each one is sealed with lacquer behind the chisel. Read from one face the glyph gives one instruction, and read from the other it gives another. Carvers of these keep a private notation, and a season of study buys the reading of a single plate from another hand.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
  captivatingCadence: {
    kind: 'token',
    name: 'Cadence Glyph',
    description:
      'Painted onto silk stretched over a softwood frame, the brushwork laid down in long single strokes that never retrace themselves. Two strokes of the same length or angle sit on different parts of the plate by design, the painter working the design aloud as they go to keep the rhythm. Once the silk dries the strokes are fixed and any added line shows as a pale blur, so the plate is read in one careful pass.',
    icon,
    stacks: 1,
    rarity: 'transcendent',
    realm: 'any',
  },
};

export const researchGlyphItemList: TokenItem[] = Object.values(researchGlyphItems);
