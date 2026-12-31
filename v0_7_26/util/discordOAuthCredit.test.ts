import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const electronMocks = vi.hoisted(() => ({
  getPath: vi.fn((_name: string) => ''),
  openExternal: vi.fn(async (_url: string) => {}),
  isEncryptionAvailable: vi.fn(() => false),
}));

vi.mock('electron', () => ({
  app: { getPath: electronMocks.getPath },
  shell: { openExternal: electronMocks.openExternal },
  safeStorage: { isEncryptionAvailable: electronMocks.isEncryptionAvailable },
}));

describe('Discord identity for bug report credit', () => {
  let appDataPath = '';
  let openedAuthUrl: string | null = null;
  let cancelAuth: (() => void) | null = null;
  let originalFetch: typeof fetch;

  beforeEach(() => {
    vi.stubGlobal('__PATREON_BUILD__', 'patreon');
    vi.stubGlobal('__DISCORD_CLIENT_ID__', 'client-id');
    vi.stubGlobal('__DISCORD_CLIENT_SECRET__', 'client-secret');
    vi.stubGlobal('__DISCORD_GUILD_ID__', 'guild-id');
    vi.stubGlobal('__DISCORD_ROLE_INNER_DISCIPLE__', 'inner-role');
    vi.stubGlobal('__DISCORD_ROLE_CORE_DISCIPLE__', 'core-role');
    appDataPath = mkdtempSync(path.join(os.tmpdir(), 'discord-oauth-credit-'));
    electronMocks.getPath.mockReturnValue(appDataPath);
    electronMocks.openExternal.mockImplementation(async (url: string) => {
      openedAuthUrl = url;
    });

    originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/oauth2/token')) {
        return Response.json({ access_token: 'access-token', refresh_token: 'refresh-token' });
      }
      if (url.includes('/guilds/')) {
        return new Response('Guild lookup failed', { status: 503 });
      }
      if (url.endsWith('/users/@me')) {
        return Response.json({ id: '123456789012345678', username: 'Marethyu' });
      }
      throw new Error(`Unexpected request: ${url}`);
    });
  });

  afterEach(() => {
    cancelAuth?.();
    cancelAuth = null;
    globalThis.fetch = originalFetch;
    vi.unstubAllGlobals();
    vi.resetModules();
    if (appDataPath) rmSync(appDataPath, { recursive: true, force: true });
    appDataPath = '';
    openedAuthUrl = null;
  });

  function storeOlderGrant() {
    const directory = path.join(appDataPath, 'AscendFromNineMountains');
    mkdirSync(directory);
    const file = path.join(directory, 'discord-auth.json');
    const grant = {
      access_token: 'old-access',
      refresh_token: 'old-refresh',
      last_check: Date.now() - 2 * 24 * 60 * 60 * 1000,
      authorized_roles: ['core-role'],
      user_id: '123456789012345678',
      username: 'Marethyu',
    };
    writeFileSync(file, JSON.stringify(grant));
    return { file, grant };
  }

  it('keeps the rotated tokens when a guild request fails during overlapping checks', async () => {
    const { file, grant } = storeOlderGrant();
    const auth = await import('../../electron/main/discord-auth');
    const [dialog, upload] = await Promise.all([auth.checkDiscordAuth(), auth.checkDiscordAuth()]);
    expect(dialog).toEqual(upload);
    expect(dialog).toMatchObject({
      authorized: true,
      username: grant.username,
      refreshFailed: false,
    });
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
    expect(auth.getDiscordAccessToken()).toBe('access-token');
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual({
      ...grant,
      access_token: 'access-token',
      refresh_token: 'refresh-token',
    });
  });

  it.each(['patreon', ''])(
    'offers reconnection for an expired grant on build "%s"',
    async (build) => {
      vi.stubGlobal('__PATREON_BUILD__', build);
      storeOlderGrant();
      globalThis.fetch = vi.fn(async () => new Response(null, { status: 401 }));
      const auth = await import('../../electron/main/discord-auth');
      expect(await auth.checkDiscordAuth()).toEqual({
        authorized: true,
        needsLogin: false,
        refreshFailed: true,
      });
    },
  );

  it('returns the Discord identity on normal builds without a guild-role lookup', async () => {
    vi.stubGlobal('__PATREON_BUILD__', '');

    const discordAuth = await import('../../electron/main/discord-auth');
    cancelAuth = discordAuth.cancelDiscordOAuth;
    const authPromise = discordAuth.startDiscordOAuth();

    await vi.waitFor(() => expect(openedAuthUrl).not.toBeNull());
    if (!openedAuthUrl) throw new Error('Discord authorization page was not opened');
    const authUrl = new URL(openedAuthUrl);
    const callbackUrl = new URL('http://127.0.0.1:9824/discord/callback');
    callbackUrl.searchParams.set('code', 'authorization-code');
    callbackUrl.searchParams.set('state', authUrl.searchParams.get('state') ?? '');
    const callbackResponse = await originalFetch(callbackUrl);
    expect(callbackResponse.status).toBe(200);

    const status = await authPromise;
    expect(status.username).toBe('Marethyu');
    expect(status.userId).toBe('123456789012345678');
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
  });
});
