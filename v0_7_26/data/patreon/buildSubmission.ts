import { GAME_VERSION } from '../../types/gameVersion';
import { physicalStatistics } from '../../types/stat';
import { PlayerEntity } from '../../types/entity';
import { BreakthroughState } from '../../types/breakthrough';
import { EntityImage } from '../../types/entityImage';
import { ItemDesc } from '../../types/item';
import { selectActiveImagePack } from '../../util/resolveImagePack';
import { figmentToPartyMember } from '../../util/figmentToPartyMember';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { NormalizedBuildSubmission, SubmissionImages } from '../../types/buildSubmission';

declare const __BUILD_SUBMISSION_ENDPOINT__: string;

/** The pose slots the submission carries, matching SubmissionImages. */
const SUBMISSION_IMAGE_SLOTS: (keyof SubmissionImages)[] = [
  'idle',
  'hit',
  'support',
  'defensive',
  'utility',
  'offensive',
  'aggressive',
];

/**
 * Extract the renderable pose-slot filenames from an entity's EntityImage.
 * Shared by the player and a companion figment, since both use the same
 * pose-slot package.
 *
 * A stored EntityImage carries conditional `variants` plus per-slot scale
 * numbers, offset objects, a title and a condition. The submission only
 * supports the flat set of base poses. We evaluate the variant conditions
 * against `variables` and submit the pack that is currently active (the first
 * matching variant merged over the base, or the base when none match), keeping
 * only its string-valued pose slots. The non-string fields are dropped: passing
 * them on would later reach `readForSubmission`, which does
 * `path.join(folder, value)` and throws on a number, object, or array.
 */
function extractSubmissionImages(images: EntityImage, variables: Record<string, number>): SubmissionImages {
  const active = selectActiveImagePack(images, variables);
  const out: SubmissionImages = {};
  for (const slot of SUBMISSION_IMAGE_SLOTS) {
    const value = active[slot];
    if (typeof value === 'string') out[slot] = value;
  }
  return out;
}

/**
 * Normalises a PlayerEntity into a NormalizedBuildSubmission suitable for
 * server submission.
 *
 * Stat normalisation: each physical stat is expressed as a *relative* fraction
 * of the player's total physical stat pool (all values sum to 1.0).  This
 * means mods that inflate absolute values don't affect the submitted ratios —
 * the challenger rebuild distributes the realm's available physical-stat budget
 * according to the player's proportional build.
 */
export function normalizeBuild(
  player: PlayerEntity,
  displayName: string,
  playerId: string,
  breakthrough: BreakthroughState,
  imageVariables: Record<string, number> = {},
  gameFlags: Record<string, number> = {},
): NormalizedBuildSubmission {
  const total = physicalStatistics.reduce(
    (sum, stat) => sum + Math.max(0, player.physicalStats[stat] ?? 0),
    0,
  );
  const fallback = 1 / physicalStatistics.length;

  const physicalStatRelativeRatios = {} as NormalizedBuildSubmission['physicalStatRelativeRatios'];
  for (const stat of physicalStatistics) {
    const raw = Math.max(0, player.physicalStats[stat] ?? 0);
    physicalStatRelativeRatios[stat] = total > 0 ? raw / total : fallback;
  }

  const build: NormalizedBuildSubmission = {
    version: GAME_VERSION,
    playerId,
    displayName,
    realm: player.realm,
    realmProgress: player.realmProgress,
    physicalStatRelativeRatios,
    battlesense: player.socialStats.battlesense ?? 0,
    knownTechniques: player.knownTechniques,
    currentStyle: player.currentStyle ?? null,
    equipment: {
      clothing: player.clothing,
      mount: player.mount,
      // Drop empty slots. JSON.stringify turns `undefined` array holes into
      // `null`, which the server's equipment schema rejects. The challenge
      // rebuild filters empties out anyway, so slot positions do not matter.
      talismans: (player.talismans ?? []).filter((t): t is ItemDesc => t != null),
      artefacts: (player.artefacts ?? []).filter((a): a is ItemDesc => a != null),
    },
    submittedAt: new Date().toISOString(),
    sex: player.sex,
    imageId: player.imageId,
    imageIndex: player.imageIndex,
    background: player.background ?? [],
    destiny: player.destiny ?? [],
    consumedStatPills: player.consumedStatPills ?? [],
    breakthrough,
    affinities: player.affinities,
    pillsPerRound: player.socialStats.pillsPerRound ?? 1,
    qiDroplets: player.qiDroplets ?? 0,
    ...(player.customImages !== undefined && {
      customImages: extractSubmissionImages(player.customImages, imageVariables),
    }),
    ...(player.currentAutoUseLoadout !== undefined && {
      currentAutoUseLoadout: player.currentAutoUseLoadout,
    }),
  };

  const lf = breakthrough.lifeFlourishing;
  const figment = lf?.evokedFigmentId
    ? lf.storedFigments.find((f) => f.id === lf.evokedFigmentId)
    : undefined;
  if (figment?.primarySpecies && figment.secondarySpecies && figment.stances.length > 0) {
    const upgrades = lf?.figmentUpgrades;

    // Resolve the figment's active image variant against the same context it
    // renders with in combat: its own reconstructed combat-entity variables
    // (hp%, tier, etc.) merged over the current game flags. Mirrors how
    // figmentToPartyMember picks the active pack for the live party member.
    const figmentEnemy = figmentToPartyMember(figment, player, upgrades, undefined, undefined, gameFlags);
    const figmentImageVariables = figmentEnemy?.preconfiguredCombatEntity
      ? { ...gameFlags, ...getVariablesFromEntity(figmentEnemy.preconfiguredCombatEntity).asRecord() }
      : gameFlags;

    build.lifeform = {
      primarySpecies: figment.primarySpecies,
      secondarySpecies: figment.secondarySpecies,
      name: figment.customName ?? figment.autoName,
      stances: figment.stances,
      currentStyle: figment.currentStyle,
      assignedTiers: figment.assignedTiers,
      ...(upgrades !== undefined && { upgrades }),
      ...(figment.customImages !== undefined && {
        customImages: extractSubmissionImages(figment.customImages, figmentImageVariables),
      }),
    };
  }

  return build;
}

