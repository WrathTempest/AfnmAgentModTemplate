import type { BattleArt } from '../../types/battleArt';
import type { VfxSprite } from '../../types/vfx';
import { etchingStroke } from '../battleArts/enlightenment/ruptureScript/etchingStroke';
import { wardingStroke } from '../battleArts/enlightenment/shelterScript/wardingStroke';
import { guidingStroke } from '../battleArts/enlightenment/empowermentScript/guidingStroke';
import { mirrorShard } from '../battleArts/illusion/facetEchoes/mirrorShard';
import { veiledNeedle } from '../battleArts/illusion/veilFolds/veiledNeedle';
import { reflectingTouch } from '../battleArts/illusion/resonantPrism/reflectingTouch';
import { omenNeedle } from '../battleArts/fate/doom/omenNeedle';
import { hexNeedle } from '../battleArts/fate/affliction/hexNeedle';
import { fateStitch } from '../battleArts/fate/substitution/fateStitch';
import { advancingPalm } from '../battleArts/fist/warCadence/advancingPalm';
import { meridianSealingPalm } from '../battleArts/fist/goldenMarrow/meridianSealingPalm';
import { sacrificialRend } from '../battleArts/blood/vitalReserve/sacrificialRend';
import { corruptingCut } from '../battleArts/blood/crimsonBurden/corruptingCut';
import { nourishingPetals } from '../battleArts/blossom/bloomSap/nourishingPetals';
import { sporeBearingThorn } from '../battleArts/blossom/graveMulch/sporeBearingThorn';
import { gatheringSquall } from '../battleArts/cloud/stormCanopy/gatheringSquall';
import { frostShard } from '../battleArts/cloud/hoarfrost/frostShard';
import { guidingSword } from '../battleArts/weapon/edgeDirectives/guidingSword';
import { hammerOrder } from '../battleArts/weapon/puppetWrits/hammerOrder';
import { sunweavingRay } from '../battleArts/celestial/solarCrown/sunweavingRay';
import { nightweavingRay } from '../battleArts/celestial/lunarShroud/nightweavingRay';
import { qiBolt } from '../vfx/materials/qi-bolt';
import { rootRampart } from '../vfx/materials/root-rampart';
import { clawRakeSprite } from '../vfx/sprites/claw-rake';
import { formationSupportSprite } from '../vfx/sprites/formation-support';
import { goldburstSprite } from '../vfx/sprites/goldburst';
import { lightningSprite } from '../vfx/sprites/lightning';
import { petalsSprite } from '../vfx/sprites/petals';
import { prismHitSprite } from '../vfx/sprites/prism-hit';
import { qiAttackSprite } from '../vfx/sprites/qi-attack';
import { steelSprite } from '../vfx/sprites/steel';
import { supportCloudSprite } from '../vfx/sprites/support-cloud';

/** The small practice court shows a single contact effect from the assigned martial art.
 * A newly registered art can use its own battle impact without an entry here. */
export function trainingImpact(art: BattleArt): VfxSprite {
  const effects: [BattleArt, VfxSprite][] = [
    [etchingStroke, formationSupportSprite],
    [wardingStroke, supportCloudSprite],
    [guidingStroke, goldburstSprite],
    [mirrorShard, prismHitSprite],
    [veiledNeedle, qiBolt],
    [reflectingTouch, supportCloudSprite],
    [omenNeedle, goldburstSprite],
    [hexNeedle, qiBolt],
    [fateStitch, formationSupportSprite],
    [advancingPalm, qiAttackSprite],
    [meridianSealingPalm, formationSupportSprite],
    [sacrificialRend, clawRakeSprite],
    [corruptingCut, clawRakeSprite],
    [nourishingPetals, petalsSprite],
    [sporeBearingThorn, rootRampart],
    [gatheringSquall, lightningSprite],
    [frostShard, prismHitSprite],
    [guidingSword, steelSprite],
    [hammerOrder, goldburstSprite],
    [sunweavingRay, goldburstSprite],
    [nightweavingRay, qiBolt],
  ];
  return (
    effects.find(([source]) => source.name === art.name)?.[1] ??
    art.vfx?.flatMap((effect) => effect.attack).find((action) => action.impact)?.impact ??
    qiAttackSprite
  );
}

export function swordPractice(art: BattleArt) {
  return art.name === guidingSword.name;
}
