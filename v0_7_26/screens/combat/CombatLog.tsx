import { ReplayLog, combatLogPath, visitCombatLogFields, type FieldVisitor } from '../../combat/replayLog';
import { combatLogRanges, type RoundRange } from '../../combat/combatLogIndex';
import { useTheme } from '@mui/material/styles';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography, Button, Menu, MenuItem, Pagination } from '@mui/material';
import { FileDownload, UnfoldMore, UnfoldLess, ArrowDropDown, ListAlt } from '@mui/icons-material';
import { useRef, useCallback, useMemo, useState, useEffect } from 'react';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';
import { GameDialog } from '../../components/game/GameDialog';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { t } from '../../util/translation';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { exportCombatLog } from './combatLogExport';
import { CombatLogEffects, CombatLogEntry, CombatLogView } from '../../types/combat';
import { EntityType } from '../../types/entity';
import { formatNumber } from '../../util/formatNumber';

// ─── Compact mode types ───────────────────────────────────────────────────────

interface CompactEffects {
  damage: number;
  healing: number;
  barrier: number;
  temporaryHealth: number;
  toxicity: number;
  buffsCreated: Record<string, number>;
  buffsInflicted: Record<string, number>;
  buffsConsumed: Record<string, number>;
}

interface CompactTechnique {
  kind: 'technique';
  name: string;
  ownerEntity: EntityType;
  failed: boolean;
  failedResource?: string;
  /** True when this technique caused the opposing entity to die (issue #10259). */
  killedTarget: boolean;
  effects: CompactEffects;
}

interface CompactRound {
  kind: 'round';
  number: number;
}

interface CompactEntry {
  kind: 'entry';
  message: CombatLogEntry['message'];
}

type CompactItem = CompactTechnique | CompactRound | CompactEntry;

// ─── Detailed mode types ──────────────────────────────────────────────────────

interface LogTreeNode {
  path: string;
  message: CombatLogEntry['message'];
  isDeath: boolean;
  ownerEntity: EntityType;
  isHeader: boolean;
  killedTarget?: boolean;
  killedTurn?: boolean;

  id: string;
  hasChildren: boolean;
  hasDescendantDeath: boolean;
  hasDescendantKill?: boolean;
}

type DetailedRow =
  | {
      type: 'round';
      id: string;
      number: number;
      hasDeath: boolean;
      isExpanded: boolean;
    }
  | { type: 'treenode'; node: LogTreeNode; depth: number; isExpanded: boolean };

// ─── Shared helpers ───────────────────────────────────────────────────────────

function isPlayerSide(entity: EntityType): boolean {
  return entity === 'Player' || entity === 'PlayerParty' || entity === 'Lifeform';
}

function getEntityLabel(entity: EntityType): string {
  if (entity === 'Player') return t('You');
  if (entity === 'PlayerParty' || entity === 'Lifeform') return t('Ally');
  return t('Enemy');
}

function getEntityColor(entity: EntityType): string {
  if (entity === 'Player') return '#4caf50';
  if (entity === 'PlayerParty' || entity === 'Lifeform') return '#8bc34a';
  if (entity === 'Enemy' || entity === 'EnemyParty') return '#ef5350';
  return 'rgba(255,255,255,0.6)';
}

// ─── Compact builders ─────────────────────────────────────────────────────────

function mergeEffects(target: CompactEffects, effects: CombatLogEffects): void {
  target.damage += effects.damage ?? 0;
  target.healing += effects.healing ?? 0;
  target.barrier += effects.barrier ?? 0;
  target.temporaryHealth += effects.temporaryHealth ?? 0;
  target.toxicity += effects.toxicity ?? 0;
  for (const [name, count] of Object.entries(effects.buffsCreated ?? {})) {
    target.buffsCreated[name] = (target.buffsCreated[name] ?? 0) + count;
  }
  for (const [name, count] of Object.entries(effects.buffsInflicted ?? {})) {
    target.buffsInflicted[name] = (target.buffsInflicted[name] ?? 0) + count;
  }
  for (const [name, count] of Object.entries(effects.buffsConsumed ?? {})) {
    target.buffsConsumed[name] = (target.buffsConsumed[name] ?? 0) + count;
  }
}

