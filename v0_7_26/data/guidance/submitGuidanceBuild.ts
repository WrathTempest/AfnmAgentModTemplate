import { gzipSync, strToU8 } from 'fflate';
import {
  encodeGuidanceLibrary,
  decodeGuidanceLibrary,
} from '../../../firebase/functions/src/guidanceBuildCodec';
import type { StoredStyle } from '../../types/entity';
import type { KnownTechnique } from '../../types/technique';
import type { Realm } from '../../types/realm';
import type { SectTechniqueSchool } from '../../types/sect';
import {
  canonicalGuidanceBuild,
  guidanceBuildSchema,
  hasMultipleGuidanceStances,
  stableJson,
  type GuidanceBuild,
} from '../../../firebase/functions/src/guidanceBuildModel';

const endpoint =
  'https://us-central1-ascendfromninemountains.cloudfunctions.net/submitGuidanceBuild';
const queueKey = 'afnm-guidance-build-submissions';
const pending = new Map<string, string>();
let flushing: Promise<void> | undefined;

function persist(): void {
  try {
    localStorage.setItem(queueKey, JSON.stringify([...pending.values()]));
  } catch {
    // A full/unavailable local store must not interrupt combat completion.
  }
}

try {
  const saved: unknown = JSON.parse(localStorage.getItem(queueKey) ?? '[]');
  if (Array.isArray(saved)) {
    for (const body of saved) {
      if (typeof body !== 'string') continue;
      const builds = decodeGuidanceLibrary(JSON.parse(body));
      if (builds.length === 1 && hasMultipleGuidanceStances(builds[0].style)) {
        const canonical = stableJson(encodeGuidanceLibrary(builds));
        pending.set(canonical, canonical);
      }
    }
  }
} catch {
  // Old/corrupt queue data is ignored.
}

async function drain(): Promise<void> {
  for (const body of pending.values()) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: new Blob([Uint8Array.from(gzipSync(strToU8(body), { level: 9 }))]),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok && (response.status === 429 || response.status >= 500)) break;
      // Permanent validation failures (e.g. modded techniques) should not retry.
      pending.delete(body);
      persist();
    } catch (error) {
      console.warn('Guidance build submission postponed:', error);
      break;
    }
  }
}

export async function flushGuidanceBuilds(): Promise<void> {
  if (flushing) return flushing;
  flushing = drain();
  try {
    await flushing;
  } finally {
    flushing = undefined;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void flushGuidanceBuilds();
  });
  if (pending.size) void flushGuidanceBuilds();
}

/** Sharing never blocks leaving combat or receiving the mission reward. */
export async function submitGuidanceBuild(
  realm: Realm,
  school: SectTechniqueSchool,
  style: StoredStyle,
  knownTechniques: KnownTechnique[],
  equipment?: GuidanceBuild['equipment'],
): Promise<void> {
  const parsed = guidanceBuildSchema.safeParse({
    realm,
    school,
    style,
    knownTechniques,
    equipment,
  });
  if (!parsed.success || !hasMultipleGuidanceStances(parsed.data.style)) return;
  const body = stableJson(encodeGuidanceLibrary([canonicalGuidanceBuild(parsed.data)]));
  pending.set(body, body);
  persist();
  await flushGuidanceBuilds();
}
