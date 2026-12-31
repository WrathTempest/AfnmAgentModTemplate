import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import ironOxIdleAsset from '../../../../assets/player/current/male/variants/IronOx/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/IronOx/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/IronOx/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/IronOx/idle-dual-cultivation-giving-pain.png';
import ironOxHitAsset from '../../../../assets/player/current/male/variants/IronOx/hit.png';
import ironOxSupportAsset from '../../../../assets/player/current/male/variants/IronOx/support.png';
import ironOxDefensiveAsset from '../../../../assets/player/current/male/variants/IronOx/defensive.png';
import ironOxUtilityAsset from '../../../../assets/player/current/male/variants/IronOx/utility.png';
import ironOxAggressiveAsset from '../../../../assets/player/current/male/variants/IronOx/aggressive.png';
import ironOxOffensiveAsset from '../../../../assets/player/current/male/variants/IronOx/offensive.png';
import ironOxCraftingSupportAsset from '../../../../assets/player/current/male/variants/IronOx/crafting-support.png';
import ironOxCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/IronOx/crafting-stabilize.png';
import ironOxCraftingRefineAsset from '../../../../assets/player/current/male/variants/IronOx/crafting-refine.png';
import ironOxCraftingFusionAsset from '../../../../assets/player/current/male/variants/IronOx/crafting-fusion.png';

// Pair: Martial Powerhouse
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia fist disciple, very tall heavily muscular build, broad shoulders, dark brown skin, shaved sides, short deep-chestnut topknot, broken nose, stern scowl, relaxed idle pose, shoulders loose, hands open, sleeveless iron-grey cross-collar duanda, sand-coloured wide-legged martial trousers, broad ochre woven waist sash, thick brown cloth hand wraps, iron-grey lamellar shoulder guards tied with tan cord, scarred knuckles, brown cloth boots with wrapped ankles
export const ironOx: PlayerAppearanceDefinition = {
  id: 'iron-ox',
  name: 'Iron Ox',
  gender: 'male',
  images: {
    title: 'Iron Ox',
    idle: ironOxIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: ironOxHitAsset,
    hitScale: 1.0622,
    support: ironOxSupportAsset,
    defensive: ironOxDefensiveAsset,
    utility: ironOxUtilityAsset,
    offensive: ironOxOffensiveAsset,
    aggressive: ironOxAggressiveAsset,
    craftingSupport: ironOxCraftingSupportAsset,
    craftingStabilize: ironOxCraftingStabilizeAsset,
    craftingRefine: ironOxCraftingRefineAsset,
    craftingFusion: ironOxCraftingFusionAsset,
    variants: [],
  },
};
