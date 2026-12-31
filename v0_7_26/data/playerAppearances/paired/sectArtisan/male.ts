import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import inkStudentIdleAsset from '../../../../assets/player/current/male/variants/InkStudent/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/InkStudent/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/InkStudent/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/InkStudent/idle-dual-cultivation-giving-pain.png';
import inkStudentHitAsset from '../../../../assets/player/current/male/variants/InkStudent/hit.png';
import inkStudentSupportAsset from '../../../../assets/player/current/male/variants/InkStudent/support.png';
import inkStudentDefensiveAsset from '../../../../assets/player/current/male/variants/InkStudent/defensive.png';
import inkStudentUtilityAsset from '../../../../assets/player/current/male/variants/InkStudent/utility.png';
import inkStudentAggressiveAsset from '../../../../assets/player/current/male/variants/InkStudent/aggressive.png';
import inkStudentOffensiveAsset from '../../../../assets/player/current/male/variants/InkStudent/offensive.png';
import inkStudentCraftingSupportAsset from '../../../../assets/player/current/male/variants/InkStudent/crafting-support.png';
import inkStudentCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/InkStudent/crafting-stabilize.png';
import inkStudentCraftingRefineAsset from '../../../../assets/player/current/male/variants/InkStudent/crafting-refine.png';
import inkStudentCraftingFusionAsset from '../../../../assets/player/current/male/variants/InkStudent/crafting-fusion.png';

// Pair: Sect Artisan
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia formation scribe apprentice, slender build, pale skin, soft features, ink-black hair tied in a low ponytail with a plain wooden hairpin, concentrated squint, slightly hunched idle pose, one hand resting near his tool sash, short muted blue-grey cross-collar work robe over a cream inner robe, narrow sleeves rolled to the elbows, indigo cloth apron tied at the waist, stone-grey trousers, ink-stained fingers, bamboo brush case, seal knives and folded yellow talisman papers hanging from the sash, soft brown cloth shoes
export const inkStudent: PlayerAppearanceDefinition = {
  id: 'ink-student',
  name: 'Ink Student',
  gender: 'male',
  images: {
    title: 'Ink Student',
    idle: inkStudentIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: inkStudentHitAsset,
    support: inkStudentSupportAsset,
    defensive: inkStudentDefensiveAsset,
    defensiveScale: 1.0568,
    utility: inkStudentUtilityAsset,
    offensive: inkStudentOffensiveAsset,
    aggressive: inkStudentAggressiveAsset,
    aggressiveScale: 1.1028,
    craftingSupport: inkStudentCraftingSupportAsset,
    craftingStabilize: inkStudentCraftingStabilizeAsset,
    craftingRefine: inkStudentCraftingRefineAsset,
    craftingFusion: inkStudentCraftingFusionAsset,
    variants: [],
  },
};
