// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fetchSubmittedStyles,
  submitStyle,
  setStyleStar,
  deleteSubmittedStyle,
} from './styleBuilderApi';
import { progenitorRequests, styleRequests } from '../../data/styleBuilder/styleRequests';
import { createBuilderProfile, restoreStyleDraft } from './styleBuilderData';
import { verifyStyleContributor } from '../../../firebase/functions/src/styleBuildCredits';
import type { DiscordAuthStatus } from '../../types/electron';

vi.mock('../../util/patreonMode', () => ({ isPatreonBuild: true }));
vi.mock('../../components/hooks/analytics/AnalyticsService', () => ({
  getAnalyticsService: () => null,
}));

const connected: DiscordAuthStatus = {
  authorized: false,
  needsLogin: false,
  userId: '123456789',
  username: 'Designer',
};

function mockDiscord(status: DiscordAuthStatus, login = connected) {
  const api = {
    checkAuth: vi.fn(async () => status),
    startAuth: vi.fn(async () => login),
    getAccessToken: vi.fn(async () => ({ token: 'discord-token' })),
    cancelAuth: vi.fn(async () => {}),
    clearAuth: vi.fn(async () => {}),
  };
  vi.stubGlobal('discordAPI', api);
  return api;
}

afterEach(() => vi.unstubAllGlobals());

describe('style submission credits', () => {
  const request = styleRequests[0];
  const submit = () => submitStyle(request, createBuilderProfile(request), 'test');

  it('submits only techniques used in stances and preserves the editor catalogue', async () => {
    const profile = createBuilderProfile(request);
    const original = structuredClone(profile);
    const fetch = vi.fn(async () => Response.json({ count: 1, duplicate: false }));
    vi.stubGlobal('fetch', fetch);
    await submitStyle(request, profile, 'test');
    const used = new Set(profile.style.stances.flatMap((stance) => stance.techniques));
    const knownTechniques = profile.knownTechniques.filter((entry) => used.has(entry.name));
    expect(knownTechniques.length).toBeLessThan(profile.knownTechniques.length);
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        body: JSON.stringify({
          technique: request.technique,
          version: 'test',
          build: {
            realm: request.realm,
            school: request.school,
            style: profile.style,
            knownTechniques,
          },
        }),
      }),
    );
    expect(profile).toEqual(original);
  });

  it('round-trips progenitor equipment, calibration and used masteries', async () => {
    const target = progenitorRequests.find((entry) => entry.school === 'weapon')!;
    const profile = createBuilderProfile(target);
    profile.style.stances[0].techniques[0] = 'Repair Puppets';
    profile.equipment = {
      talismans: target.echo!.talismans?.map(({ name }) => ({ name })) ?? [],
      artefacts: [{ name: 'Legacy artefact' }],
      mount: { name: 'Legacy mount' },
    };
    profile.knownTechniques = [
      { name: 'Repair Puppets', mastery: [{ name: 'heal', tier: 'transcendent' }] },
    ];
    const balance = { hp: 1.25, power: 1.25 };
    let body: { technique?: string; build?: unknown } = {};
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      if (typeof init.body === 'string') {
        body = JSON.parse(init.body);
        return Response.json({ count: 1, duplicate: false });
      }
      return Response.json({
        builds: [
          {
            id: 'echo',
            build: { ...profile, school: target.school, balance },
            stars: 0,
            starred: false,
          },
        ],
        nextCursor: null,
      });
    });
    await submitStyle(target, profile, 'test', balance);
    expect(body.technique).toBe(target.technique);
    expect(body.build).toMatchObject({
      equipment: { talismans: profile.equipment.talismans, artefacts: [] },
    });
    expect(body.build).not.toHaveProperty('equipment.mount');
    const result = await fetchSubmittedStyles(target.technique);
    expect(result.builds[0].build.equipment).not.toHaveProperty('mount');
    expect(result.builds[0].build).toMatchObject({
      equipment: { talismans: profile.equipment.talismans, artefacts: [] },
      knownTechniques: profile.knownTechniques,
      balance,
    });
  });

  it('submits without account credentials or prompting for Discord', async () => {
    const discord = mockDiscord({ authorized: false, needsLogin: true });
    discord.getAccessToken.mockResolvedValue({ token: '' });
    const fetch = vi.fn(async () => Response.json({ count: 1, duplicate: false }));
    vi.stubGlobal('fetch', fetch);
    await submit();
    expect(discord.startAuth).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: { 'Content-Type': 'application/json', 'X-Player-Id': expect.any(String) },
      }),
    );
  });

  it('reuses an existing Discord identity without requiring a Discord supporter role', async () => {
    const discord = mockDiscord(connected);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ count: 1, duplicate: false })),
    );
    await submit();
    expect(discord.startAuth).not.toHaveBeenCalled();
  });

  it('submits even if Discord is unavailable or fails', async () => {
    const fetch = vi.fn(async () => Response.json({ count: 1, duplicate: false }));
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('discordAPI', undefined);
    await submit();
    const discord = mockDiscord(connected);
    discord.checkAuth.mockRejectedValue(new Error('Offline'));
    await submit();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('uses the same persistent player ID when adding and removing a star without login', async () => {
    const fetch = vi.fn(async () => Response.json({ stars: 1, starred: true }));
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('discordAPI', undefined);
    await setStyleStar('a'.repeat(64), true);
    await setStyleStar('a'.repeat(64), false);
    const playerId = localStorage.getItem('analyticsPlayerId');
    expect(playerId).toBeTruthy();
    for (const starred of [true, false]) {
      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: { 'Content-Type': 'application/json', 'X-Player-Id': playerId },
          body: JSON.stringify({ kind: 'vote', buildId: 'a'.repeat(64), starred }),
        }),
      );
    }
  });

  it('deletes a submitted style using the persistent player identity', async () => {
    const fetch = vi.fn(async () => Response.json({ deleted: true, count: 0 }));
    vi.stubGlobal('fetch', fetch);
    await deleteSubmittedStyle('a'.repeat(64));
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Player-Id': expect.any(String) },
        body: JSON.stringify({ kind: 'delete', buildId: 'a'.repeat(64) }),
      }),
    );
  });

  it('uses the Discord API identity for credits and falls back to username', async () => {
    const fetch = vi.fn(async () =>
      Response.json({ id: '123456789', username: 'designer', global_name: null }),
    );
    vi.stubGlobal('fetch', fetch);
    expect(await verifyStyleContributor('token')).toEqual({
      discordUserId: '123456789',
      username: 'designer',
      displayName: 'designer',
    });
    expect(fetch).toHaveBeenCalledWith(
      'https://discord.com/api/users/@me',
      expect.objectContaining({
        headers: { Authorization: 'Bearer token' },
      }),
    );
  });

  it('rejects an invalid Discord token or identity', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 401 })),
    );
    expect(await verifyStyleContributor('invalid')).toBeNull();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ username: 'unverified' })),
    );
    expect(await verifyStyleContributor('invalid')).toBeNull();
  });
});

