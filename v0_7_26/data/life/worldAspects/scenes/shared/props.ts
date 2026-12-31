import { hexRadius, residentHeight } from '../../../../../util/worldSceneSite';
import { yangInfusedSeeds } from '../../../../items/misc/yangInfusedSeeds';
import { vividScaleEssence } from '../../../../items/material/refinedMonsterParts';
import { yonzhongBlood } from '../../../../items/treasure/yonzhongBlood';
import { etheriteEssence } from '../../../../items/material/etheriteEssence';
import { purifyingCenserMap } from '../../../../items/battleTreasures/purifyingCenser';
import { counterweightVessel } from '../../../../items/artefacts/counterweightVessel';
import { lingwenBrush } from '../../../../items/artefacts/lingwenBrush';
import { mountainWardensStaff } from '../../../../items/artefacts/mountainWardensStaff';
import { skypiercer } from '../../../../items/artefacts/skypiercer';
import { coagulatingCupMap } from '../../../../items/battleTreasures/coagulatingCup';
import { copperStormVaneMap } from '../../../../items/battleTreasures/copperStormVane';
import { emberTally } from '../../../../items/battleTreasures/emberTally';
import { mercyBell } from '../../../../items/battleTreasures/mercyBell';
import { moonwellBasin } from '../../../../items/battleTreasures/moonwellBasin';
import { puppetRelaySpindle } from '../../../../items/battleTreasures/puppetRelaySpindle';
import { purgingNeedleCaseMap } from '../../../../items/battleTreasures/purgingNeedleCase';
import { returningPulseLanternMap } from '../../../../items/battleTreasures/returningPulseLantern';
import { starwatchRelayLens } from '../../../../items/battleTreasures/starwatchRelayLens';
import { thornMirror } from '../../../../items/battleTreasures/thornMirror';
import { wayfarersRainJar } from '../../../../items/battleTreasures/wayfarersRainJar';
import { dantianInfusion } from '../../../../items/breakthrough/bodyForging';
import { meridianCleansingNeedle } from '../../../../items/breakthrough/meridianOpening';
import { formationKnot } from '../../../../items/combatConsumables/formationParts/formationKnot';
import { fruitIIIMap } from '../../../../items/fruit/fruits';
import { suspensionRing } from '../../../../items/heavenfall/suspensionRing';
import { aureateCore } from '../../../../items/material/aureateCore';
import { crimsonDewFlower } from '../../../../items/material/crimsonDewFlower';
import { crystallizedQi } from '../../../../items/material/crystallizedQi';
import { dragonSinew } from '../../../../items/material/dragonSinew';
import { dragoneyeGold } from '../../../../items/material/gold';
import { ironOre } from '../../../../items/material/iron';
import { vividBoneShard } from '../../../../items/material/refinedMonsterParts';
import { sanguineCrystal } from '../../../../items/material/sanguineCrystal';
import { bankedFurnaceScroll } from '../../../../items/misc/bankedFurnaceScroll';
import { sixSchoolsCompendium } from '../../../../items/misc/sixSchoolsCompendium';
import { threeSchoolsManual } from '../../../../items/misc/threeSchoolsManual';
import { observerSkiff } from '../../../../items/mount/observerMounts';
import { boneglassNeedleRecipe } from '../../../../items/recipes/misc/hollowSpineRecipes';
import { gnawingShadowTalisman } from '../../../../items/talisman/gnawingShadowTalisman';
import { uncutYuMaiShard } from '../../../../items/tokens/uncutYuMaiShard';
import { jadeSerpentTransportSeal } from '../../../../items/transportSeals/jadeSerpentSectTransportSeal';
import { shenHendaTransportSeal } from '../../../../items/transportSeals/shenHendaTransportSeal';
import { feicuimanEgg } from '../../../../items/treasure/feicuimanEgg';
import { marrowFilter } from '../../../../items/treasure/hollowSpineTools';
import { mortalJade } from '../../../../items/treasure/mine';
import { twoCraneFan } from '../../../../items/treasure/mysticalRegion';
import { mireveilDoe } from '../../../../monsters/lifeFlourishing/mireveilDoe';
import { yaoyu } from '../../../../monsters/meridianOpening/yaoyu';
import { portalImages } from '../../../../mysticalRegion/portalImages';
import { mistAspect } from '../../../../techniques/cloud/cloud';
import { battleArtwork } from '../../../../vfx/battleArtwork';
import { bladeGate } from '../../../../vfx/materials/blade-gate';
import { fateNeedle } from '../../../../vfx/materials/fate-needle';
import { inscriptionRune } from '../../../../vfx/materials/inscription-rune';
import { silkCord } from '../../../../vfx/materials/silk-cord';
import { steelTrail } from '../../../../vfx/materials/steel-trail';
import { enlightenmentEnhancerSprite } from '../../../../vfx/sprites/enlightenment-enhancer';
import { fateEnhancerSprite } from '../../../../vfx/sprites/fate-enhancer';
import { illusionControllerSprite } from '../../../../vfx/sprites/illusion-controller';
import { realitySeam } from '../../../../vfx/sprites/reality-seam';
import { propheticLeech } from '../../../forms/tier3/fateConduit/propheticLeech';

