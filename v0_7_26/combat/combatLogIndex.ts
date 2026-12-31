import { visitCombatLogFields } from './replayLog';
import type { CombatLogEntry, CombatLogView } from '../types/combat';

export interface RoundRange {
  id: string;
  number: number;
  start: number;
  end: number;
  playerDeadAtStart: boolean;
  enemyDeadAtStart: boolean;
  playerDied: boolean;
  enemyDied: boolean;
  compactCount: number;
  firstTechnique?: number;
  ended: boolean;
}

function round(number: number, start: number, playerDied: boolean, enemyDied: boolean): RoundRange {
  return {
    id: `round-${number}`,
    number,
    start,
    end: start,
    playerDeadAtStart: playerDied,
    enemyDeadAtStart: enemyDied,
    playerDied,
    enemyDied,
    compactCount: 0,
    ended: false,
  };
}

function updateRange(
  current: RoundRange,
  index: number,
  path: string,
  meta: CombatLogEntry['meta'],
  state: CombatLogEntry['state'],
) {
  if (meta?.roundEnd) {
    current.ended = true;
    current.compactCount++;
    return;
  }
  current.end = index + 1;
  if (meta?.techniqueName) {
    current.firstTechnique ??= index;
    current.compactCount++;
  } else if (current.firstTechnique === undefined) current.compactCount++;
  if (path === 'combat.nextEnemy') current.enemyDied = false;
  if (state?.player) current.playerDied = state.player.hp <= 0;
  if (state?.enemy) current.enemyDied = state.enemy.hp <= 0;
}

// Only the round being scrubbed needs checkpoints. Live recording does no extra work.
const SCRUB_BLOCK = 512;

/** Only the unfinished round changes. Finished ranges can key viewport caches. */
export class CombatLogIndex {
  readonly completed: RoundRange[] = [];
  private scrub?: { source: RoundRange; blocks: RoundRange[] };
  private current = round(1, 0, false, false);
  append(entry: CombatLogEntry, index: number) {
    const current = this.current;
    updateRange(current, index, entry.path, entry.meta, entry.state);
    if (current.ended) {
      this.completed.push(current);
      this.current = round(current.number + 1, index + 1, current.playerDied, current.enemyDied);
    }
  }
  ranges(log: CombatLogView, length: number): RoundRange[] {
    if (length < log.length) {
      let lo = 0;
      let hi = this.completed.length;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (this.completed[mid].end < length) lo = mid + 1;
        else hi = mid;
      }
      const result = this.completed.slice(0, lo);
      const partial = this.completed[lo] ?? this.current;
      if (partial.start < length) {
        if (this.scrub?.source !== partial) {
          this.scrub = {
            source: partial,
            blocks: [
              round(
                partial.number,
                partial.start,
                partial.playerDeadAtStart,
                partial.enemyDeadAtStart,
              ),
            ],
          };
        }
        const blocks = this.scrub.blocks;
        const block = Math.floor((length - partial.start) / SCRUB_BLOCK);
        const available = Math.min(block, blocks.length - 1);
        const tail = { ...blocks[available] };
        visitCombatLogFields(
          log,
          partial.start + available * SCRUB_BLOCK,
          (_entity, _effects, meta, state, i, path) => {
            updateRange(tail, i, path, meta, state);
            if (i + 1 === partial.start + blocks.length * SCRUB_BLOCK) blocks.push({ ...tail });
          },
          length,
        );
        result.push(tail);
      }
      return result;
    }
    const result = this.completed.slice();
    if (this.current.end > this.current.start) result.push({ ...this.current });
    return result;
  }
}

const indexes = new WeakMap<CombatLogView, CombatLogIndex>();
export function registerCombatLog(log: CombatLogView) {
  const index = new CombatLogIndex();
  indexes.set(log, index);
  return index;
}

export function combatLogRanges(log: CombatLogView, length = log.length) {
  const recorded = indexes.get(log);
  if (recorded) return recorded.ranges(log, length);
  const index = new CombatLogIndex();
  for (let i = 0; i < log.length; i++) index.append(log.at(i)!, i);
  return index.ranges(log, length);
}
