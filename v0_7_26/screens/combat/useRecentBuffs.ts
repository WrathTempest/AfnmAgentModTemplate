import { useEffect, useRef, useState } from 'react';
import { isDeweightedBuff } from '../../util/isDeweightedBuff';

/**
 * The minimal buff shape this hook needs. Both the combat `Buff` and the
 * crafting `CraftingBuff` satisfy it structurally, so the auto-promotion logic
 * is shared rather than duplicated per screen. `applicationEntity` is typed as
 * `unknown` because only its presence matters here (it marks an affliction);
 * crafting buffs never set it, so their afflictions block is always empty.
 */
export interface StaleableBuff {
  name: string;
  stacks: number;
  canStack: boolean;
  deweight?: boolean;
  uniqueId?: string;
  applicationEntity?: unknown;
  displayCategory?: 'static' | 'dynamic' | 'affliction';
  endurePercent?: number;
}

export interface ShownBuffs<T extends StaleableBuff> {
  /** Buffs that prevent defeat, always shown before the other row groups. */
  shownEndure: T[];
  /** Shown static buffs (oldest -> newest), rendered on the outer end. */
  shownStatic: T[];
  /** Shown dynamic buffs (oldest -> newest), rendered in the middle. */
  shownDynamic: T[];
  /** Shown afflictions (oldest -> newest), rendered on the inner end. */
  shownAfflictions: T[];
  /** Every active static buff (oldest -> newest), for the full-list panel. */
  allStatic: T[];
  /** Every active dynamic buff (oldest -> newest), for the full-list panel. */
  allDynamic: T[];
  /** Every active affliction (oldest -> newest), for the full-list panel. */
  negative: T[];
  /** Count of buffs not currently shown, used to label the expand button. */
  hidden: number;
}

const buffKey = (buff: StaleableBuff): string => buff.uniqueId ?? buff.name;

/** A buff is static after this many rounds with no stack change. */
const STATIC_AFTER_ROUNDS = 3;

interface BuffRecord {
  lastStacks: number;
  /** Round the stack count last changed (drives the static threshold). */
  lastChangeRound: number;
  /** Permanent creation order (first-seen). Higher = more recently created. */
  slot: number;
}

/**
 * Decides which of an entity's buffs the row shows and in what order, splitting
 * them into two classes:
 *
 *  - STATIC: a buff with `canStack: false`, or any buff whose stacks haven't
 *    changed for {@link STATIC_AFTER_ROUNDS} rounds. These are long-lived, so
 *    they are the first to be dropped when space is tight.
 *  - DYNAMIC: everything else (actively changing buffs).
 *
 * Within every block buffs are displayed in creation order (oldest -> newest),
 * but selection keeps the newest: when a block can't fit them all the oldest is
 * dropped (into the expand list), so a freshly created buff pushes an old one out
 * while created-after still reads as appearing-after.
 *
 * Fill priority between blocks when the row can't hold everything: afflictions
 * first, then dynamic buffs, then any static buffs that still fit, so permanent
 * buffs never crowd out the ones that are actually changing.
 *
 * Once a static buff has been pushed off the row it is RETIRED permanently: it
 * never returns to the row (only the expand list), so static buffs can't pop in
 * and out as the space around them fluctuates.
 *
 * A buff that has gone static and then changes its stacks again is promoted back
 * to dynamic and PINNED there permanently: once it has proven it can still move,
 * it never returns to the static block, so it can't flip-flop between the two.
 *
 * Display order is static -> dynamic -> afflictions (afflictions on the
 * opponent-facing end). A buff crossing dynamic -> static will move once.
 *
 * Runs in an effect (never during render) so the per-buff bookkeeping is never
 * disturbed by re-rendering. `capacity` is the icon slots the row width allows;
 * `leadingSlots` is how many are reserved for fixed indicators (the droplet and
 * the always-visible expand button); `round` is the current combat round, used
 * for the static threshold.
 */