it('lets older clients read compatible styles on a mixed-version page', async () => {
  const entry = {
    id: 'one',
    stars: 0,
    starred: false,
    build: {
      realm: 'bodyForging',
      school: 'weapon',
      knownTechniques: [{ name: 'Hammer' }],
      style: { id: 'test', name: 'style', stances: [{ name: 'stance', techniques: ['Hammer'] }] },
    },
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        builds: [{ ...entry, build: { future: true } }, entry],
        nextCursor: 'two',
      }),
    ),
  );
  expect(await fetchSubmittedStyles('Hammer')).toEqual({ builds: [entry], nextCursor: 'two' });
});

it('restores a Ten Thousand Darts draft and lists its old voted build under Splinter Bore', async () => {
  const request = styleRequests.find((entry) => entry.technique === 'Splinter Bore');
  if (!request) throw new Error('Missing Splinter Bore request');
  const oldName = 'Ten Thousand Darts';
  const draft = {
    id: oldName,
    name: 'My cannon style',
    stances: [{ name: 'Rotation', techniques: [oldName] }],
  };
  const restored = restoreStyleDraft({ [oldName]: draft }, request);
  expect(restored).toEqual({
    ...draft,
    id: request.technique,
    stances: [{ name: 'Rotation', techniques: [request.technique] }],
  });
  const entry = {
    id: 'rated',
    stars: 4,
    starred: true,
    build: {
      realm: request.realm,
      school: request.school,
      style: draft,
      knownTechniques: [{ name: oldName }],
    },
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      Response.json({
        builds: new URL(url).searchParams.get('technique') === oldName ? [entry] : [],
        nextCursor: null,
      }),
    ),
  );
  expect(await fetchSubmittedStyles(request.technique)).toEqual({
    builds: [
      {
        ...entry,
        build: { ...entry.build, style: restored, knownTechniques: [{ name: request.technique }] },
      },
    ],
    nextCursor: null,
  });
});
