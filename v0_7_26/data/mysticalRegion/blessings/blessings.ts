import { Blessing } from '../../../types/mysticalRegion';
import { accuracyBlessing } from './accuracy';
import { attunementBlessings, residualBlessings } from './attunement';
import { brutalSurgeBlessing } from './brutalSurge';
import { brutalityBlessing } from './brutality';
import { burstShieldBlessing } from './burstShield';
import { chaoxiBlessing } from './chaoxi';
import { consumptionBlessing } from './consumption';
import { corrosiveTouchBlessing } from './corrosiveTouch';
import { destructionCycleBlessing } from './destructionCycle';
import { desperateFuryBlessing } from './desperateFury';
import { detonationBlessing } from './detonation';
import { disruptingTouchBlessing } from './disruptingTouch';
import { disruptionWaveBlessing } from './disruptionWave';
import { doubleEdgeBlessing } from './doubleEdge';
import { gangtieBlessing } from './gangtie';
import { glitchBlessing, glitchPlusBlessing } from './glitch';
import { huoBlessing } from './huo';
import { ignoreHarmBlessing } from './ignoreHarm';
import { jinBlessing } from './jin';
import { mortalClarityBlessing } from './mortalClarity';
import { muBlessing } from './mu';
import { perfectMightBlessing } from './perfectMight';
import { redoublingArmourBlessing } from './redoublingArmour';
import { redoublingFuryBlessing } from './redoublingFury';
import { regeneratingShieldBlessing } from './regeneratingShield';
import { resistanceBlessing } from './resistance';
import { resistantSurgeBlessing } from './resistantSurge';
import { restorationBlessing } from './restoration';
import { riZhuBlessing } from './riZhu';
import { sappingTouchBlessing } from './sappingTouch';
import { schoolResistances } from './schoolResistance';
import { shardFlurryBlessing } from './shardFlurry';
import { shieldingSurgeBlessing } from './shieldingSurge';
import { shuiBlessing } from './shui';
import { tuBlessing } from './tu';
import { violenceBlessing } from './violence';
import { violentSurgeBlessing } from './violentSurge';
import { protectionCycleBlessing } from './protectionCycle';
import { ancientBlessing } from './ancient';
import { decreeBlessing } from './decree';
import { mandateBlessing } from './mandate';
import { edictBlessing } from './edict';
import { directiveBlessing } from './directive';
import { stiflingIntensity } from './stiflingIntensity';
import { energyAlignment } from './energyAlignment';
import { rejuvenatingFocus } from './rejuvenatingFocus';
import { worldsFavor } from './worldsFavor';
import { energyInflux } from './energyInflux';
import { rejuvenatingFlow } from './rejuvenatingFlow';
import { heavensSelect } from './heavensSelect';

export const blessings: Blessing[] = [
  accuracyBlessing,
  brutalityBlessing,
  consumptionBlessing,
  resistanceBlessing,
  violenceBlessing,
  burstShieldBlessing,
  regeneratingShieldBlessing,
  brutalSurgeBlessing,
  resistantSurgeBlessing,
  violentSurgeBlessing,
  shieldingSurgeBlessing,
  shardFlurryBlessing,
  doubleEdgeBlessing,
  redoublingFuryBlessing,
  detonationBlessing,
  corrosiveTouchBlessing,
  desperateFuryBlessing,
  mortalClarityBlessing,
  perfectMightBlessing,
  ignoreHarmBlessing,
  ...attunementBlessings,
  jinBlessing,
  huoBlessing,
  tuBlessing,
  muBlessing,
  shuiBlessing,
  glitchBlessing,
  riZhuBlessing,
  chaoxiBlessing,
  gangtieBlessing,
  glitchPlusBlessing,
  disruptingTouchBlessing,
  disruptionWaveBlessing,
  redoublingArmourBlessing,
  restorationBlessing,
  sappingTouchBlessing,
  ...schoolResistances,
  destructionCycleBlessing,
  protectionCycleBlessing,
  ancientBlessing,
  decreeBlessing,
  mandateBlessing,
  edictBlessing,
  directiveBlessing,
  stiflingIntensity,
  energyAlignment,
  rejuvenatingFocus,
  worldsFavor,
  energyInflux,
  rejuvenatingFlow,
  heavensSelect,
];

/** Blessings the player can receive: everything except those restricted to enemies
 *  or to hand-placed custom encounters. Shared by the mystical region blessing
 *  portals and the soul shard delve blessing steps so both draw from the same broad
 *  pool. */
export const blessingPool: Blessing[] = blessings.filter(
  (b) => b.restriction !== 'enemy' && b.restriction !== 'custom',
);

/** Blessings that can be applied to an enemy as a curse: everything except those
 *  restricted to the player or to hand-placed custom encounters. Shared by the
 *  mystical region curse portals and the soul shard delve curse steps so both draw
 *  from the same broad pool. */
export const cursePool: Blessing[] = blessings.filter(
  (b) => b.restriction !== 'player' && b.restriction !== 'custom',
);

const allBlessingDefinitions = [...blessings, ...residualBlessings];

export const blessingMap: { [key: string]: Blessing } = allBlessingDefinitions.reduce<
  Record<string, Blessing>
>(function (map, obj) {
  map[obj.buff.name] = obj;
  return map;
}, {});