export const useRecentBuffs = <T extends StaleableBuff>(
  buffs: T[],
  capacity: number,
  leadingSlots: number,
  round: number,
): ShownBuffs<T> => {
  const trackRef = useRef<Map<string, BuffRecord>>(new Map());
  const slotSeqRef = useRef(0);
  // Static buffs that have been pushed off the row; never shown in the row again.
  const retiredStaticRef = useRef<Set<string>>(new Set());
  // Buffs that were static and then changed again; pinned as dynamic forever.
  const permanentDynamicRef = useRef<Set<string>>(new Set());
  // The static keys shown in the previous pass, to detect push-offs.
  const prevShownStaticRef = useRef<Set<string>>(new Set());

  const [result, setResult] = useState<ShownBuffs<T>>({
    shownEndure: [],
    shownStatic: [],
    shownDynamic: [],
    shownAfflictions: [],
    allStatic: [],
    allDynamic: [],
    negative: [],
    hidden: 0,
  });

  useEffect(() => {
    const active = buffs.filter((b) => b.stacks > 0);

    for (const buff of active) {
      const key = buffKey(buff);
      const rec = trackRef.current.get(key);
      if (!rec) {
        trackRef.current.set(key, {
          lastStacks: buff.stacks,
          lastChangeRound: round,
          slot: slotSeqRef.current++,
        });
      } else if (rec.lastStacks !== buff.stacks) {
        // If this buff had already crossed the static threshold and is now
        // changing again, it has been promoted static -> dynamic. Pin it as
        // dynamic permanently so it can never settle back into the static block.
        if (round - rec.lastChangeRound >= STATIC_AFTER_ROUNDS) {
          permanentDynamicRef.current.add(key);
        }
        rec.lastStacks = buff.stacks;
        rec.lastChangeRound = round;
      }
    }

    const isStatic = (buff: T): boolean => {
      if (buff.displayCategory === 'static') {
        return true;
      }
      if (buff.displayCategory === 'dynamic') {
        return false;
      }
      if (!buff.canStack) {
        return true;
      }
      // Once promoted back to dynamic it stays dynamic for the rest of combat.
      if (permanentDynamicRef.current.has(buffKey(buff))) {
        return false;
      }
      const rec = trackRef.current.get(buffKey(buff));
      return rec ? round - rec.lastChangeRound >= STATIC_AFTER_ROUNDS : false;
    };
    const slotOf = (buff: T): number => trackRef.current.get(buffKey(buff))?.slot ?? 0;
    // Oldest -> newest for display.
    const byOldest = (a: T, b: T): number => slotOf(a) - slotOf(b);
    // Keep the newest `take` of an oldest-first block, preserving display order.
    const keepNewest = (block: T[], take: number): T[] =>
      take >= block.length ? block : block.slice(block.length - take);

    // Endure effects can change whether a lethal hit ends combat, so they must
    // stay visible even when the row has no slots left for ordinary buffs.
    const enduring = active.filter((b) => Boolean(b.endurePercent)).sort(byOldest);
    const isEnduring = (buff: T): boolean => Boolean(buff.endurePercent);
    const positives = active.filter(
      (b) =>
        !isEnduring(b) && b.applicationEntity === undefined && b.displayCategory !== 'affliction',
    );
    const afflictions = active
      .filter(
        (b) =>
          !isEnduring(b) &&
          (b.applicationEntity !== undefined || b.displayCategory === 'affliction'),
      )
      .sort(byOldest);
    const staticBuffs = positives.filter(isStatic).sort(byOldest);
    const dynamicBuffs = positives.filter((b) => !isStatic(b)).sort(byOldest);

    // Deweighted buffs (mastery-sourced passive markers) are stripped from the
    // row entirely. They are still surfaced in the expanded effects panel via
    // allStatic / allDynamic, and counted in `hidden` so the expand button
    // shows a hidden-count badge. See isDeweightedBuff for the detection rule.
    const rowStaticBuffs = staticBuffs.filter((b) => !isDeweightedBuff(b));
    const rowDynamicBuffs = dynamicBuffs.filter((b) => !isDeweightedBuff(b));
    const deweightedCount =
      staticBuffs.length - rowStaticBuffs.length + (dynamicBuffs.length - rowDynamicBuffs.length);

    // leadingSlots already reserves room for the expand button (always visible),
    // so no further slot needs surrendering here on overflow.
    const slots = Math.max(0, capacity - leadingSlots - enduring.length);
    const total =
      enduring.length + afflictions.length + rowDynamicBuffs.length + rowStaticBuffs.length;

    // Fill priority: afflictions, then dynamic, then static. Each block keeps its
    // newest entries (oldest dropped) but still renders them oldest -> newest.
    const afflictionTake = Math.min(afflictions.length, slots);
    let remaining = Math.max(0, slots - afflictionTake);
    const dynamicTake = Math.min(rowDynamicBuffs.length, remaining);
    remaining -= dynamicTake;

    const shownAfflictions = keepNewest(afflictions, afflictionTake);
    const shownDynamic = keepNewest(rowDynamicBuffs, dynamicTake);

    // Static buffs that were already retired are off the table; choose the newest
    // of the rest within the room that's left.
    const candidateStatic = rowStaticBuffs.filter((b) => !retiredStaticRef.current.has(buffKey(b)));
    const shownStatic = keepNewest(candidateStatic, remaining);

    // A static buff shown last pass that is still active but no longer fits has
    // been pushed off: retire it so it never returns to the row. (Guarded on a
    // measured width so the unmeasured first pass doesn't retire everything.)
    if (capacity > 0) {
      const activeKeys = new Set(active.map(buffKey));
      const shownStaticKeys = new Set(shownStatic.map(buffKey));
      for (const key of prevShownStaticRef.current) {
        if (activeKeys.has(key) && !shownStaticKeys.has(key)) {
          retiredStaticRef.current.add(key);
        }
      }
      prevShownStaticRef.current = shownStaticKeys;
    }

    const shownCount =
      enduring.length + shownAfflictions.length + shownDynamic.length + shownStatic.length;

    setResult({
      shownEndure: enduring,
      shownStatic,
      shownDynamic,
      shownAfflictions,
      // Full panel still lists every active static / dynamic buff, including
      // the deweighted ones hidden from the row.
      // Endure effects lead the expanded list as well as the compact row.
      allStatic: [...enduring, ...staticBuffs],
      allDynamic: dynamicBuffs,
      negative: afflictions,
      // Add deweighted buffs to the hidden count so the expand button badging
      // reflects them, even when the row has room for everything else.
      hidden: total - shownCount + deweightedCount,
    });
  }, [buffs, capacity, leadingSlots, round]);

  return result;
};
