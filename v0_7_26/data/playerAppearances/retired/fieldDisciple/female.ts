import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import reedDiscipleIdleAsset from '../../../../assets/player/current/female/variants/ReedDisciple/idle.png';
import reedDiscipleHitAsset from '../../../../assets/player/current/female/variants/ReedDisciple/hit.png';
import reedDiscipleSupportAsset from '../../../../assets/player/current/female/variants/ReedDisciple/support.png';
import reedDiscipleUtilityAsset from '../../../../assets/player/current/female/variants/ReedDisciple/utility.png';
import reedDiscipleAggressiveAsset from '../../../../assets/player/current/female/variants/ReedDisciple/aggressive.png';
import reedDiscipleOffensiveAsset from '../../../../assets/player/current/female/variants/ReedDisciple/offensive.png';
import reedDiscipleCraftingSupportAsset from '../../../../assets/player/current/female/variants/ReedDisciple/crafting-support.png';
import reedDiscipleCraftingStabilizeAsset from '../../../../assets/player/current/female/variants/ReedDisciple/crafting-stabilize.png';
import reedDiscipleCraftingRefineAsset from '../../../../assets/player/current/female/variants/ReedDisciple/crafting-refine.png';
import reedDiscipleCraftingFusionAsset from '../../../../assets/player/current/female/variants/ReedDisciple/crafting-fusion.png';
import reedDiscipleDefensiveAsset from '../../../../assets/player/current/female/variants/ReedDisciple/defensive.png';

// Pair: Field Disciple
// Art prompt: 1woman, 1girl, solo female character, only one person, 18 years old, xianxia outer disciple and field worker, short sturdy build, broad shoulders, deep brown skin, round face, thick dark-brown braid coiled into a low bun, determined frown, casual idle pose, hands on hips, sleeveless dusty-blue duanda work tunic over a wheat-gold cross-collar shirt, coarse brown hemp sash, loose cropped trousers, patched knees, cloth forearm wraps, cloth gaiters, straw sandals, visible hand stitching, soil stains
export const reedDisciple: PlayerAppearanceDefinition = {
  id: 'reed-disciple',
  name: 'Reed Disciple',
  gender: 'female',
  images: {
    title: 'Reed Disciple',
    idle: reedDiscipleIdleAsset,
    hit: reedDiscipleHitAsset,
    hitScale: 1.0681,
    support: reedDiscipleSupportAsset,
    defensive: reedDiscipleDefensiveAsset,
    utility: reedDiscipleUtilityAsset,
    offensive: reedDiscipleOffensiveAsset,
    aggressive: reedDiscipleAggressiveAsset,
    craftingSupport: reedDiscipleCraftingSupportAsset,
    craftingStabilize: reedDiscipleCraftingStabilizeAsset,
    craftingRefine: reedDiscipleCraftingRefineAsset,
    craftingFusion: reedDiscipleCraftingFusionAsset,
    variants: [],
  },
};
