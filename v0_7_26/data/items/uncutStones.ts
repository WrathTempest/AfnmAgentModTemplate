import { Item, Realm } from '../../types';
import { tinglingPowderJadeElixirMap } from './elixir/tinglingPowderJade';
import { jadeiteNugget } from './material/jadeiteNugget';
import { barrierRegenJadeMap } from './pills/combatPills/barrierRegenJade';
import { stabilityJadesMap } from './pills/craftingPills/stabilityJade';

import { jadeFragmentsV, jadeFragmentsVI } from './treasure/jadeFragments';
import { upgradeJadeV, upgradeJadeVI } from './upgradeJade';
import { pcAbsorbersJadeMine } from './pillarShards/pc/absorbers/jadeMine/pcAbsorbersJadeMine';
import { pcChannellingJadeMine } from './pillarShards/pc/channelling/jadeMine/pcChannellingJadeMine';
import { lfJadeMineAbsorbers } from './pillarShards/lf/absorbers/jadeMine/jadeMine';
import { lfJadeMineChannelling } from './pillarShards/lf/channelling/jadeMine/jadeMine';
import { lfJadeMineSources } from './pillarShards/lf/sources/jadeMine/jadeMine';

// Rewards types:
// Upgrade jade, -- done
// Pillar fragments (redirect, redirect splitter, stabilizer) -- done
// enchantment recipes
// Elixirs -- done
// Treasure
// Pills (crafting and none)
// Trophy

export interface UncutStonePool {
  fallback: Item[];
  items: Item[];
}

export const uncutStones: Record<Realm, UncutStonePool | undefined> = {
  mundane: undefined,
  bodyForging: undefined,
  meridianOpening: undefined,
  qiCondensation: undefined,
  coreFormation: undefined,
  pillarCreation: {
    fallback: [jadeFragmentsV],
    items: [
      ...pcAbsorbersJadeMine,
      ...pcChannellingJadeMine,
      upgradeJadeV,
      tinglingPowderJadeElixirMap.pillarCreation,
      stabilityJadesMap.pillarCreation,
      barrierRegenJadeMap.pillarCreation,
      jadeiteNugget,
    ],
  },
  lifeFlourishing: {
    fallback: [jadeFragmentsVI],
    items: [
      ...lfJadeMineAbsorbers,
      ...lfJadeMineChannelling,
      ...lfJadeMineSources,
      upgradeJadeVI,
      tinglingPowderJadeElixirMap.lifeFlourishing,
      stabilityJadesMap.lifeFlourishing,
      barrierRegenJadeMap.lifeFlourishing,
    ],
  },
  worldShaping: {
    fallback: [jadeFragmentsV],
    items: [jadeFragmentsV],
  },
  innerGenesis: {
    fallback: [jadeFragmentsV],
    items: [jadeFragmentsV],
  },
  soulAscension: {
    fallback: [jadeFragmentsV],
    items: [jadeFragmentsV],
  },
};
