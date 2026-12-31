import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import clayDiscipleIdleAsset from '../../../../assets/player/current/male/variants/ClayDisciple/idle.png';
import clayDiscipleHitAsset from '../../../../assets/player/current/male/variants/ClayDisciple/hit.png';
import clayDiscipleSupportAsset from '../../../../assets/player/current/male/variants/ClayDisciple/support.png';
import clayDiscipleDefensiveAsset from '../../../../assets/player/current/male/variants/ClayDisciple/defensive.png';
import clayDiscipleUtilityAsset from '../../../../assets/player/current/male/variants/ClayDisciple/utility.png';
import clayDiscipleAggressiveAsset from '../../../../assets/player/current/male/variants/ClayDisciple/aggressive.png';
import clayDiscipleOffensiveAsset from '../../../../assets/player/current/male/variants/ClayDisciple/offensive.png';
import clayDiscipleCraftingSupportAsset from '../../../../assets/player/current/male/variants/ClayDisciple/crafting-support.png';
import clayDiscipleCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/ClayDisciple/crafting-stabilize.png';
import clayDiscipleCraftingFusionAsset from '../../../../assets/player/current/male/variants/ClayDisciple/crafting-fusion.png';
import clayDiscipleCraftingRefineAsset from '../../../../assets/player/current/male/variants/ClayDisciple/crafting-refine.png';

// Pair: Field Disciple
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia outer disciple and field worker, short stocky build, medium warm skin with a visibly sun-darkened face and forearms, round face, cropped black hair tied in a small topknot, broad easy grin, relaxed idle pose, thumbs hooked into his rope belt, sleeveless ochre duanda work tunic over a moss-green cross-collar shirt, coarse hemp sash, loose cropped trousers, patched knees, cloth forearm wraps, cloth gaiters, straw sandals, visible hand stitching, grass stains
export const clayDisciple: PlayerAppearanceDefinition = {
  id: 'clay-disciple',
  name: 'Clay Disciple',
  gender: 'male',
  images: {
    title: 'Clay Disciple',
    idle: clayDiscipleIdleAsset,
    hit: clayDiscipleHitAsset,
    hitScale: 1.072,
    support: clayDiscipleSupportAsset,
    defensive: clayDiscipleDefensiveAsset,
    utility: clayDiscipleUtilityAsset,
    offensive: clayDiscipleOffensiveAsset,
    offensiveScale: 1.0766,
    aggressive: clayDiscipleAggressiveAsset,
    craftingSupport: clayDiscipleCraftingSupportAsset,
    craftingStabilize: clayDiscipleCraftingStabilizeAsset,
    craftingRefine: clayDiscipleCraftingRefineAsset,
    craftingFusion: clayDiscipleCraftingFusionAsset,
    variants: [],
  },
};
