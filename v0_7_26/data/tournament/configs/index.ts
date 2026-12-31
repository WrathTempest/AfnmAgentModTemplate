import { ruGongLiangTiaoI } from './ruGongLiangTiaoI';
import { ruGongLiangTiaoII } from './ruGongLiangTiaoII';
import { ruGongShenHendaIII } from './ruGongShenHendaIII';
import { ruGongShenHendaIV } from './ruGongShenHendaIV';
import { dongTiangLiangTiaoI } from './dongTiangLiangTiaoI';
import { dongTiangLiangTiaoII } from './dongTiangLiangTiaoII';
import { dongTiangShenHendaIII } from './dongTiangShenHendaIII';
import { dongTiangShenHendaIV } from './dongTiangShenHendaIV';
import { luBuLinLiangTiaoI } from './luBuLinLiangTiaoI';
import { luBuLinLiangTiaoII } from './luBuLinLiangTiaoII';
import { luBuLinShenHendaIII } from './luBuLinShenHendaIII';
import { luBuLinShenHendaIV } from './luBuLinShenHendaIV';
import { diaoGianLiangTiaoI } from './diaoGianLiangTiaoI';
import { diaoGianLiangTiaoII } from './diaoGianLiangTiaoII';
import { diaoGianShenHendaIII } from './diaoGianShenHendaIII';
import { diaoGianShenHendaIV } from './diaoGianShenHendaIV';
import { yingMeihuaLiangTiaoI } from './yingMeihuaLiangTiaoI';
import { yingMeihuaLiangTiaoII } from './yingMeihuaLiangTiaoII';
import { yingMeihuaShenHendaIII } from './yingMeihuaShenHendaIII';
import { yingMeihuaShenHendaIV } from './yingMeihuaShenHendaIV';
import { teJinshuLiangTiaoI } from './teJinshuLiangTiaoI';
import { teJinshuLiangTiaoII } from './teJinshuLiangTiaoII';
import { teJinshuShenHendaIII } from './teJinshuShenHendaIII';
import { teJinshuShenHendaIV } from './teJinshuShenHendaIV';
import { shenHendaArenaI } from './shenHendaArenaI';
import { shenHendaArenaII } from './shenHendaArenaII';
import { shenHendaArenaIII } from './shenHendaArenaIII';
import { shenHendaArenaIV } from './shenHendaArenaIV';
import { shenHendaBenchIII, shenHendaBenchIV } from './shenHendaBench';
import { debugCraftingBracket, debugMixedBracket } from './debugBrackets';
import { nineMountainOuterPromotion } from './nineMountainOuterPromotion';
import { nineMountainInnerPromotion } from './nineMountainInnerPromotion';
import { TournamentConfig, TournamentRewardTier } from '../../../types/event';

/**
 * Every tournament the game declares.
 *
 * A `tournament` event step is a reference to one of these by id plus its own
 * story branches, and a running tournament stores that id. None of this reaches
 * redux or the save file, which matters because event steps are persisted: when a
 * tournament carried its own field of EnemyEntity objects, a festival wrote roughly
 * a thousand fighters into every save taken while it ran.
 */
export const tournamentConfigs: TournamentConfig[] = [
  nineMountainOuterPromotion,
  nineMountainInnerPromotion,
  ruGongLiangTiaoI,
  ruGongLiangTiaoII,
  ruGongShenHendaIII,
  ruGongShenHendaIV,
  dongTiangLiangTiaoI,
  dongTiangLiangTiaoII,
  dongTiangShenHendaIII,
  dongTiangShenHendaIV,
  luBuLinLiangTiaoI,
  luBuLinLiangTiaoII,
  luBuLinShenHendaIII,
  luBuLinShenHendaIV,
  diaoGianLiangTiaoI,
  diaoGianLiangTiaoII,
  diaoGianShenHendaIII,
  diaoGianShenHendaIV,
  yingMeihuaLiangTiaoI,
  yingMeihuaLiangTiaoII,
  yingMeihuaShenHendaIII,
  yingMeihuaShenHendaIV,
  teJinshuLiangTiaoI,
  teJinshuLiangTiaoII,
  teJinshuShenHendaIII,
  teJinshuShenHendaIV,
  shenHendaArenaI,
  shenHendaArenaII,
  shenHendaArenaIII,
  shenHendaArenaIV,
  shenHendaBenchIII,
  shenHendaBenchIV,
];

/**
 * Brackets that exist only behind the debug menu.
 *
 * Kept out of `tournamentConfigs` on purpose: that list is the game's declared card, and
 * every entry in it has to be reachable from an event. These are reachable only from the
 * debug menu, so they are indexed for lookup (a running bracket resolves its config by id)
 * without ever being counted as content.
 */
export const debugTournamentConfigs: TournamentConfig[] = [debugMixedBracket, debugCraftingBracket];

export const modTournamentConfigs: TournamentConfig[] = [];

const byId: Record<string, TournamentConfig> = {};
for (const config of [...tournamentConfigs, ...debugTournamentConfigs, ...modTournamentConfigs]) {
  byId[config.id] = config;
}

/**
 * The tournament with this id, or undefined when the game declares no such
 * tournament. Callers holding a config should use it directly; this is for the
 * places that only have an id, which is a saved tournament and the weekly job.
 */
export function tournamentConfig(id: string): TournamentConfig | undefined {
  return byId[id];
}

/**
 * True for a bracket that only exists behind the debug menu. Anything that writes back
 * into the game's own data has to skip these, or a debug run leaves its fingerprints on
 * real content.
 */
export function isDebugTournament(id: string): boolean {
  return debugTournamentConfigs.some((config) => config.id === id);
}

/** Register a tournament config declared by a mod. A duplicate id throws. */
export function addTournamentConfig(config: TournamentConfig): void {
  if (byId[config.id]) {
    throw new Error(`Tournament id "${config.id}" is already registered.`);
  }
  modTournamentConfigs.push(config);
  byId[config.id] = config;
}

/** Append a placement-reward tier to an existing tournament. */
export function addTournamentReward(tournamentId: string, tier: TournamentRewardTier): void {
  const config = byId[tournamentId];
  if (!config) {
    throw new Error(`Unknown tournamentId: ${tournamentId}`);
  }
  if (!config.rewards) {
    config.rewards = [];
  }
  config.rewards.push(tier);
}

export function allTournamentConfigs(): TournamentConfig[] {
  return [...tournamentConfigs, ...debugTournamentConfigs, ...modTournamentConfigs];
}
