import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import swordHeirIdleAsset from '../../../../assets/player/current/male/variants/SwordHeir/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/SwordHeir/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/SwordHeir/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/SwordHeir/idle-dual-cultivation-giving-pain.png';
import swordHeirHitAsset from '../../../../assets/player/current/male/variants/SwordHeir/hit.png';
import swordHeirSupportAsset from '../../../../assets/player/current/male/variants/SwordHeir/support.png';
import swordHeirDefensiveAsset from '../../../../assets/player/current/male/variants/SwordHeir/defensive.png';
import swordHeirUtilityAsset from '../../../../assets/player/current/male/variants/SwordHeir/utility.png';
import swordHeirOffensiveAsset from '../../../../assets/player/current/male/variants/SwordHeir/offensive.png';
import swordHeirCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/SwordHeir/crafting-stabilize.png';
import swordHeirAggressiveAsset from '../../../../assets/player/current/male/variants/SwordHeir/aggressive.png';
import swordHeirCraftingSupportAsset from '../../../../assets/player/current/male/variants/SwordHeir/crafting-support.png';
import swordHeirCraftingRefineAsset from '../../../../assets/player/current/male/variants/SwordHeir/crafting-refine.png';
import swordHeirCraftingFusionAsset from '../../../../assets/player/current/male/variants/SwordHeir/crafting-fusion.png';

// Pair: Sword-Bound
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia sword cultivator, tall slender build, warm golden-tan skin, angular face, narrow ice-blue eyes, long silver-grey hair in a high ponytail, pale steel guan, restrained arrogant half-smile, relaxed idle pose, weight resting on one leg, right hand resting loosely on the pommel of his sword, left hand tucked behind his back, long straight jian sheathed at his right hip, fitted ivory cross-collar inner robe, dark slate-purple sleeveless sword coat, short asymmetric pale-grey shoulder cape, narrow silver waist sash, steel-grey sword-shaped belt plaques, long divided purple coat panels, fitted charcoal trousers, pale-grey cloth boots, blue-grey sword tassel
export const swordHeir: PlayerAppearanceDefinition = {
  id: 'sword-heir',
  name: 'Sword Heir',
  gender: 'male',
  images: {
    title: 'Sword Heir',
    idle: swordHeirIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: swordHeirHitAsset,
    hitScale: 1.0655,
    support: swordHeirSupportAsset,
    defensive: swordHeirDefensiveAsset,
    utility: swordHeirUtilityAsset,
    offensive: swordHeirOffensiveAsset,
    aggressive: swordHeirAggressiveAsset,
    craftingSupport: swordHeirCraftingSupportAsset,
    craftingStabilize: swordHeirCraftingStabilizeAsset,
    craftingRefine: swordHeirCraftingRefineAsset,
    craftingFusion: swordHeirCraftingFusionAsset,
    variants: [],
  },
};
