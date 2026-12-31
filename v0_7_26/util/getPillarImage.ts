import type { BreakthroughState } from '../types/breakthrough';
import type { StoredPillarLayout } from '../types/entity';
import { itemMap } from '../data/items/items';
import { getPillarCreationStats } from './getPillarCreationStats';
import { getPillarShape, type PillarShape } from './pillarShape';
import arcade from '../assets/worldShaping/pillars/arcade.png';
import arch from '../assets/worldShaping/pillars/arch.png';
import braid from '../assets/worldShaping/pillars/braid.png';
import broken from '../assets/worldShaping/pillars/broken.png';
import chain from '../assets/worldShaping/pillars/chain.png';
import cleft from '../assets/worldShaping/pillars/cleft.png';
import crown from '../assets/worldShaping/pillars/crown.png';
import crystalArcade from '../assets/worldShaping/pillars/crystal-arcade.png';
import crystalArch from '../assets/worldShaping/pillars/crystal-arch.png';
import crystalBraid from '../assets/worldShaping/pillars/crystal-braid.png';
import crystalBroken from '../assets/worldShaping/pillars/crystal-broken.png';
import crystalChain from '../assets/worldShaping/pillars/crystal-chain.png';
import crystalCleft from '../assets/worldShaping/pillars/crystal-cleft.png';
import crystalCrown from '../assets/worldShaping/pillars/crystal-crown.png';
import crystalFan from '../assets/worldShaping/pillars/crystal-fan.png';
import crystalGates from '../assets/worldShaping/pillars/crystal-gates.png';
import crystalHook from '../assets/worldShaping/pillars/crystal-hook.png';
import crystalLevelTriple from '../assets/worldShaping/pillars/crystal-levelTriple.png';
import crystalNeedle from '../assets/worldShaping/pillars/crystal-needle.png';
import crystalOpenFoot from '../assets/worldShaping/pillars/crystal-openFoot.png';
import crystalSpark from '../assets/worldShaping/pillars/crystal-spark.png';
import crystalSpire from '../assets/worldShaping/pillars/crystal-spire.png';
import crystalStair from '../assets/worldShaping/pillars/crystal-stair.png';
import crystalSun from '../assets/worldShaping/pillars/crystal-sun.png';
import crystalSwept from '../assets/worldShaping/pillars/crystal-swept.png';
import crystalTriple from '../assets/worldShaping/pillars/crystal-triple.png';
import crystalTwins from '../assets/worldShaping/pillars/crystal-twins.png';
import crystalWindow from '../assets/worldShaping/pillars/crystal-window.png';
import fan from '../assets/worldShaping/pillars/fan.png';
import gates from '../assets/worldShaping/pillars/gates.png';
import hook from '../assets/worldShaping/pillars/hook.png';
import levelTriple from '../assets/worldShaping/pillars/levelTriple.png';
import needle from '../assets/worldShaping/pillars/needle.png';
import openFoot from '../assets/worldShaping/pillars/openFoot.png';
import root from '../assets/worldShaping/pillars/root-crown-565.png';
import crystalRoot from '../assets/worldShaping/pillars/root-crown-640.png';
import spark from '../assets/worldShaping/pillars/spark.png';
import spire from '../assets/worldShaping/pillars/spire.png';
import stair from '../assets/worldShaping/pillars/stair.png';
import sun from '../assets/worldShaping/pillars/sun.png';
import swept from '../assets/worldShaping/pillars/swept.png';
import triple from '../assets/worldShaping/pillars/triple.png';
import twins from '../assets/worldShaping/pillars/twins.png';
import jadeWindow from '../assets/worldShaping/pillars/window.png';

type Pillar = BreakthroughState['pillarCreation'] | StoredPillarLayout['layout'];
const images: Record<PillarShape, [standard: string, crystal: string]> = {
  arcade: [arcade, crystalArcade],
  arch: [arch, crystalArch],
  braid: [braid, crystalBraid],
  broken: [broken, crystalBroken],
  chain: [chain, crystalChain],
  cleft: [cleft, crystalCleft],
  crown: [crown, crystalCrown],
  fan: [fan, crystalFan],
  gates: [gates, crystalGates],
  hook: [hook, crystalHook],
  levelTriple: [levelTriple, crystalLevelTriple],
  needle: [needle, crystalNeedle],
  openFoot: [openFoot, crystalOpenFoot],
  root: [root, crystalRoot],
  spark: [spark, crystalSpark],
  spire: [spire, crystalSpire],
  stair: [stair, crystalStair],
  sun: [sun, crystalSun],
  swept: [swept, crystalSwept],
  triple: [triple, crystalTriple],
  twins: [twins, crystalTwins],
  window: [jadeWindow, crystalWindow],
};

function getPositiveStability(pillar: StoredPillarLayout['layout']): number | undefined {
  // Unknown shards can change the beam routes. Keep the standard art
  // when we cannot establish the tier from this save.
  if (pillar.shards.some(({ shard }) => itemMap[shard]?.kind !== 'pillar_shard')) return undefined;
  return getPillarCreationStats({
    previous: {},
    pillarCreation: { activatedShards: [], ...pillar },
  }).positiveStability;
}

/** Use flipX when drawing a left-leaning crest or a taller left spire.
 * Pass the grid's positive stability if it has already been simulated. */
export function getPillarImageDetails(
  pillar: Pillar,
  positiveStability?: number,
): { image: string; flipX: boolean } | undefined {
  if (!pillar?.shards) return undefined;
  const form = getPillarShape(pillar.shards);
  if (!form) return undefined;

  const [standard, crystal] = images[form.shape];
  const stability = positiveStability ?? getPositiveStability(pillar);
  const image = stability !== undefined && stability > 600 ? crystal : standard;
  return { image, flipX: form.flipX ?? false };
}
