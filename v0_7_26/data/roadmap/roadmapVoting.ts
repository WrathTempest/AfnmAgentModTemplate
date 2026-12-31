import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  analyticsConfig,
  roadmapVoteEndpoint,
  roadmapVoteTotalsEndpoint,
} from '../../components/hooks/analytics/analyticsConfig';
import { useStickyState } from '../../components/hooks/useStickyState';
import { getStickyValue, setStickyValue } from '../../util/stickyState';
import { RoadmapVoteSnapshot, roadmapVoteSnapshot } from './roadmapVotes.generated';

/** Stable id for this installation, used as the Firestore document id for their votes. */
const VOTER_ID_KEY = 'roadmapVoterId';
/** Entry ids this player currently backs. */
const VOTES_KEY = 'roadmapVotes';
/** Last live totals seen, kept so the next open has something current to show at once. */
const CACHE_KEY = 'roadmapVoteCache';

const TIMEOUT_MS = 5000;

export type RoadmapVoteCounts = Record<string, number>;

/**
 * What may be sitting under the votes key on disk.
 *
 * Sticky state outlives the type that wrote it, so a key whose shape has ever changed has
 * to be read defensively: an install that ran an earlier build has an object of entry id
 * to timestamp here, not an array, and reading that as an array crashes the screen.
 */
type StoredVotes = string[] | Record<string, unknown> | null | undefined;

const normaliseVotes = (stored: StoredVotes): string[] => {
  if (Array.isArray(stored)) return stored.filter((id): id is string => typeof id === 'string');
  // The old shape keyed entry ids against the time they were starred, so the keys are
  // exactly the set of backed entries.
  if (stored && typeof stored === 'object') return Object.keys(stored);
  return [];
};

const randomUUID = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Same shape as the analytics fallback, for environments without randomUUID.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
};

/**
 * The voter id lives in sticky state rather than localStorage, unlike the analytics
 * player id. Sticky state is file-backed in the saves folder and rides Steam Cloud, so a
 * player who clears their cache or moves machine keeps their votes instead of being able
 * to star everything a second time. It is deliberately its own id, not the analytics one:
 * voting is not telemetry and must not depend on analytics consent.
 */
export const getRoadmapVoterId = (): string => {
  const existing = getStickyValue<string>(VOTER_ID_KEY, '');
  if (existing) return existing;
  const created = randomUUID();
  setStickyValue(VOTER_ID_KEY, created);
  return created;
};

const headers = {
  'Content-Type': 'application/json',
  'X-API-Key': analyticsConfig.apiKey,
};

const parseCounts = (value: unknown): RoadmapVoteCounts => {
  if (typeof value !== 'object' || value === null) return {};
  const out: RoadmapVoteCounts = {};
  for (const [id, count] of Object.entries(value)) {
    if (typeof count === 'number' && Number.isFinite(count)) out[id] = count;
  }
  return out;
};

/**
 * Undefined when the response carries no set at all, which is not the same as a set that
 * is empty. An older deployed function returns no `mine` field, and reading that as "backs
 * nothing" would let the client wipe every star the player has.
 */
const parseEntries = (value: unknown): string[] | undefined =>
  Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : undefined;

export interface RoadmapTotals {
  counts: RoadmapVoteCounts;
  /** What the server says this player backs, when it says. Authoritative when present. */
  mine?: string[];
}

