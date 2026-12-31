import { AuthProvider } from '../../data/patreon/buildSubmission';
import { getAnalyticsService } from '../../components/hooks/analytics/AnalyticsService';
import { ServerRosterEntry } from '../../data/patreon/patreonSupporters';

declare const __BUILD_SUBMISSION_ENDPOINT__: string;

function getEndpoint(): string {
  return typeof __BUILD_SUBMISSION_ENDPOINT__ !== 'undefined' ? __BUILD_SUBMISSION_ENDPOINT__ : '';
}

export async function hashPlayerId(playerId: string): Promise<string> {
  const data = new TextEncoder().encode(playerId);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function getAuthCredentials(): Promise<{
  playerId: string;
  authToken: string;
  authProvider: AuthProvider;
} | null> {
  try {
    if (window.patreonAPI) {
      const status = await window.patreonAPI.checkAuth();
      if (status.authorized) {
        const tokenResult = await window.patreonAPI.getAccessToken();
        if (!tokenResult.token) return null;
        return {
          playerId: status.userId ?? getAnalyticsService()?.getPlayerId() ?? '',
          authToken: tokenResult.token,
          authProvider: 'patreon',
        };
      }
    }
  } catch {
    // not available
  }
  try {
    if (window.discordAPI) {
      const status = await window.discordAPI.checkAuth();
      if (status.authorized) {
        const tokenResult = await window.discordAPI.getAccessToken();
        if (!tokenResult.token) return null;
        return {
          playerId: status.userId ?? getAnalyticsService()?.getPlayerId() ?? '',
          authToken: tokenResult.token,
          authProvider: 'discord',
        };
      }
    }
  } catch {
    // not available
  }
  return null;
}

export async function urlToBase64(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function fetchBuildRecords(): Promise<Record<
  string,
  { wins: number; losses: number }
> | null> {
  const endpoint = getEndpoint();
  if (!endpoint) return null;
  try {
    const res = await fetch(`${endpoint}/api/builds/records`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, { wins: number; losses: number }>;
  } catch {
    return null;
  }
}

export async function reportBuildResult(buildId: string, sealWon: boolean): Promise<void> {
  const endpoint = getEndpoint();
  if (!endpoint || !buildId) return;
  try {
    await fetch(`${endpoint}/api/builds/${encodeURIComponent(buildId)}/result`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ outcome: sealWon ? 'win' : 'loss' }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // non-critical
  }
}

export async function fetchRosterUpdates(
  since: string | null,
): Promise<ServerRosterEntry[] | null> {
  const endpoint = getEndpoint();
  if (!endpoint) return null;
  try {
    const url = since
      ? `${endpoint}/api/builds/roster?since=${encodeURIComponent(since)}`
      : `${endpoint}/api/builds/roster`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return (await res.json()) as ServerRosterEntry[];
  } catch {
    return null;
  }
}

type RosterImageSlots = NonNullable<ServerRosterEntry['approvedImageUrls']>;

const ROSTER_IMAGE_SLOTS: (keyof RosterImageSlots)[] = [
  'idle',
  'hit',
  'support',
  'defensive',
  'utility',
  'offensive',
  'aggressive',
];

/** URL for a content-addressed approved image on the build server. */
function buildImageUrl(endpoint: string, hash: string): string {
  return `${endpoint}/api/builds/images/${hash}`;
}

/** Downloads the given image hashes and stores them in the local hash cache so
 *  later sessions resolve them to `customimg://` without a network round-trip.
 *  Best-effort: failures are retried on the next roster load. */
async function downloadAndCacheHashes(
  endpoint: string,
  hashes: string[],
  api: NonNullable<Window['rosterImagesAPI']>,
): Promise<void> {
  const CONCURRENCY = 6;
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < hashes.length) {
      const hash = hashes[next++];
      if (!hash) continue;
      try {
        const res = await fetch(buildImageUrl(endpoint, hash), {
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) continue;
        await api.save(hash, new Uint8Array(await res.arrayBuffer()));
      } catch {
        // best-effort; retried next load
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, hashes.length) }, () => worker()),
  );
}

/** Adds every hash present in a slot map to `into`. Shared by the player and companion bundles. */
function collectHashes(hashes: RosterImageSlots | null | undefined, into: Set<string>): void {
  if (!hashes) return;
  for (const slot of ROSTER_IMAGE_SLOTS) {
    const hash = hashes[slot];
    if (hash) into.add(hash);
  }
}

/** Resolves a slot map of hashes into a slot map of renderable URLs via `urlForHash`. */
function resolveHashSlots(
  hashes: RosterImageSlots | null | undefined,
  urlForHash: (hash: string) => string,
): RosterImageSlots | undefined {
  if (!hashes) return undefined;
  const resolved: RosterImageSlots = {};
  for (const slot of ROSTER_IMAGE_SLOTS) {
    const hash = hashes[slot];
    if (hash) resolved[slot] = urlForHash(hash);
  }
  return resolved;
}

/**
 * Resolves each roster entry's `approvedImageHashes` into renderable
 * `approvedImageUrls`, in place. A hash already in the local cache resolves to a
 * `customimg://` URL; one that is not yet cached resolves to the hash endpoint
 * URL (which loads over the network now and is cached in the background for next
 * time). Entries that only carry legacy `approvedImageUrls` are left untouched.
 *
 * A companion figment's own `lifeform.approvedImageHashes` are resolved the
 * same way, into `lifeform.approvedImageUrls`, sharing the same hash cache.
 */
export async function resolveRosterImages(entries: ServerRosterEntry[]): Promise<void> {
  const endpoint = getEndpoint();
  if (!endpoint) return;

  const allHashes = new Set<string>();
  for (const entry of entries) {
    collectHashes(entry.approvedImageHashes, allHashes);
    collectHashes(entry.lifeform?.approvedImageHashes, allHashes);
  }
  if (allHashes.size === 0) return;

  const api = window.rosterImagesAPI;
  let cached = new Set<string>();
  if (api) {
    try {
      cached = new Set(await api.cachedHashes([...allHashes]));
    } catch {
      cached = new Set();
    }
  }

  const urlForHash = (hash: string): string =>
    cached.has(hash) ? `customimg://${hash}.webp` : buildImageUrl(endpoint, hash);

  for (const entry of entries) {
    const resolved = resolveHashSlots(entry.approvedImageHashes, urlForHash);
    if (resolved) entry.approvedImageUrls = resolved;
    const lifeformResolved = resolveHashSlots(entry.lifeform?.approvedImageHashes, urlForHash);
    if (lifeformResolved && entry.lifeform) entry.lifeform.approvedImageUrls = lifeformResolved;
  }

  if (api) {
    const missing = [...allHashes].filter((hash) => !cached.has(hash));
    if (missing.length > 0) void downloadAndCacheHashes(endpoint, missing, api);
  }
}
