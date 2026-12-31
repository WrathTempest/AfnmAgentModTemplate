import { z } from 'zod/v3';
import { getAnalyticsService } from '../../components/hooks/analytics/AnalyticsService';
import { allStyleRequests, type StyleRequest } from '../../data/styleBuilder/styleRequests';
import { progenitorEquipment } from './progenitorBalance';
import type { BuilderProfile } from './styleBuilderData';
import { isPatreonBuild } from '../../util/patreonMode';
import {
  guidanceBuildSchema,
  type GuidanceBuild,
} from '../../../firebase/functions/src/guidanceBuildModel';

const submittedStyleSchema = z.object({
  id: z.string(),
  build: z.unknown(),
  stars: z.number().int().nonnegative(),
  starred: z.boolean(),
  owned: z.boolean().optional(),
});
export type SubmittedStyle = Omit<z.infer<typeof submittedStyleSchema>, 'build'> & {
  build: GuidanceBuild;
};
const stylePageSchema = z.object({
  builds: z.array(z.unknown()).transform((entries) =>
    entries.flatMap((entry): SubmittedStyle[] => {
      const parsed = submittedStyleSchema.safeParse(entry);
      if (!parsed.success) return [];
      const build = guidanceBuildSchema.safeParse(parsed.data.build);
      return build.success ? [{ ...parsed.data, build: build.data }] : [];
    }),
  ),
  nextCursor: z.string().nullable(),
});

const endpoint = 'https://us-central1-ascendfromninemountains.cloudfunctions.net/styleBuilds';

function styleHeaders(): Record<string, string> {
  let playerId = getAnalyticsService()?.getPlayerId() ?? localStorage.getItem('analyticsPlayerId');
  if (!playerId) {
    playerId = crypto.randomUUID();
    localStorage.setItem('analyticsPlayerId', playerId);
  }
  return { 'Content-Type': 'application/json', 'X-Player-Id': playerId };
}

async function fetchStylePage(technique: string, cursor?: string) {
  const query = new URLSearchParams({ technique });
  if (cursor) query.set('cursor', cursor);
  const response = await fetch(`${endpoint}?${query}`, {
    headers: styleHeaders(),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Unable to load submitted styles. Please try again.');
  return stylePageSchema.parse(await response.json());
}

export async function fetchSubmittedStyles(technique: string, cursor?: string) {
  const request = allStyleRequests.find((entry) => entry.technique === technique);
  if (!request?.historicalNames?.length) {
    const page = await fetchStylePage(technique, cursor);
    if (request?.echo) {
      for (const entry of page.builds)
        entry.build.equipment = progenitorEquipment(entry.build.equipment);
    }
    return page;
  }

  // Firestore cursors belong to the technique query that produced them.
  const names = [technique, ...request.historicalNames];
  const [pageIndex, documentId] = (cursor ?? '0:').split(':');
  for (let index = Number(pageIndex); index < names.length; index++) {
    const page = await fetchStylePage(
      names[index],
      index === Number(pageIndex) ? documentId : undefined,
    );
    if (!page.builds.length && !page.nextCursor) continue;
    const builds = page.builds.map((entry) => {
      const rename = (name: string) => (request.historicalNames?.includes(name) ? technique : name);
      const { style, knownTechniques } = entry.build;
      return {
        ...entry,
        build: {
          ...entry.build,
          style: {
            ...style,
            id: rename(style.id),
            stances: style.stances.map((stance) => ({
              ...stance,
              techniques: stance.techniques.map(rename),
            })),
          },
          knownTechniques: knownTechniques.map((known) => ({ ...known, name: rename(known.name) })),
        },
      };
    });
    const nextCursor = page.nextCursor
      ? `${index}:${page.nextCursor}`
      : index + 1 < names.length
        ? `${index + 1}:`
        : null;
    return { builds, nextCursor };
  }
  return { builds: [], nextCursor: null };
}

export async function setStyleStar(buildId: string, starred: boolean) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: styleHeaders(),
    body: JSON.stringify({ kind: 'vote', buildId, starred }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Your vote could not be saved. Please try again.');
  return z
    .object({ stars: z.number().int().nonnegative(), starred: z.boolean() })
    .parse(await response.json());
}

export async function deleteSubmittedStyle(buildId: string) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: styleHeaders(),
    body: JSON.stringify({ kind: 'delete', buildId }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Your style could not be deleted. Please try again.');
  return z
    .object({ deleted: z.literal(true), count: z.number().int().nonnegative() })
    .parse(await response.json());
}

const countsSchema = z.record(z.number().int().nonnegative());
const submissionResultSchema = z.object({
  count: z.number().int().nonnegative(),
  duplicate: z.boolean(),
});

export async function fetchStyleCounts(): Promise<Record<string, number>> {
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Unable to load submission counts.');
  const counts = countsSchema.parse(await response.json());
  return Object.fromEntries(
    allStyleRequests.map((request) => [
      request.technique,
      [request.technique, ...(request.historicalNames ?? [])].reduce(
        (total, name) => total + (counts[name] ?? 0),
        0,
      ),
    ]),
  );
}

export async function submitStyle(
  request: StyleRequest,
  profile: BuilderProfile,
  version: string,
  balance?: GuidanceBuild['balance'],
) {
  if (!isPatreonBuild && !(await window.app?.getIsDev()))
    throw new Error('Style submissions require a Patreon or development build.');
  const headers = styleHeaders();
  const used = new Set(profile.style.stances.flatMap((stance) => stance.techniques));
  try {
    await window.discordAPI?.checkAuth();
    const token = (await window.discordAPI?.getAccessToken())?.token;
    if (token) headers['X-Discord-Token'] = token;
  } catch {
    // Discord credits are optional. A connection failure must not prevent submission.
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      technique: request.technique,
      version,
      build: {
        realm: request.realm,
        school: request.school,
        ...(request.echo && { equipment: progenitorEquipment(profile.equipment), balance }),
        style: profile.style,
        knownTechniques: profile.knownTechniques.filter((entry) => used.has(entry.name)),
      },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('Submission failed. Your style is still available to retry.');
  return submissionResultSchema.parse(await response.json());
}
