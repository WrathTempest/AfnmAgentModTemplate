import type { PlayerAppearanceDefinition } from '../../../../types/playerAppearance';
import poisonPhysicianIdleAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/idle.png';
import privateIdle from '../../../../assets/player/current/male/variants/PoisonPhysician/idle-dual-cultivation.png';
import givingSatisfaction from '../../../../assets/player/current/male/variants/PoisonPhysician/idle-dual-cultivation-giving-satisfaction.png';
import givingPain from '../../../../assets/player/current/male/variants/PoisonPhysician/idle-dual-cultivation-giving-pain.png';
import poisonPhysicianHitAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/hit.png';
import poisonPhysicianSupportAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/support.png';
import poisonPhysicianDefensiveAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/defensive.png';
import poisonPhysicianUtilityAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/utility.png';
import poisonPhysicianOffensiveAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/offensive.png';
import poisonPhysicianCraftingSupportAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/crafting-support.png';
import poisonPhysicianCraftingStabilizeAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/crafting-stabilize.png';
import poisonPhysicianCraftingRefineAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/crafting-refine.png';
import poisonPhysicianCraftingFusionAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/crafting-fusion.png';
import poisonPhysicianAggressiveAsset from '../../../../assets/player/current/male/variants/PoisonPhysician/aggressive.png';

// Pair: Poison Path
// Art prompt: 1man, 1boy, solo male character, only one person, 18 years old, xianxia poison physician, slim build, light skin with warm undertones, narrow yellow-green eyes, shoulder-length pale sea-green hair in a loose low ponytail, long uneven fringe, small bronze spectacles, calm clinical expression, composed idle pose, left hand folded behind his back, right hand inspecting a capped pale-jade porcelain medicine bottle, pale-jade cross-collar physician robe, fitted dark aubergine short coat, one translucent yellow-green sleeve, one fitted dark leather sleeve, chartreuse silk waist sash, bronze vial cages and porcelain medicine bottles hanging from the belt, folded pale gauze face veil hanging at the neck, long aubergine coat tails, fitted black-brown trousers, dark plum cloth boots, jade finger guards
export const poisonPhysician: PlayerAppearanceDefinition = {
  id: 'poison-physician',
  name: 'Poison Physician',
  gender: 'male',
  images: {
    title: 'Poison Physician',
    idle: poisonPhysicianIdleAsset,
    dualCultivationImageOverrides: [
      {
        condition: 'devMode || patreon',
        image: privateIdle,
        givingImages: { satisfaction: givingSatisfaction, pain: givingPain },
      },
    ],
    hit: poisonPhysicianHitAsset,
    support: poisonPhysicianSupportAsset,
    defensive: poisonPhysicianDefensiveAsset,
    utility: poisonPhysicianUtilityAsset,
    offensive: poisonPhysicianOffensiveAsset,
    aggressive: poisonPhysicianAggressiveAsset,
    craftingSupport: poisonPhysicianCraftingSupportAsset,
    craftingStabilize: poisonPhysicianCraftingStabilizeAsset,
    craftingRefine: poisonPhysicianCraftingRefineAsset,
    craftingFusion: poisonPhysicianCraftingFusionAsset,
    variants: [],
  },
};