export const parcelWidth = hexRadius * residentHeight * 0.33;

/** Props are named for their role on stage. Read the game definition when the scene starts. */
export const props = {
  get parcel() {
    return yangInfusedSeeds.icon;
  },
  get bottle() {
    return vividScaleEssence.icon;
  },
  get gourd() {
    return yonzhongBlood.icon;
  },
  get amethyst() {
    return etheriteEssence.icon;
  },
  get incense() {
    return purifyingCenserMap.qiCondensation.icon;
  },
  get amber() {
    return dragoneyeGold.icon;
  },
  get angularSeal() {
    return inscriptionRune.image;
  },
  get arrow() {
    return skypiercer.icon;
  },
  get basket() {
    return marrowFilter.icon;
  },
  get bell() {
    return mercyBell.icon;
  },
  get blossom() {
    return crimsonDewFlower.icon;
  },
  get book() {
    return threeSchoolsManual.icon;
  },
  get bowl() {
    return moonwellBasin.icon;
  },
  get box() {
    return purgingNeedleCaseMap.qiCondensation.icon;
  },
  get brush() {
    return lingwenBrush.icon;
  },
  get chain() {
    return counterweightVessel.icon;
  },
  get coil() {
    return dragonSinew.icon;
  },
  get collar() {
    return suspensionRing.icon;
  },
  get cracks() {
    return battleArtwork.lightning;
  },
  get cup() {
    return coagulatingCupMap.coreFormation.icon;
  },
  get dew() {
    return fruitIIIMap.cloud.icon;
  },
  get disc() {
    return shenHendaTransportSeal.icon;
  },
  get egg() {
    return feicuimanEgg.icon;
  },
  get facet() {
    return battleArtwork.illusionVeil;
  },
  get fan() {
    return twoCraneFan.icon;
  },
  get fateCord() {
    return silkCord.image;
  },
  get fateKnot() {
    return fateEnhancerSprite.image;
  },
  get fateNeedle() {
    return fateNeedle.image;
  },
  get fateWard() {
    return battleArtwork.fateWeave;
  },
  get firePool() {
    return portalImages.curse;
  },
  get flute() {
    return mountainWardensStaff.icon;
  },
  get fork() {
    return copperStormVaneMap.coreFormation.icon;
  },
  get gem() {
    return crystallizedQi.icon;
  },
  get iceShard() {
    return vividBoneShard.icon;
  },
  get jade() {
    return mortalJade.icon;
  },
  get jadeBook() {
    return battleArtwork.shelterSeal;
  },
  get jadeScript() {
    return enlightenmentEnhancerSprite.image;
  },
  get jadeTexts() {
    return battleArtwork.offensiveSeals;
  },
  get jar() {
    return wayfarersRainJar.icon;
  },
  get knot() {
    return formationKnot.icon;
  },
  get lantern() {
    return returningPulseLanternMap.coreFormation.icon;
  },
  get ledge() {
    return uncutYuMaiShard.bodyForging.empowered.icon;
  },
  get lens() {
    return starwatchRelayLens.icon;
  },
  get lid() {
    return aureateCore.icon;
  },
  get fish() {
    return yaoyu.image;
  },
  get woundedGrazer() {
    return mireveilDoe.hitImage?.image ?? mireveilDoe.image;
  },
  get grazer() {
    return mireveilDoe.image;
  },
  get riverSpirit() {
    return propheticLeech.image;
  },
  get manual() {
    return sixSchoolsCompendium.icon;
  },
  get mask() {
    return gnawingShadowTalisman.icon;
  },
  get mirror() {
    return thornMirror.icon;
  },
  get needle() {
    return meridianCleansingNeedle.icon;
  },
  get openPool() {
    return portalImages.blessing;
  },
  get paper() {
    return boneglassNeedleRecipe.icon;
  },
  get pearl() {
    return dantianInfusion.icon;
  },
  get prism() {
    return illusionControllerSprite.image;
  },
  get ruby() {
    return sanguineCrystal.icon;
  },
  get scroll() {
    return bankedFurnaceScroll.icon;
  },
  get seal() {
    return jadeSerpentTransportSeal.icon;
  },
  get sealGate() {
    return bladeGate.image;
  },
  get skiff() {
    return observerSkiff.icon;
  },
  get smoke() {
    return mistAspect.icon;
  },
  get spool() {
    return puppetRelaySpindle.icon;
  },
  get stone() {
    return ironOre.icon;
  },
  get swordTrail() {
    return steelTrail.image;
  },
  get tally() {
    return emberTally.icon;
  },
  get tornSeam() {
    return realitySeam.image;
  },
};