function compactRound(range: RoundRange) {
  const items: CompactItem[] = [];
  let current: CompactTechnique | null = null;
  // Tracks the entity's CURRENT actual death state (HP <= 0) per the most
  // recent snapshot. Used to confirm a candidate death only if the entity
  // is STILL dead at round-end (issue #10476).
  let playerActuallyDead = range.playerDeadAtStart;
  let enemyActuallyDead = range.enemyDeadAtStart;
  // The technique that is a candidate killing blow for this round. Resolved
  // at round-end: confirmed only if the opposing entity is still dead then,
  // otherwise dropped (a reactive heal like Bleeding Mark undoes the kill).
  let pendingKiller: CompactTechnique | null = null;
  // True once any technique in this round has already been marked killedTarget.
  // Prevents subsequent techniques from being re-marked when the entity is
  // already known dead.
  let killConfirmedThisRound = false;

  const pushCurrent = () => {
    if (current) {
      items.push(current);
      current = null;
    }
  };

  const finishCurrent = () => {
    if (!current) return;
    // Confirm the pending killing blow only if the opposing entity is STILL
    // dead when this technique ends (round-end, or the next technique
    // starts). A reactive heal landing between then and now (e.g. Bleeding
    // Mark's stack heal from the same damageSelf call) demotes the mark
    // (issue #10476).
    if (pendingKiller === current) {
      const ownerIsPlayer = isPlayerSide(current.ownerEntity);
      const confirmedKiller =
        (playerActuallyDead && !ownerIsPlayer) || (enemyActuallyDead && ownerIsPlayer);
      if (confirmedKiller) {
        current.killedTarget = true;
        killConfirmedThisRound = true;
      }
      pendingKiller = null;
    }
  };

  const append: FieldVisitor = (entity, effects, meta, state, _index, path) => {
    if (path === 'combat.nextEnemy') {
      enemyActuallyDead = false;
      pendingKiller = null;
      killConfirmedThisRound = false;
    }
    // Update actual death state from the latest snapshot. A reactive heal in
    // the same damageSelf call will land on a later entry whose snapshot
    // shows HP > 0, so the entity is treated as revived (issue #10476).
    if (state?.player?.hp !== undefined) playerActuallyDead = state.player.hp <= 0;
    if (state?.enemy?.hp !== undefined) enemyActuallyDead = state.enemy.hp <= 0;
    if (meta?.techniqueName) {
      finishCurrent();
      pushCurrent();
      current = {
        kind: 'technique',
        name: meta.techniqueName,
        ownerEntity: entity,
        failed: meta.failed ?? false,
        failedResource: meta.failedResource,
        killedTarget: false,
        effects: {
          damage: 0,
          healing: 0,
          barrier: 0,
          temporaryHealth: 0,
          toxicity: 0,
          buffsCreated: {},
          buffsConsumed: {},
          buffsInflicted: {},
        },
      };
      if (!meta.failed && effects) {
        mergeEffects(current.effects, effects);
      }
      return;
    }
    if (current && !current.failed && meta?.failed) {
      current.failed = true;
      current.failedResource = meta.failedResource;
      return;
    }
    if (current && !current.failed && effects) {
      const ownerPlayer = isPlayerSide(current.ownerEntity);
      const entryPlayer = isPlayerSide(entity);
      // Issue #10378: only fold entries whose source matches the active technique.
      const sameSource = !effects.source || effects.source === current.name;
      if (ownerPlayer === entryPlayer && sameSource) {
        mergeEffects(current.effects, effects);
      }
      // If the opposing entity just died (HP <= 0 in this entry's snapshot)
      // AND the technique's owner is on the OTHER side, mark the active
      // technique as the pending killing blow. Only confirmed at round-end
      // if the entity is STILL dead then (issue #10476).
      const opposingDiedThisEntry =
        (!ownerPlayer && playerActuallyDead) || (ownerPlayer && enemyActuallyDead);
      // An empty source can be an end-of-round buff tick. Do not attribute it
      // to the last technique merely because that technique is still current.
      const sourceMatchesTechnique = !!effects?.source && effects.source === current.name;
      if (
        opposingDiedThisEntry &&
        sourceMatchesTechnique &&
        pendingKiller === null &&
        !killConfirmedThisRound
      ) {
        pendingKiller = current;
      }
    }
  };

  function itemsAtEnd(): CompactItem[] {
    if (!current) return items;
    const killedTarget =
      pendingKiller === current &&
      (isPlayerSide(current.ownerEntity) ? enemyActuallyDead : playerActuallyDead);
    return [...items, { ...current, killedTarget: current.killedTarget || killedTarget }];
  }
  return { append, itemsAtEnd };
}

function buildCompactItems(log: CombatLogView, range: RoundRange): CompactItem[] {
  const round = compactRound(range);
  visitCombatLogFields(log, range.start, round.append, range.end);
  return round.itemsAtEnd();
}

// ─── Detailed builders ────────────────────────────────────────────────────────

/**
 * Indexes nesting depth as rows are requested.
 * An entry at path Q is a child of an entry at path P if Q.startsWith(P + '.').
 * Entries at the same path level become siblings.
 */
