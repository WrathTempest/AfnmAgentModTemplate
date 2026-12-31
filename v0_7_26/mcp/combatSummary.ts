import { ReplayLog } from '../combat/replayLog';
import type { CombatLogEntry, CombatLogView, CurrentCombatState } from '../types/combat';
import { t } from '../util/translation';

export interface CombatRoundSummary {
  round: number;
  stance?: string;
  minHp?: number;
  minBarrier?: number;
  enemyMinHp?: number;
  enemyMinBarrier?: number;
}

export interface CombatSummary {
  outcome: 'victory' | 'defeat';
  rounds: number;
  perRound: CombatRoundSummary[];
  puppetDeaths: string[];
  castFailures: { round: number; technique?: string; resource?: string }[];
  fatalHit?: { round: number; entity: string; technique?: string; message: string };
}

let lastCompletedCombatSummary: CombatSummary | undefined;
const summarizedLogs = new WeakMap<CombatLogView, number>();

function readableMessage(entry: CombatLogEntry): string {
  return t(entry.message)
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function createSummaryTracker() {
  const perRound: CombatRoundSummary[] = [];
  let round = 1;
  const getRound = () => {
    let result = perRound.at(-1);
    if (!result || result.round !== round) {
      result = { round };
      perRound.push(result);
    }
    return result;
  };
  const puppetDeaths: string[] = [];
  const castFailures: CombatSummary['castFailures'] = [];
  let fatalHit: CombatSummary['fatalHit'];

  const append = (entry: CombatLogEntry) => {
    const { entity, meta, state: snapshot } = entry;
    if (snapshot) {
      const current = getRound();
      current.stance ??= snapshot.player?.stance;
      if (snapshot.player) {
        current.minHp = Math.min(current.minHp ?? Infinity, snapshot.player.hp);
        current.minBarrier = Math.min(current.minBarrier ?? Infinity, snapshot.player.barrier);
      }
      if (snapshot.enemy) {
        current.enemyMinHp = Math.min(current.enemyMinHp ?? Infinity, snapshot.enemy.hp);
        current.enemyMinBarrier = Math.min(
          current.enemyMinBarrier ?? Infinity,
          snapshot.enemy.barrier,
        );
      }
      if (!fatalHit && snapshot.player && snapshot.player.hp <= 0) {
        fatalHit = {
          round,
          entity,
          technique: meta?.techniqueName,
          message: readableMessage(entry),
        };
      }
    }
    if (meta?.puppetDeath) puppetDeaths.push(meta.puppetDeath);
    if (meta?.failed) {
      castFailures.push({
        round,
        technique: meta.techniqueName,
        resource: meta.failedResource,
      });
    }
    if (meta?.roundEnd) round++;
  };
  return {
    append,
    perRound,
    puppetDeaths,
    castFailures,
    get fatalHit() {
      return fatalHit;
    },
  };
}

const liveSummaries = new WeakMap<CombatLogView, ReturnType<typeof createSummaryTracker>>();
export function trackCombatSummary(log: ReplayLog) {
  const tracker = createSummaryTracker();
  liveSummaries.set(log, tracker);
  log.subscribe(tracker.append);
}

export function summarizeCombat(
  combat: CurrentCombatState,
  log: CombatLogView,
): CombatSummary | undefined {
  if (!combat.combatState) return;
  let tracker = liveSummaries.get(log);
  if (!tracker) {
    tracker = createSummaryTracker();
    for (const entry of log) tracker.append(entry);
  }
  const { perRound, puppetDeaths, castFailures, fatalHit } = tracker;
  const rounds = Math.max(combat.roundNum, perRound.at(-1)?.round ?? 0);
  return {
    outcome: combat.combatState,
    rounds,
    perRound,
    puppetDeaths,
    castFailures,
    fatalHit,
  };
}

export function updateCompletedCombatSummary(combat: CurrentCombatState, log: CombatLogView): void {
  if (combat.combatState && summarizedLogs.get(log) === log.length) return;
  const summary = summarizeCombat(combat, log);
  if (summary) {
    lastCompletedCombatSummary = summary;
    summarizedLogs.set(log, log.length);
  }
}

export function getLastCombatSummary(): CombatSummary | undefined {
  return lastCompletedCombatSummary;
}