export type AuthProvider = 'patreon' | 'discord';

export class BuildRateLimitError extends Error {
  constructor(readonly seconds: number) {
    super(`Build changes rate limited for ${seconds}s`);
  }
}

// A limit on membership checks for posting must never block a withdrawal.
const discordCooldowns = new Map<string, number>();

async function requestBuildChange(
  playerId: string,
  provider: AuthProvider,
  url: string,
  options: RequestInit,
): Promise<Response> {
  if (provider !== 'discord') return fetch(url, options);
  const key = `${options.method}:${playerId}`;
  const remaining = (discordCooldowns.get(key) ?? 0) - Date.now();
  if (remaining > 0) throw new BuildRateLimitError(Math.ceil(remaining / 1000));
  discordCooldowns.delete(key);
  const response = await fetch(url, options);
  if (response.status === 429) {
    const seconds = Number(response.headers.get('Retry-After'));
    if (Number.isFinite(seconds) && seconds > 0) {
      discordCooldowns.set(key, Date.now() + seconds * 1000);
      throw new BuildRateLimitError(Math.ceil(seconds));
    }
  }
  return response;
}

/**
 * Fires-and-forgets a build submission to the configured server endpoint.
 * Silently succeeds if no endpoint is configured (dev / non-patreon builds).
 * Returns the server-assigned build ID on success.
 *
 * The `authToken` is the OAuth access token for the authenticated user and is
 * forwarded to the server so it can independently verify membership with
 * Patreon or Discord before accepting the submission.
 */
export async function submitBuild(
  build: NormalizedBuildSubmission,
  authToken: string,
  authProvider: AuthProvider,
  customImagesData?: Record<string, string>,
  lifeformCustomImagesData?: Record<string, string>,
): Promise<string> {
  const endpoint: string =
    typeof __BUILD_SUBMISSION_ENDPOINT__ !== 'undefined' ? __BUILD_SUBMISSION_ENDPOINT__ : '';

  if (!endpoint) return '';

  // Replace filename-based customImages with the base64 data for the wire payload.
  const { customImages: _localFilenames, lifeform, ...buildWithoutImages } = build;

  // The figment's customImages field carries local filenames the same way the
  // top-level one does; swap them for base64 the same way, through the same
  // field name, so the server treats both bundles identically.
  let wireLifeform: NormalizedBuildSubmission['lifeform'];
  if (lifeform) {
    const { customImages: _lifeformLocalFilenames, ...lifeformWithoutImages } = lifeform;
    wireLifeform =
      lifeformCustomImagesData !== undefined
        ? { ...lifeformWithoutImages, customImages: lifeformCustomImagesData }
        : lifeformWithoutImages;
  }

  const wirePayload = {
    ...buildWithoutImages,
    ...(customImagesData !== undefined && { customImages: customImagesData }),
    ...(wireLifeform !== undefined && { lifeform: wireLifeform }),
  };

  const response = await requestBuildChange(
    build.playerId,
    authProvider,
    `${endpoint}/api/builds`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
        'X-Auth-Provider': authProvider,
      },
      body: JSON.stringify(wirePayload),
    },
  );

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const body = (await response.json()) as {
        error?: string;
        details?: Array<{ path?: (string | number)[]; message?: string }>;
      };
      if (body.error) detail = body.error;
      // Validation failures carry a details array; append the first field error
      // so the player sees what was wrong, not just "Invalid build data".
      const first = body.details?.[0];
      if (first?.message) {
        const where = first.path && first.path.length > 0 ? ` (${first.path.join('.')})` : '';
        detail = `${detail}: ${first.message}${where}`;
      }
    } catch {
      /* ignore */
    }
    // Surface the server's human-readable reason (e.g. "Active supporter
    // membership required") as the error message so the UI can show it directly.
    throw new Error(detail || `Submission failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as { id?: string };
  return data.id ?? '';
}

/**
 * Deletes the player's submitted build from the server.
 * Silently succeeds if no endpoint is configured.
 *
 * The `authToken` is forwarded so the server can verify the caller is the
 * same user who submitted the build.
 */
export async function deleteBuild(
  buildId: string,
  playerId: string,
  authToken: string,
  authProvider: AuthProvider,
): Promise<void> {
  const endpoint: string =
    typeof __BUILD_SUBMISSION_ENDPOINT__ !== 'undefined' ? __BUILD_SUBMISSION_ENDPOINT__ : '';

  if (!endpoint || !buildId) return;

  const response = await requestBuildChange(
    playerId,
    authProvider,
    `${endpoint}/api/builds/${encodeURIComponent(buildId)}?playerId=${encodeURIComponent(playerId)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'X-Auth-Provider': authProvider,
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Build deletion failed: ${response.status} ${response.statusText}`);
  }
}