function indexDetailedRound(log: CombatLogView, range: RoundRange) {
  const size = range.end - range.start;
  const depth = new Uint32Array(size);
  const stack: { offset: number; prefix: string }[] = [];
  let indexed = 0;
  const ensureDepth = (index: number) => {
    while (indexed <= index) {
      const path = combatLogPath(log, range.start + indexed);
      while (stack.length && !path.startsWith(stack[stack.length - 1].prefix)) stack.pop();
      depth[indexed] = stack.length;
      stack.push({ offset: indexed++, prefix: path + '.' });
    }
  };
  const deaths = new Set<number>();
  const kills = new Set<number>();
  const turns = new Set<number>();
  const deathAncestors = new Set<number>();
  const killAncestors = new Set<number>();
  let playerActuallyDead = range.playerDeadAtStart;
  let enemyActuallyDead = range.enemyDeadAtStart;
  let lastTechniqueIdx = -1;
  let lastTechniqueName: string | undefined;
  let lastTurnHeaderIdx = -1;
  // Per-round candidate death/kill marks are deferred until round-end so they
  // only fire if the entity is STILL dead then. Reactive heals landing later
  // in the same damageSelf call clear these candidates (issue #10476).
  let playerCandidateDeathIdx = -1;
  let playerCandidateKilledTargetIdx = -1;
  let playerCandidateKilledTurnIdx = -1;
  let enemyCandidateDeathIdx = -1;
  let enemyCandidateKilledTargetIdx = -1;
  let enemyCandidateKilledTurnIdx = -1;

  if (range.playerDied || range.enemyDied)
    visitCombatLogFields(
      log,
      range.start,
      (_entity, effects, meta, state, index, path) => {
        if (path === 'combat.nextEnemy') {
          enemyActuallyDead = false;
          enemyCandidateDeathIdx = -1;
          enemyCandidateKilledTargetIdx = -1;
          enemyCandidateKilledTurnIdx = -1;
        }
        // Update the actual death state from this entry's snapshot. A reactive
        // heal in the same damageSelf call appears on a later entry with HP > 0,
        // flipping the flag back before the round ends.
        const playerWasAlive = !playerActuallyDead;
        const enemyWasAlive = !enemyActuallyDead;
        if (state?.player?.hp !== undefined) playerActuallyDead = state.player.hp <= 0;
        if (state?.enemy?.hp !== undefined) enemyActuallyDead = state.enemy.hp <= 0;

        const idx = index - range.start;
        if (meta?.turnHeader) lastTurnHeaderIdx = idx;
        if (meta?.techniqueName) {
          lastTechniqueIdx = idx;
          lastTechniqueName = meta.techniqueName;
        }

        // Record the latest alive→dead transition as the candidate. If the
        // entity is later revived in the same round and dies again, the new
        // transition overwrites the previous one. Only the FINAL candidate is
        // promoted at round-end (issue #10476).
        if (playerWasAlive && playerActuallyDead) {
          playerCandidateDeathIdx = idx;
          // Buff damage can have no source, so the last technique is not reliable
          // evidence that it caused the death.
          const sourceMatchesTechnique = !!effects?.source && effects.source === lastTechniqueName;
          playerCandidateKilledTargetIdx = sourceMatchesTechnique ? lastTechniqueIdx : -1;
          playerCandidateKilledTurnIdx = lastTurnHeaderIdx;
        }
        if (enemyWasAlive && enemyActuallyDead) {
          enemyCandidateDeathIdx = idx;
          const sourceMatchesTechnique = !!effects?.source && effects.source === lastTechniqueName;
          enemyCandidateKilledTargetIdx = sourceMatchesTechnique ? lastTechniqueIdx : -1;
          enemyCandidateKilledTurnIdx = lastTurnHeaderIdx;
        }
      },
      range.end,
    );

  // Confirm a candidate death only if the entity is STILL dead at round-end.
  // A reactive heal landing on a later entry in this round (e.g. Bleeding
  // Mark's stack heal) leaves the candidate un-promoted (issue #10476).
  if (playerActuallyDead && playerCandidateDeathIdx >= 0) {
    deaths.add(playerCandidateDeathIdx);
    if (playerCandidateKilledTargetIdx >= 0) {
      kills.add(playerCandidateKilledTargetIdx);
    }
    if (playerCandidateKilledTurnIdx >= 0) {
      turns.add(playerCandidateKilledTurnIdx);
    }
  }
  if (enemyActuallyDead && enemyCandidateDeathIdx >= 0) {
    deaths.add(enemyCandidateDeathIdx);
    if (enemyCandidateKilledTargetIdx >= 0) {
      kills.add(enemyCandidateKilledTargetIdx);
    }
    if (enemyCandidateKilledTurnIdx >= 0) {
      turns.add(enemyCandidateKilledTurnIdx);
    }
  }
  const deathExpandIds: string[] = [];
  const id = (offset: number) => `${range.id}-n${offset}`;
  const firstDeath = Math.min(...deaths);
  for (const marked of [...new Set([...deaths, ...kills, ...turns])].sort((a, b) => a - b)) {
    ensureDepth(marked);
    for (const { offset: ancestor } of stack) {
      if (deaths.has(marked)) deathAncestors.add(ancestor);
      if (kills.has(marked) || turns.has(marked)) killAncestors.add(ancestor);
      if (marked === firstDeath && ancestor !== marked) deathExpandIds.push(id(ancestor));
    }
  }
  const row = (offset: number, isExpanded: boolean): DetailedRow => {
    ensureDepth(offset);
    const entry = log.at(range.start + offset)!;
    return {
      type: 'treenode',
      depth: depth[offset],
      isExpanded,
      node: {
        id: id(offset),
        path: entry.path,
        message: entry.message,
        ownerEntity: entry.entity,
        isHeader: !!(entry.meta?.techniqueName || entry.meta?.turnHeader),
        hasChildren:
          offset + 1 < size &&
          combatLogPath(log, range.start + offset + 1).startsWith(entry.path + '.'),
        isDeath: deaths.has(offset),
        killedTarget: kills.has(offset),
        killedTurn: turns.has(offset),
        hasDescendantDeath: deathAncestors.has(offset),
        hasDescendantKill: killAncestors.has(offset),
      },
    };
  };
  return { row, hasDeath: deaths.size > 0, deathExpandIds, firstDeath };
}

interface CombatLogProps {
  log: CombatLogView;
  length?: number;
  exportSignal?: () => AbortSignal;
  mode: 'compact' | 'detailed';
  onClose?: () => void;
}

