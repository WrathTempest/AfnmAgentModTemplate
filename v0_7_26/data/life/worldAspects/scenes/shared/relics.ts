import { auricCenserR3 } from '../../../../items/artefacts/auricCenser';
import { bladeOfFirstMountain } from '../../../../items/artefacts/bladeOfFirstMountain';
import { counterweightVessel } from '../../../../items/artefacts/counterweightVessel';
import { fatescribeBrush } from '../../../../items/artefacts/fatescribeBrush';
import { flourishingPuppetBlood } from '../../../../items/artefacts/flourishingPuppet';
import { formationAnchorPC } from '../../../../items/artefacts/formationAnchor';
import { lingwenBrush } from '../../../../items/artefacts/lingwenBrush';
import { marionetteHeart } from '../../../../items/artefacts/marionetteHeart';
import { morphicBlade } from '../../../../items/artefacts/morphicBlade';
import { nineMountainHammer } from '../../../../items/artefacts/nineMountainHammer';
import { patternLoomNexus } from '../../../../items/artefacts/patternLoomNexus';
import { prismaticTideMirror } from '../../../../items/artefacts/prismaticTideMirror';
import { skyfallBow } from '../../../../items/artefacts/skyfallBow';
import { anchoringTripod } from '../../../../items/battleTreasures/anchoringTripod';
import { barrierSiphonSealMap } from '../../../../items/battleTreasures/barrierSiphonSeal';
import { lastLightPearl } from '../../../../items/battleTreasures/lastLightPearl';
import { returningPulseLanternMap } from '../../../../items/battleTreasures/returningPulseLantern';
import { dantianInfusion } from '../../../../items/breakthrough/bodyForging';
import { meridianCleansingNeedle } from '../../../../items/breakthrough/meridianOpening';
import { myriadMirror } from '../../../../items/combatConsumables/formationParts/myriadMirror';
import { fallenStarshard } from '../../../../items/material/fallenStarshard';
import { bioluminescentGoldenLotus } from '../../../../items/material/worldShapingHerbs/bioluminescentGoldenLotus';
import { guardianSpiritBell } from '../../../../items/misc/guardianSpiritBell';
import { transportSwordMap } from '../../../../items/mount/transportSword';
import { ancestralRemains } from '../../../../items/treasure/ancestralRemains';
import { lacquerRoot, infusedDirt } from '../../../../items/treasure/crop';
import { discipleSeal } from '../../../../items/treasure/discipleSeal';
import { failedLegacyKey } from '../../../../items/treasure/failedLegacyKey';
import { feicuimanEgg } from '../../../../items/treasure/feicuimanEgg';
import { houluHorn } from '../../../../items/treasure/houluHorn';
import { infusedFeather } from '../../../../items/treasure/infusedFeather';
import { lierentisLens } from '../../../../items/treasure/lierentisLens';
import { bandedDragonJade, cloudyDragonJade } from '../../../../items/treasure/mine';
import {
  zhangaiSigilFragment,
  scryingMarbles,
  twoCraneFan,
  dervishWhetstone,
} from '../../../../items/treasure/mysticalRegion';
import { qiInfusedRock } from '../../../../items/treasure/qiInfusedRock';
import { shiningMeteor } from '../../../../items/treasure/shiningMeteor';
import { swarmlingWing } from '../../../../items/treasure/swarmlingWing';
import { xiaobuHorn } from '../../../../items/treasure/xiaobuHorn';
import { nineRingSoulstone } from '../../../../items/trophies/nineRingSoulstone';

/** Relics held by the cast. Resolve the original item artwork at scene entry. */
export const relics = {
  get seaPearl() {
    return dantianInfusion.icon;
  },
  get pairedSeal() {
    return barrierSiphonSealMap.coreFormation.icon;
  },
  get bell() {
    return guardianSpiritBell.icon;
  },
  get tideMirror() {
    return prismaticTideMirror.icon;
  },
  get glass() {
    return myriadMirror.icon;
  },
  get loom() {
    return patternLoomNexus.icon;
  },
  get needle() {
    return meridianCleansingNeedle.icon;
  },
  get star() {
    return fallenStarshard.icon;
  },
  get sword() {
    return transportSwordMap.bodyForging.icon;
  },
  get tablet() {
    return discipleSeal.icon;
  },
  get tripod() {
    return anchoringTripod.icon;
  },
  get lantern() {
    return returningPulseLanternMap.coreFormation.icon;
  },
  get rings() {
    return nineRingSoulstone.icon;
  },
  get bud() {
    return lastLightPearl.icon;
  },
  get seal() {
    return zhangaiSigilFragment.icon;
  },
  get brush() {
    return lingwenBrush.icon;
  },
  get lotus() {
    return bioluminescentGoldenLotus.icon;
  },
  get horn() {
    return houluHorn.icon;
  },
  get root() {
    return lacquerRoot.icon;
  },
  get anchor() {
    return formationAnchorPC.icon;
  },
  get hammer() {
    return nineMountainHammer.icon;
  },
  get feather() {
    return infusedFeather.icon;
  },
  get marbles() {
    return scryingMarbles.icon;
  },
  get fan() {
    return twoCraneFan.icon;
  },
  get censer() {
    return auricCenserR3.icon;
  },
  get jade() {
    return bandedDragonJade.icon;
  },
  get balance() {
    return counterweightVessel.icon;
  },
  get puppet() {
    return flourishingPuppetBlood.icon;
  },
  get quill() {
    return fatescribeBrush.icon;
  },
  get bones() {
    return ancestralRemains.icon;
  },
  get egg() {
    return feicuimanEgg.icon;
  },
  get heart() {
    return marionetteHeart.icon;
  },
  get lens() {
    return lierentisLens.icon;
  },
  get shell() {
    return cloudyDragonJade.icon;
  },
  get steel() {
    return bladeOfFirstMountain.icon;
  },
  get wing() {
    return swarmlingWing.icon;
  },
  get crest() {
    return zhangaiSigilFragment.icon;
  },
  get blade() {
    return morphicBlade.icon;
  },
  get bow() {
    return skyfallBow.icon;
  },
  get rock() {
    return qiInfusedRock.icon;
  },
  get whetstone() {
    return dervishWhetstone.icon;
  },
  get earth() {
    return infusedDirt.icon;
  },
  get meteor() {
    return shiningMeteor.icon;
  },
  get fork() {
    return xiaobuHorn.icon;
  },
  get key() {
    return failedLegacyKey.icon;
  },
};