/** Totals and this voter's own set, or null when the request could not be completed. */
const fetchTotals = async (voterId: string): Promise<RoadmapTotals | null> => {
  try {
    const response = await fetch(
      `${roadmapVoteTotalsEndpoint}?voterId=${encodeURIComponent(voterId)}`,
      { method: 'GET', headers, signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    if (!response.ok) return null;
    const body = (await response.json()) as { counts?: unknown; mine?: unknown };
    return { counts: parseCounts(body?.counts), mine: parseEntries(body?.mine) };
  } catch {
    return null;
  }
};

/**
 * Push the player's complete current set of stars, and take the updated totals back.
 *
 * Sending the whole set rather than a delta makes the request idempotent and makes
 * un-starring need no special handling: the server stores exactly what it is given, under
 * a document keyed by voter id, so a retry or a double click cannot inflate anything. The
 * response carries the new totals, so a click needs no follow-up read.
 */
const submitVotes = async (entries: string[]): Promise<RoadmapVoteCounts | null> => {
  try {
    const response = await fetch(roadmapVoteEndpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ voterId: getRoadmapVoterId(), entries }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    return parseCounts((body as { counts?: unknown })?.counts);
  } catch {
    // Offline or unreachable. The star stays set locally and the next toggle re-sends the
    // whole set, so nothing needs queueing.
    return null;
  }
};

/**
 * The best totals available before the network answers.
 *
 * Two snapshots can exist: one baked into the build, and one written to disk the last time
 * this player opened the screen. Neither is reliably the fresher of the two. A long-running
 * install has a stale build snapshot and a recent cache, while a player who just updated
 * after months away has the reverse, so the dates decide rather than a fixed preference.
 */
const seedSnapshot = (): RoadmapVoteSnapshot => {
  const cached = getStickyValue<RoadmapVoteSnapshot | null>(CACHE_KEY, null);
  if (!cached || typeof cached.at !== 'string' || typeof cached.counts !== 'object') {
    return roadmapVoteSnapshot;
  }
  return cached.at > roadmapVoteSnapshot.at ? cached : roadmapVoteSnapshot;
};

export interface RoadmapVoting {
  /** Live totals. Empty until the first read lands, or if it never does. */
  counts: RoadmapVoteCounts;
  /**
   * The totals as they were when the screen opened, never updated afterwards. Ordering
   * reads from this so that starring an entry cannot make the mountain reshuffle under
   * the cursor; the visible numbers still come from `counts`.
   */
  orderCounts: RoadmapVoteCounts;
  /** False once the opening read has settled, successfully or not. */
  loading: boolean;
  /** True when the read failed, so the screen can stay honest about being out of date. */
  offline: boolean;
  /**
   * Whether the numbers rest on anything at all: a live read, a snapshot from the build,
   * or one cached on disk. False only on a fresh install that has never reached the
   * server, where showing zero would be inventing a figure rather than reporting one.
   */
  known: boolean;
  hasVoted: (entryId: string) => boolean;
  toggle: (entryId: string) => void;
}

export const useRoadmapVoting = (): RoadmapVoting => {
  const [stored, setStored] = useStickyState<StoredVotes>([], VOTES_KEY);
  // Normalised rather than trusted, so an install carrying the older shape migrates on
  // first read instead of throwing. The next toggle writes the array form back.
  const votes = useMemo(() => normaliseVotes(stored), [stored]);
  // Opens on the newest snapshot to hand rather than on nothing, so the numbers and the
  // ordering are right from the first frame and the live read only corrects them.
  const seed = useMemo(seedSnapshot, []);
  const [counts, setCounts] = useState<RoadmapVoteCounts>(seed.counts);
  const [orderCounts, setOrderCounts] = useState<RoadmapVoteCounts>(seed.counts);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  // The set as of the last click, which is not the same thing as the set as of the last
  // render. Reading `votes` straight from the closure loses any click made before React
  // has re-rendered: two clicks on one star would both see it unstarred and both add it,
  // so starring and immediately unstarring left the entry starred.
  const votesRef = useRef<string[]>(votes);
  votesRef.current = votes;
  /** Set once the player has clicked, so a late server response cannot undo their vote. */
  const touchedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void fetchTotals(getRoadmapVoterId()).then((fresh) => {
      if (cancelled) return;
      if (fresh) {
        setCounts(fresh.counts);
        // Set once, by the only effect that runs once, so the ordering settles on arrival
        // and then holds for the rest of the session.
        setOrderCounts(fresh.counts);
        // Kept for the next open, and for opens with no connection at all.
        setStickyValue<RoadmapVoteSnapshot>(CACHE_KEY, {
          at: new Date().toISOString(),
          counts: fresh.counts,
        });

        // The database decides what this player backs, not the local copy. That copy is
        // only a cache so stars still show while offline, and it can fall behind: a write
        // sits in a debounce before reaching disk, so a crash or a reload in that window
        // loses it and leaves an entry starred here that the server does not think is
        // backed. Nothing would ever correct that without this line. Skipped once the
        // player has clicked, so an in-flight response cannot undo a fresh vote, and only
        // when the server actually sent a set: a response without one says nothing about
        // what is backed, and must never be read as backing nothing.
        if (!touchedRef.current && fresh.mine) {
          setStored(fresh.mine);
          votesRef.current = fresh.mine;
        }
      }
      setOffline(fresh === null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [setStored]);

  const hasVoted = useCallback((entryId: string) => votes.includes(entryId), [votes]);

  const toggle = useCallback(
    (entryId: string) => {
      touchedRef.current = true;
      const current = votesRef.current;
      const backed = current.includes(entryId);
      // Built outside the state updater on purpose: React may call an updater more than
      // once for a single click, which would fire the request twice.
      const next = backed ? current.filter((id) => id !== entryId) : [...current, entryId];
      // Updated now, not on the next render, so a second click this tick sees this one.
      votesRef.current = next;
      setStored(next);

      // Move the number immediately so the click feels answered, then let the server's
      // reply correct it. The local nudge is what the player expects to see either way.
      setCounts((current) => ({
        ...current,
        [entryId]: Math.max(0, (current[entryId] ?? 0) + (backed ? -1 : 1)),
      }));

      void submitVotes(next).then((fresh) => {
        if (fresh) {
          setCounts(fresh);
          setOffline(false);
        } else {
          setOffline(true);
        }
      });
    },
    [setStored],
  );

  return {
    counts,
    orderCounts,
    loading,
    offline,
    // A finished read only counts if it actually reached the server; failing offline with
    // no snapshot behind us leaves us with nothing to report.
    known: seed.at !== '' || (!loading && !offline),
    hasVoted,
    toggle,
  };
};