export const CombatLog: React.FC<CombatLogProps> = ({
  log,
  length = log.length,
  exportSignal,
  mode,
  onClose,
}) => {
  const inlineStyleTheme = useTheme();

  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const compactScrollerRef = useRef<HTMLElement | null>(null);
  const compactLogAtBottomRef = useRef(true);

  const handleCompactLogScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const scroller = event.currentTarget;
    compactLogAtBottomRef.current =
      scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 1;
  }, []);

  const [showAdvanced, setShowAdvanced] = useState(false);

  // Compact
  const ranges = useMemo(() => combatLogRanges(log, length), [log, length]);
  const liveCompact = useMemo(
    () =>
      new Map<
        number,
        {
          end: number;
          round: ReturnType<typeof compactRound>;
        }
      >(),
    [log],
  );
  useEffect(() => {
    if (!(log instanceof ReplayLog) || mode !== 'compact' || showAdvanced) return;
    // While this view is open, fold fresh rows into technique totals before eviction.
    // Joining mid-round leaves just that first partial round to the ordinary reader.
    let nextStart = log.length;
    let current: ReturnType<typeof liveCompact.get>;
    return log.subscribe((entry, index) => {
      if (entry.meta?.roundEnd) {
        nextStart = index + 1;
        current = undefined;
        return;
      }
      if (index === nextStart) {
        const range = combatLogRanges(log).at(-1);
        if (range?.start === index) {
          current = { end: index, round: compactRound(range) };
          if (liveCompact.size >= 3) {
            const oldest = liveCompact.keys().next();
            if (!oldest.done) liveCompact.delete(oldest.value);
          }
          liveCompact.set(index, current);
        }
      }
      if (current) {
        current.round.append(
          entry.entity,
          entry.effects,
          entry.meta,
          entry.state,
          index,
          entry.path,
        );
        current.end = index + 1;
      }
    });
  }, [log, liveCompact, mode, showAdvanced]);
  const compactItems = useMemo(() => {
    let length = 0;
    const ends = ranges.map((range) => (length += range.compactCount));
    const pages = new Map<RoundRange, CompactItem[]>();
    const at = (index: number): CompactItem => {
      let lo = 0;
      let hi = ends.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (index < ends[mid]) hi = mid;
        else lo = mid + 1;
      }
      const range = ranges[lo];
      const offset = index - (ends[lo - 1] ?? 0);
      if (range.ended && offset === range.compactCount - 1)
        return { kind: 'round', number: range.number };
      if (range.start + offset < (range.firstTechnique ?? range.end))
        return { kind: 'entry', message: log.at(range.start + offset)!.message };
      let items = pages.get(range);
      if (!items) {
        const live = liveCompact.get(range.start);
        items = live?.end === range.end ? live.round.itemsAtEnd() : buildCompactItems(log, range);
        if (pages.size >= 3) pages.clear();
        pages.set(range, items);
      }
      return items[offset - ((range.firstTechnique ?? range.end) - range.start)];
    };
    return { length, at };
  }, [log, ranges, liveCompact]);

  const previousCompactItemsRef = useRef(compactItems);
  const compactLogWasAtBottomRef = useRef(true);
  if (previousCompactItemsRef.current !== compactItems) {
    compactLogWasAtBottomRef.current = compactLogAtBottomRef.current;
    previousCompactItemsRef.current = compactItems;
  }

  useEffect(() => {
    if (
      mode !== 'compact' ||
      showAdvanced ||
      !compactLogWasAtBottomRef.current ||
      compactItems.length === 0
    ) {
      return;
    }

    // Compact actions can grow the last row without changing the list count.
    // Wait for Virtuoso to measure that row before following the new bottom.
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const scroller = compactScrollerRef.current;
        if (scroller) {
          scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [compactItems, mode, showAdvanced]);

  // Detailed
  // Only index paths for rounds near the viewport. A long seal fight can have
  // millions of entries even though Virtuoso displays just a few dozen rows.
  const trees = useMemo(() => new Map<RoundRange, ReturnType<typeof indexDetailedRound>>(), [log]);
  const getRound = useCallback(
    (range: RoundRange) => {
      let round = trees.get(range);
      if (!round) {
        round = indexDetailedRound(log, range);
        if (trees.size >= 3) {
          const oldest = trees.keys().next();
          if (!oldest.done) trees.delete(oldest.value);
        }
        trees.set(range, round);
      }
      return round;
    },
    [log, trees],
  );
  // Millions of expanded rows can exceed Chromium's maximum scrollable height.
  // Start long logs with round headers and leave the latest round open.
  const [autoCollapseRounds, setAutoCollapseRounds] = useState(true);
  const overviewEnd = autoCollapseRounds && length > 100000 ? (ranges.at(-1)?.start ?? 0) : 0;
  const [collapsedThrough, setCollapsedThrough] = useState(0);
  const roundsCollapsedThrough = Math.max(overviewEnd, collapsedThrough);
  const [toggles, setToggles] = useState<Set<string>>(() => new Set());
  const [pendingScrollRoundId, setPendingScrollRoundId] = useState<string | null>(null);

  const flatRows = useMemo(() => {
    const offsets = new Map<string, number>();
    const detailedRanges =
      mode === 'detailed' || showAdvanced ? ranges.filter((r) => r.end > r.start) : [];
    const starts: number[] = [];
    const visibleOffsets = new Map<RoundRange, number[]>();
    const roundsWithToggledNodes = new Set<string>();
    for (const id of toggles) {
      const node = id.indexOf('-n');
      if (node >= 0) roundsWithToggledNodes.add(id.slice(0, node));
    }
    const nodeExpanded = (range: RoundRange, offset: number) =>
      range.start + offset >= collapsedThrough !== toggles.has(`${range.id}-n${offset}`);
    let length = 0;
    for (const range of detailedRanges) {
      offsets.set(range.id, length);
      starts.push(length);
      const closed = range.start < roundsCollapsedThrough !== toggles.has(range.id);
      if (closed) length++;
      else if (range.start < collapsedThrough || roundsWithToggledNodes.has(range.id)) {
        const offsets: number[] = [];
        for (let i = range.start; i < range.end;) {
          const offset = i - range.start;
          offsets.push(offset);
          const path = combatLogPath(log, i++);
          if (!nodeExpanded(range, offset)) {
            const prefix = path + '.';
            while (i < range.end && combatLogPath(log, i).startsWith(prefix)) i++;
          }
        }
        visibleOffsets.set(range, offsets);
        length += offsets.length + 1;
      } else length += 1 + range.end - range.start;
    }
    const at = (index: number): DetailedRow => {
      let low = 0;
      let high = starts.length;
      while (low + 1 < high) {
        const mid = (low + high) >>> 1;
        if (starts[mid] <= index) low = mid;
        else high = mid;
      }
      const range = detailedRanges[low];
      if (index === starts[low]) {
        return {
          type: 'round',
          id: range.id,
          number: range.number,
          hasDeath: (range.playerDied || range.enemyDied) && getRound(range).hasDeath,
          isExpanded: range.start >= roundsCollapsedThrough !== toggles.has(range.id),
        };
      }
      const position = index - starts[low] - 1;
      const offset = visibleOffsets.get(range)?.[position] ?? position;
      return getRound(range).row(offset, nodeExpanded(range, offset));
    };
    const deathRow = (range: RoundRange) => {
      const first = getRound(range).firstDeath;
      const visible = visibleOffsets.get(range);
      return Number.isFinite(first)
        ? (offsets.get(range.id) ?? 0) + 1 + (visible ? visible.indexOf(first) : first)
        : undefined;
    };
    return { length, offsets, at, deathRow };
  }, [
    ranges,
    mode,
    showAdvanced,
    toggles,
    collapsedThrough,
    roundsCollapsedThrough,
    getRound,
    log,
  ]);

  // Chromium caps the pixel height of one scroll area. Keep every expanded
  // row reachable even when a fight exceeds that height by millions of rows.
  const pageSize = 25000;
  const pageCount = Math.max(1, Math.ceil(flatRows.length / pageSize));
  const [selectedPage, setSelectedPage] = useState<number>();
  const page = Math.min(selectedPage ?? (mode === 'compact' ? pageCount : 1), pageCount);
  const pageStart = (page - 1) * pageSize;
  const pageLength = Math.min(pageSize, flatRows.length - pageStart);
  const scrollToRow = useCallback(
    (index: number, align: 'start' | 'center') => {
      const targetPage = Math.floor(index / pageSize) + 1;
      if (targetPage !== page) {
        setSelectedPage(targetPage);
        return false;
      }
      virtuosoRef.current?.scrollToIndex({ index: index - pageStart, align });
      return true;
    },
    [page, pageStart],
  );
  const pagination =
    pageCount > 1 ? (
      <Pagination
        size="small"
        count={pageCount}
        page={page}
        onChange={(_, value) => setSelectedPage(value)}
      />
    ) : null;

  useEffect(() => {
    if (!pendingScrollRoundId) return;
    const idx = flatRows.offsets.get(pendingScrollRoundId) ?? -1;
    if (idx >= 0 && !scrollToRow(idx, 'start')) return;
    setPendingScrollRoundId(null);
  }, [flatRows, pendingScrollRoundId, scrollToRow]);

  const [jumpMenuAnchor, setJumpMenuAnchor] = useState<HTMLElement | null>(null);
  const [jumpFilter, setJumpFilter] = useState('');
  const [pendingDeathScrollRoundId, setPendingDeathScrollRoundId] = useState<string | null>(null);

  const filteredJumpPoints = useMemo(() => {
    if (!jumpMenuAnchor) return [];
    const lower = jumpFilter.toLowerCase();
    return ranges.filter(
      (r) =>
        r.end > r.start &&
        (!lower || t('Round {n}', { n: r.number }).toLowerCase().includes(lower)),
    );
  }, [ranges, jumpMenuAnchor, jumpFilter]);

  useEffect(() => {
    if (!pendingDeathScrollRoundId) return;
    const roundIdx = flatRows.offsets.get(pendingDeathScrollRoundId) ?? -1;
    if (roundIdx >= 0) {
      const range = ranges.find((r) => r.id === pendingDeathScrollRoundId);
      if (!scrollToRow((range && flatRows.deathRow(range)) ?? roundIdx, 'center')) return;
    }
    setPendingDeathScrollRoundId(null);
  }, [flatRows, ranges, pendingDeathScrollRoundId, scrollToRow]);

  const toggle = useCallback((id: string) => {
    setToggles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setAutoCollapseRounds(false);
    setCollapsedThrough(0);
    setToggles(new Set());
  }, []);
  const collapseAll = useCallback(() => {
    setAutoCollapseRounds(false);
    setCollapsedThrough(length);
    setToggles(new Set());
  }, [length]);

  const jumpToRound = useCallback(
    (roundId: string) => {
      const round = ranges.find((r) => r.id === roundId);
      setJumpMenuAnchor(null);
      if (!round) return;
      const hasDeath = round.playerDied || round.enemyDied;
      setToggles((prev) => {
        const next = new Set(prev);
        const open = (id: string, position: number) => {
          if (position < (id === roundId ? roundsCollapsedThrough : collapsedThrough)) next.add(id);
          else next.delete(id);
        };
        open(roundId, round.start);
        if (hasDeath) {
          for (const id of getRound(round).deathExpandIds)
            open(id, round.start + Number(id.slice(id.lastIndexOf('-n') + 2)));
        }
        return next;
      });
      if (hasDeath) setPendingDeathScrollRoundId(roundId);
      else setPendingScrollRoundId(roundId);
    },
    [ranges, collapsedThrough, roundsCollapsedThrough, getRound],
  );

  const handleJumpMenuKey = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setJumpFilter((prev) => prev + e.key);
        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'Backspace') {
        setJumpFilter((prev) => prev.slice(0, -1));
        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'Delete') {
        setJumpFilter('');
        e.preventDefault();
        e.stopPropagation();
      }
    },
    [],
  );

  // ─── Compact renderer ───────────────────────────────────────────────────────

  const jumpListContent = filteredJumpPoints.map((jp) => (
    <MenuItem
      key={jp.id}
      dense
      onClick={() => jumpToRound(jp.id)}
      sx={{ fontSize: '0.8rem', gap: 0.5 }}
    >
      <Typography variant="inherit" sx={{ flexGrow: 1 }}>
        {t('Round {n}', { n: jp.number })}
      </Typography>
      {jp.playerDied && (
        <Box component="span" sx={{ color: '#ef5350' }}>
          💀
        </Box>
      )}
      {jp.enemyDied && (
        <Box component="span" sx={{ color: '#4caf50' }}>
          💀
        </Box>
      )}
    </MenuItem>
  ));

  const compactItemContent = useCallback(
    (index: number) => {
      const item = compactItems.at(index);

      if (item.kind === 'round') {
        return (
          <Typography
            sx={{
              color: 'rgba(255,255,255,0.35)',
              fontSize: '0.7rem',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              mt: 0.5,
              pt: 0.5,
              letterSpacing: '0.05em',
            }}
          >
            {t('Round {n}', { n: item.number })}
          </Typography>
        );
      }

      if (item.kind === 'entry') {
        return (
          <Box sx={{ pl: 0.5, mb: 0.5 }}>
            <Typography>{parseTooltipLine(t(item.message))}</Typography>
          </Box>
        );
      }

      const { effects } = item;
      const entityColor = getEntityColor(item.ownerEntity);
      const entityLabel = getEntityLabel(item.ownerEntity);
      const effectRow = (content: string) => <Typography>{parseTooltipLine(content)}</Typography>;

      return (
        <Box sx={{ mb: 0.75 }}>
          <Typography>
            <Box
              component="span"
              sx={{ fontWeight: 'bold' }}
              style={{
                color: entityColor,
              }}
            >
              {entityLabel}
            </Box>
            {': '}
            <strong>{t(item.name)}</strong>
            {item.killedTarget && (
              <Box component="span" sx={{ color: '#ef5350', ml: 0.5 }}>
                💀
              </Box>
            )}
            {item.failed && (
              <Box component="span" sx={{ color: '#ff9800', ml: 0.5 }}>
                {item.failedResource
                  ? t('[Failed: {resource}]', { resource: item.failedResource })
                  : t('[Failed]')}
              </Box>
            )}
          </Typography>
          {!item.failed && (
            <Box sx={{ pl: 1.5 }}>
              {effects.damage > 0 &&
                effectRow(
                  `&nbsp;&nbsp;Damage: <num>${formatNumber(Math.floor(effects.damage))}</num>`,
                )}
              {effects.healing > 0 &&
                effectRow(
                  `&nbsp;&nbsp;Healing: <num>${formatNumber(Math.floor(effects.healing))}</num>`,
                )}
              {effects.barrier > 0 &&
                effectRow(
                  `&nbsp;&nbsp;Barrier: <num>${formatNumber(Math.floor(effects.barrier))}</num>`,
                )}
              {effects.temporaryHealth > 0 &&
                effectRow(
                  `&nbsp;&nbsp;Temp Health: <num>${formatNumber(Math.floor(effects.temporaryHealth))}</num>`,
                )}
              {effects.toxicity > 0 &&
                effectRow(
                  `&nbsp;&nbsp;+<num>${formatNumber(Math.floor(effects.toxicity))}</num> Toxicity`,
                )}
              {effects.toxicity < 0 &&
                effectRow(
                  `&nbsp;&nbsp;Cleansed <num>${formatNumber(Math.floor(-effects.toxicity))}</num> Toxicity`,
                )}
              {Object.entries(effects.buffsCreated).map(([name, count]) => (
                <Typography key={`c-${name}`}>
                  {parseTooltipLine(
                    `&nbsp;&nbsp;Gained: <itm>${t(name)}</itm> \u00d7<num>${count}</num>`,
                  )}
                </Typography>
              ))}
              {Object.entries(effects.buffsInflicted).map(([name, count]) => (
                <Typography key={`c-${name}`}>
                  {parseTooltipLine(
                    `&nbsp;&nbsp;Inflicted: <itm>${t(name)}</itm> \u00d7<num>${count}</num>`,
                  )}
                </Typography>
              ))}
              {Object.entries(effects.buffsConsumed).map(([name, count]) => (
                <Typography key={`x-${name}`}>
                  {parseTooltipLine(
                    `&nbsp;&nbsp;Consumed: <itm>${t(name)}</itm> \u00d7<num>${count}</num>`,
                  )}
                </Typography>
              ))}
            </Box>
          )}
        </Box>
      );
    },
    [compactItems],
  );

  // ─── Detailed renderer ──────────────────────────────────────────────────────

  const detailedItemContent = useCallback(
    (index: number) => {
      const row = flatRows.at(pageStart + index);

      // ── Round ──
      if (row.type === 'round') {
        return (
          <Box
            role="button"
            tabIndex={0}
            onClick={() => toggle(row.id)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              borderTop: '1px solid rgba(255,255,255,0.15)',
              borderBottom: '1px solid rgba(255,255,255,0.15)',
              py: 0.75,
              px: 2,
              mt: 1,
              backgroundColor: 'var(--afnm-combatlog-14-0)',
              '&:hover': {
                backgroundColor: 'var(--afnm-combatlog-14-1)',
              },
              userSelect: 'none',
            }}
            style={cssVariableStyle({
              '--afnm-combatlog-14-0': row.hasDeath
                ? 'rgba(180,30,30,0.15)'
                : 'rgba(255,255,255,0.04)',
              '--afnm-combatlog-14-1': row.hasDeath
                ? 'rgba(180,30,30,0.25)'
                : 'rgba(255,255,255,0.08)',
            })}
          >
            <Typography sx={{ fontWeight: 'bold', flexGrow: 1 }}>
              {row.isExpanded ? '▾' : '▸'} {t('Round {n}', { n: row.number })}
              {row.hasDeath && (
                <Box
                  component="span"
                  sx={{
                    ml: 1,
                    color: '#ef5350',
                    fontSize: '0.95rem',
                    fontWeight: 'bold',
                  }}
                >
                  💀 {t('Fatal')}
                </Box>
              )}
            </Typography>
          </Box>
        );
      }

      if (row.type === 'treenode') {
        const { node, depth, isExpanded } = row;
        const hasChildren = node.hasChildren;
        const pl = 2 + depth * 2;
        return (
          <Box
            role="button"
            tabIndex={0}
            onClick={() => hasChildren && toggle(node.id)}
            sx={{
              pr: 2,
              '&:where([data-afnm-combatlog-style-18-0="true"]):hover': {
                backgroundColor: 'var(--afnm-selector-combatlog-17-0)',
              },
              userSelect: 'none',
              backgroundColor: 'var(--combat-log-row-background, transparent)',
            }}
            style={cssVariableStyle({
              '--afnm-selector-combatlog-17-0':
                node.isDeath || node.killedTarget
                  ? 'rgba(180,30,30,0.28)'
                  : node.isHeader
                    ? node.hasDescendantDeath || node.hasDescendantKill || node.killedTurn
                      ? 'rgba(180,30,30,0.2)'
                      : 'rgba(255,255,255,0.04)'
                    : 'rgba(255,255,255,0.03)',
              cursor: hasChildren ? 'pointer' : 'default',
              paddingLeft: inlineStyleTheme.spacing(pl),
              ...(node.isHeader
                ? {
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                    borderLeft: `3px solid ${getEntityColor(node.ownerEntity)}`,
                  }
                : {}),
              ...(node.isDeath || node.killedTarget
                ? {
                    '--combat-log-row-background': 'rgba(180,30,30,0.25)',
                    borderLeft: '3px solid #ef5350',
                  }
                : node.hasDescendantDeath || node.hasDescendantKill || node.killedTurn
                  ? {
                      '--combat-log-row-background': node.isHeader
                        ? 'rgba(180,30,30,0.18)'
                        : 'rgba(180,30,30,0.08)',
                    }
                  : {}),
              paddingTop: inlineStyleTheme.spacing(node.isHeader ? 0.9 : 0.7),
              paddingBottom: inlineStyleTheme.spacing(node.isHeader ? 0.9 : 0.7),
            })}
            data-afnm-combatlog-style-18-0={hasChildren ? 'true' : 'false'}
          >
            <Typography
              style={{
                fontWeight: node.isHeader ? 'bold' : undefined,
              }}
            >
              <Box
                component="span"
                sx={{ display: 'inline-block', width: '1em', textAlign: 'center' }}
              >
                {hasChildren ? (isExpanded ? '▾' : '▸') : ''}
              </Box>{' '}
              {parseTooltipLine(t(node.message))}
              {(node.isDeath ||
                node.killedTarget ||
                node.killedTurn ||
                (node.isHeader && (node.hasDescendantDeath || node.hasDescendantKill))) && (
                <Box
                  component="span"
                  sx={{
                    ml: 0.75,
                    color: '#ef5350',
                    fontSize: '0.95rem',
                  }}
                  style={{
                    fontWeight: node.isDeath || node.killedTarget ? 'bold' : undefined,
                  }}
                >
                  💀{' '}
                  {node.isDeath ? t('Killed') : node.killedTarget ? t('Killing blow') : t('Fatal')}
                </Box>
              )}
            </Typography>
          </Box>
        );
      }
    },
    [flatRows, toggle, pageStart],
  );

  const [exporting, setExporting] = useState(false);
  const handleExport = useCallback(async () => {
    const signal = exportSignal?.();
    setExporting(true);
    try {
      const file = await exportCombatLog(log, length, signal);
      if (signal?.aborted) return;
      const url = URL.createObjectURL(file);
      try {
        const link = document.createElement('a');
        link.href = url;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        link.download = `combat_log_${timestamp}.txt`;
        link.click();
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      if (!signal?.aborted) throw error;
    } finally {
      setExporting(false);
    }
  }, [log, length, exportSignal]);

  // ─── Render ─────────────────────────────────────────────────────────────────

  if (mode === 'compact') {
    return (
      <Box
        sx={{
          position: 'absolute',
          // Keep the right gutter clear for the fixed Hide UI and feedback
          // buttons so neither can cover the combat log's scrollbar.
          right: 72,
          top: 50,
          bottom: 20,
          width: 600,
          backgroundColor: 'rgba(0,0,0,0.7)',
          color: 'white',
          padding: 2,
          borderRadius: 2,
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          // The wrapper above CombatLog in CombatScreen uses
          // `pointerEvents: 'none'` so the empty corners of the arena around
          // the log do not block clicks on the combat controls. That `none`
          // cascades down to this Box, making the log visible but
          // unreachable. Re-enable pointer events on the log itself so the
          // player can click the Jump-to menu, the Switch-to-Advanced-Log
          // button, the Expand/Collapse-All buttons, and the round rows
          // (issue #8409).
          pointerEvents: 'auto',
        }}
        aria-label={t('Combat Log')}
        aria-live="assertive"
        role="log"
      >
        {/* Header bar — always reserves space */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            pb: 0.5,
          }}
        >
          {showAdvanced && (
            <>
              <Button
                onClick={(e) => {
                  setJumpMenuAnchor(e.currentTarget);
                  setJumpFilter('');
                }}
                size="small"
                variant="outlined"
                endIcon={<ArrowDropDown />}
                sx={{
                  color: '#e8d4a0',
                  fontSize: '0.8rem',
                  height: 30,
                  minWidth: 140,
                  borderColor: 'rgba(212,175,55,0.4)',
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: 'rgba(212,175,55,0.7)',
                    backgroundColor: 'rgba(212,175,55,0.05)',
                  },
                }}
              >
                {t('Jump to...')}
              </Button>
              <Menu
                anchorEl={jumpMenuAnchor}
                open={!!jumpMenuAnchor}
                onClose={() => setJumpMenuAnchor(null)}
                onKeyDownCapture={handleJumpMenuKey}
                slotProps={{
                  paper: {
                    sx: {
                      backgroundColor: '#1a1a1a',
                      color: 'white',
                      minWidth: 160,
                      maxHeight: 'min(320px, 55vh)',
                      border: '1px solid rgba(212,175,55,0.3)',
                    },
                  },
                }}
              >
                {jumpFilter && (
                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.5,
                      fontSize: '0.75rem',
                      color: 'rgba(255,255,255,0.55)',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    {t('Filter: {f}', { f: jumpFilter })}
                  </Box>
                )}
                {jumpListContent}
                {filteredJumpPoints.length === 0 && (
                  <MenuItem dense disabled sx={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
                    {t('No Items', {}, 'emptyList')}
                  </MenuItem>
                )}
              </Menu>
            </>
          )}
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          {showAdvanced && pagination}
          {showAdvanced && (
            <>
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>{t('Expand All')}</TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <GameIconButton onClick={expandAll}>
                  <UnfoldMore />
                </GameIconButton>
              </GameTooltip>
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>{t('Collapse All')}</TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <GameIconButton onClick={collapseAll}>
                  <UnfoldLess />
                </GameIconButton>
              </GameTooltip>
            </>
          )}
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {showAdvanced ? t('Switch to Compact Log') : t('Switch to Advanced Log')}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <GameIconButton
              onClick={() => setShowAdvanced((v) => !v)}
              sx={{
                color: 'var(--afnm-combatlog-46-0)',
              }}
              style={cssVariableStyle({
                '--afnm-combatlog-46-0': showAdvanced ? '#e8d4a0' : 'rgba(255,255,255,0.45)',
              })}
            >
              <ListAlt />
            </GameIconButton>
          </GameTooltip>
        </Box>
        {/* Log content */}
        <Box
          sx={{
            flexGrow: 1,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {!showAdvanced ? (
            <Virtuoso
              ref={virtuosoRef}
              style={{ height: '100%', width: '100%' }}
              totalCount={compactItems.length}
              itemContent={compactItemContent}
              followOutput={false}
              onScroll={handleCompactLogScroll}
              scrollerRef={(element) => {
                compactScrollerRef.current = element instanceof HTMLElement ? element : null;
              }}
              initialTopMostItemIndex={compactItems.length > 0 ? compactItems.length - 1 : 0}
            />
          ) : (
            <Virtuoso
              ref={virtuosoRef}
              style={{ height: '100%', width: '100%' }}
              key={page}
              totalCount={pageLength}
              itemContent={detailedItemContent}
              followOutput="smooth"
              alignToBottom
              initialTopMostItemIndex={pageLength > 0 ? pageLength - 1 : 0}
            />
          )}
        </Box>
      </Box>
    );
  }

  return (
    <GameDialog id="combat-log" onClose={onClose} showBackdrop title={t('Combat Log')} removePad>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          pl: 2,
          pr: 8,
          pt: 1.25,
          pb: 0.5,
        }}
      >
        <Button
          onClick={(e) => {
            setJumpMenuAnchor(e.currentTarget);
            setJumpFilter('');
          }}
          size="small"
          variant="outlined"
          endIcon={<ArrowDropDown />}
          sx={{
            color: '#e8d4a0',
            fontSize: '0.8rem',
            height: 30,
            minWidth: 140,
            borderColor: 'rgba(212,175,55,0.4)',
            textTransform: 'none',
            '&:hover': {
              borderColor: 'rgba(212,175,55,0.7)',
              backgroundColor: 'rgba(212,175,55,0.05)',
            },
          }}
        >
          {t('Jump to...')}
        </Button>
        <Menu
          anchorEl={jumpMenuAnchor}
          open={!!jumpMenuAnchor}
          onClose={() => setJumpMenuAnchor(null)}
          onKeyDownCapture={handleJumpMenuKey}
          slotProps={{
            paper: {
              sx: {
                backgroundColor: '#1a1a1a',
                color: 'white',
                minWidth: 160,
                maxHeight: 'min(320px, 55vh)',
                border: '1px solid rgba(212,175,55,0.3)',
              },
            },
          }}
        >
          {jumpFilter && (
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                fontSize: '0.75rem',
                color: 'rgba(255,255,255,0.55)',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              {t('Filter: {f}', { f: jumpFilter })}
            </Box>
          )}
          {jumpListContent}
          {filteredJumpPoints.length === 0 && (
            <MenuItem dense disabled sx={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
              {t('No Items', {}, 'emptyList')}
            </MenuItem>
          )}
        </Menu>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {pagination}
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>{t('Expand All')}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          <GameIconButton onClick={expandAll}>
            <UnfoldMore />
          </GameIconButton>
        </GameTooltip>
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>{t('Collapse All')}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          <GameIconButton onClick={collapseAll}>
            <UnfoldLess />
          </GameIconButton>
        </GameTooltip>
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>{t('Export Combat Log')}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          <GameIconButton onClick={handleExport} disabled={exporting}>
            <FileDownload />
          </GameIconButton>
        </GameTooltip>
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
          mb: 1,
        }}
      >
        <Box sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <Virtuoso
            ref={virtuosoRef}
            style={{ height: '100%', width: '100%' }}
            key={page}
            totalCount={pageLength}
            itemContent={detailedItemContent}
            followOutput={false}
            initialTopMostItemIndex={0}
          />
        </Box>
      </Box>
    </GameDialog>
  );
};
