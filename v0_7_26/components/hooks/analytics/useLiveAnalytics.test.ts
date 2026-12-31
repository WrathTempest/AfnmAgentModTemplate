// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { pollLiveAnalytics } from './useLiveAnalytics';

const playerId = '12fea255-1de5-4f50-ac52-55f6c39da8be';
const id = '1234567890abcdefghij';
const controller = new AbortController();
const requests = [
  { id, selectors: ['player.realm', 'flags.0', 'flags.length', 'absent', 'toString'] },
];

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it('waits for a save, retries failed submissions and acknowledges a request across saves', async () => {
  const answers: unknown[] = [];
  vi.stubGlobal('fetch', async (url: string, options: { body: string }) => {
    if (url.endsWith('/active')) return Response.json(requests);
    answers.push(JSON.parse(options.body));
    return new Response(null, { status: answers.length === 1 ? 503 : 204 });
  });
  const save = () => ({ player: { realm: 'mundane', hp: 10 }, flags: [false] });
  const poll = (getSave?: () => unknown) => pollLiveAnalytics(playerId, getSave, controller.signal);
  await poll();
  expect(answers).toEqual([]);
  await poll(save);
  await poll(save);
  await poll(() => ({ player: { realm: 'different' } }));
  const expected = {
    requestId: id,
    playerId,
    values: {
      'player.realm': 'mundane',
      'flags.0': false,
      'flags.length': 1,
      absent: null,
      toString: null,
    },
  };
  expect(answers).toEqual([expected, expected]);
});

it('leaves a scoped request pending until a qualifying save responds once', async () => {
  const eligibleWhen = "player.player.realm == 'lifeFlourishing'";
  const answers: unknown[] = [];
  vi.stubGlobal('fetch', async (url: string, options: { body: string }) => {
    if (url.endsWith('/active')) {
      return Response.json([{ id, selectors: ['breakthrough.pillarCreation'], eligibleWhen }]);
    }
    answers.push(JSON.parse(options.body));
    return new Response(null, { status: 204 });
  });
  const poll = (realm?: string) =>
    pollLiveAnalytics(
      playerId,
      () => ({
        player: { player: { realm } },
        breakthrough: { pillarCreation: { grid: ['0-0'] } },
      }),
      controller.signal,
    );

  await poll();
  await poll('pillarCreation');
  expect(answers).toHaveLength(0);
  expect(localStorage.length).toBe(0);
  await poll('lifeFlourishing');
  await poll('lifeFlourishing');
  expect(answers).toEqual([
    {
      requestId: id,
      playerId,
      values: {
        'breakthrough.pillarCreation': { grid: ['0-0'] },
      },
    },
  ]);
});
