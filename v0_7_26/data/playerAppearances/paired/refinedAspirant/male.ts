import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import jadeAspirantIdleAsset from '../../../../assets/player/current/male/variants/JadeAspirant/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/JadeAspirant/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/JadeAspirant/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/JadeAspirant/idle-dual-cultivation-giving-pain.png';
import jadeAspirantHitAsset from '../../../../assets/player/current/male/variants/JadeAspirant/hit.png';
import jadeAspirantSupportAsset from '../../../../assets/player/current/male/variants/JadeAspirant/support.png';
import jadeAspirantDefensiveAsset from '../../../../assets/player/current/male/variants/JadeAspirant/defensive.png';
import jadeAspirantUtilityAsset from '../../../../assets/player/current/male/variants/JadeAspirant/utility.png';
import jadeAspirantAggressiveAsset from '../../../../assets/player/current/male/variants/JadeAspirant/aggressive.png';
import jadeAspirantOffensiveAsset from '../../../../assets/player/current/male/variants/JadeAspirant/offensive.png';
import jadeAspirantCraftingSupportAsset from '../../../../assets/player/current/male/variants/JadeAspirant/crafting-support.png';
import jadeAspirantCraftingRefineAsset from '../../../../assets/player/current/male/variants/JadeAspirant/crafting-refine.png';
import jadeAspirantCraftingFusionAsset from '../../../../assets/player/current/male/variants/JadeAspirant/crafting-fusion.png';
import jadeAspirantCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/JadeAspirant/crafting-stabilize.png';

// Pair: Refined Aspirant
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia noble disciple, tall slender build, fair skin with warm undertones, angular face, long straight chestnut-brown hair, high half-up topknot held by a small jade guan, calm self-assured half-smile, formal idle pose, shoulders straight, one hand resting loosely at his belt, ivory silk cross-collar shenyi, jade-green silk banbi embroidered with restrained gold cloud patterns, deep teal silk sash, long divided robe panels, carved jade belt plaques, dark green cloud-toe cloth boots, immaculate clothing
export const jadeAspirant: PlayerAppearanceDefinition = {
  id: 'jade-aspirant',
  name: 'Jade Aspirant',
  gender: 'male',
  images: {
    title: 'Jade Aspirant',
    idle: jadeAspirantIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: jadeAspirantHitAsset,
    hitScale: 1.1142,
    support: jadeAspirantSupportAsset,
    defensive: jadeAspirantDefensiveAsset,
    utility: jadeAspirantUtilityAsset,
    offensive: jadeAspirantOffensiveAsset,
    aggressive: jadeAspirantAggressiveAsset,
    aggressiveScale: 1.079,
    craftingSupport: jadeAspirantCraftingSupportAsset,
    craftingStabilize: jadeAspirantCraftingStabilizeAsset,
    craftingRefine: jadeAspirantCraftingRefineAsset,
    craftingFusion: jadeAspirantCraftingFusionAsset,
    variants: [],
  },
};
