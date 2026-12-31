import { useContext, useMemo } from 'react';
import { AppVersionContext } from '../../components/contexts/appVersion/AppVersionContext';
import { roadmapBoardCounts, roadmapReleases } from './roadmapBoard.generated';
import { roadmapEntries, RoadmapEntry } from './roadmapEntries';
import { RoadmapVoteCounts } from './roadmapVoting';

/** Where an entry sits on the ascent. */
export type RoadmapStage = 'shipped' | 'now' | 'ahead';

export interface RoadmapNode {
  entry: RoadmapEntry;
  stage: RoadmapStage;
  /** Cards finished out of cards tagged. Drives the progress arc on the waypoint. */
  done: number;
  total: number;
  /** Release this went out in. See `resolveShippedIn`. */
  shippedIn?: string;
  /** Players backing this when the screen opened. Live display comes from the vote hook. */
  votes: number;
  /** Whether players can star this. Voting on released work tells us nothing. */
  votable: boolean;
}

export interface RoadmapAscent {
  /** Ordered bottom of the mountain to top: shipped, then now, then ahead. */
  nodes: RoadmapNode[];
  /**
   * Where the view opens, and the one node that gets the "you are here" mark. The last
   * shipped waypoint, since the player is standing on the latest release, or the first
   * `ahead` waypoint when nothing has shipped yet.
   */
  currentIndex: number;
  /** Last shipped waypoint, where the solid finished trail ends. -1 if nothing has shipped. */
  shippedIndex: number;
  /**
   * Last waypoint that counts as reached, so the stretch under way runs through all of the
   * in-progress band rather than stopping at the first of several. -1 when nothing has
   * been reached at all.
   */
  walkedIndex: number;
  counts: Record<RoadmapStage, number>;
}

const stageOrder: Record<RoadmapStage, number> = { shipped: 0, now: 1, ahead: 2 };

/** The bare `X.Y.Z` out of a full build string like `0.7.5-a1b2c3d-nightly`. */
const baseVersion = (version: string): string | undefined => version.match(/^\d+\.\d+\.\d+/)?.[0];

/**
 * Which release an entry went out in.
 *
 * The version is resolved here rather than baked into the generated file, because the
 * generated file is always at least one release behind the build that carries it: a
 * release is cut by pushing the tag, and the nightly job that would record that tag does
 * not run until hours later. Storing the version would mean every release shipped with
 * its own newest work unattributed.
 *
 * So the generator records only the day an entry finished, plus the release dates it
 * knows about, and the last step happens at runtime:
 *
 *   1. A version hand-set on the entry is a deliberate correction, so it wins.
 *   2. Otherwise, the first release tagged on or after the day the work finished.
 *   3. Otherwise the work finished after every release the file knows about, which means
 *      the build the player is running is the one that carried it. Use its own version.
 *
 * Step 3 is what closes the gap, and it stays correct once the nightly job catches up,
 * because step 2 then resolves to the same version.
 */
const resolveShippedIn = (
  entry: RoadmapEntry,
  completedAt: string | undefined,
  runningVersion: string | undefined,
): string | undefined => {
  if (entry.shippedIn) return entry.shippedIn;
  if (!completedAt) return undefined;
  return roadmapReleases.find((release) => release.date >= completedAt)?.version ?? runningVersion;
};

/**
 * roadmapEntries.ts is the list. Everything written there appears on the mountain.
 *
 * The board only ever supplies state on top of that, so an entry with no tagged cards is
 * simply work that has not been started: it sits ahead in the mist, with no progress
 * marker. Nothing authored is ever hidden for want of a board tag.
 *
 * A hand-set `shippedIn` is a standalone declaration that the work is released, and it
 * needs no board data at all. That is what lets the sync retire an entry's option once it
 * has shipped, instead of the dropdown growing for the life of the game.
 */
const buildNode = (
  entry: RoadmapEntry,
  runningVersion: string | undefined,
  votes: RoadmapVoteCounts,
): RoadmapNode => {
  const counts = roadmapBoardCounts[entry.id];
  const total = counts ? counts.done + counts.inProgress + counts.planned : 0;

  const stage: RoadmapStage = entry.shippedIn
    ? 'shipped'
    : !counts || total === 0
      ? 'ahead'
      : counts.inProgress > 0
        ? 'now'
        : counts.done === total
          ? 'shipped'
          : 'ahead';

  return {
    entry,
    stage,
    // A declared release has no cards left to count, so it simply reads as complete.
    done: entry.shippedIn && !counts ? 1 : (counts?.done ?? 0),
    total: entry.shippedIn && !counts ? 1 : total,
    shippedIn: resolveShippedIn(entry, counts?.completedAt, runningVersion),
    votes: votes[entry.id] ?? 0,
    votable: stage !== 'shipped',
  };
};

export const buildAscent = (
  runningVersion?: string,
  votes: RoadmapVoteCounts = {},
): RoadmapAscent => {
  // Array order in roadmapEntries.ts is mountain order, so the index is the tiebreak.
  const rank = new Map(roadmapEntries.map((entry, i) => [entry.id, i]));
  const nodes = roadmapEntries
    .map((entry) => buildNode(entry, runningVersion, votes))
    .sort((a, b) => {
      const byStage = stageOrder[a.stage] - stageOrder[b.stage];
      if (byStage !== 0) return byStage;

      // Within the unstarted stretch the most-wanted rises, so the mist above the player
      // is ordered by what people actually asked for. Shipped and in-progress entries keep
      // the authored order, since their sequence is history and current commitment rather
      // than a preference. The tally passed in is frozen at the moment the screen opened,
      // never the live one, so starring something cannot make cards reshuffle under the
      // cursor mid-click.
      if (a.stage === 'ahead' && b.votes !== a.votes) return b.votes - a.votes;

      return (rank.get(a.entry.id) ?? 0) - (rank.get(b.entry.id) ?? 0);
    });

  const counts: Record<RoadmapStage, number> = { shipped: 0, now: 0, ahead: 0 };
  for (const node of nodes) counts[node.stage] += 1;

  // Nodes are sorted by stage, so each state is a prefix: the finished trail ends at the
  // last shipped node and the stretch under way ends at the last active one. Splitting on
  // `currentIndex` instead would break the trail between two entries both in progress.
  let shippedIndex = -1;
  let walkedIndex = -1;
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].stage === 'shipped') shippedIndex = i;
    if (nodes[i].stage === 'shipped' || nodes[i].stage === 'now') walkedIndex = i;
  }

  const firstAhead = nodes.findIndex((node) => node.stage === 'ahead');
  // The marker tracks the latest release. Sitting it on a `now` entry made it look like
  // the player was standing on something still being built, when really they came in on
  // the version of the most recent shipped entry. Fall back to the first `ahead` node
  // when nothing has shipped yet, so the dialog still opens on something meaningful.
  const currentIndex =
    shippedIndex >= 0 ? shippedIndex : firstAhead >= 0 ? firstAhead : Math.max(0, nodes.length - 1);

  return { nodes, currentIndex, shippedIndex, walkedIndex, counts };
};

export const useRoadmap = (votes: RoadmapVoteCounts): RoadmapAscent => {
  const { version } = useContext(AppVersionContext);
  const running = baseVersion(version);
  return useMemo(() => buildAscent(running, votes), [running, votes]);
};
