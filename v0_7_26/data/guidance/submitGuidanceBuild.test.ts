import { gunzipSync } from 'node:zlib';
import { decodeGuidanceLibrary } from '../../../firebase/functions/src/guidanceBuildCodec';
import { afterEach, expect, it, vi } from 'vitest';
import { submitGuidanceBuild, flushGuidanceBuilds } from './submitGuidanceBuild';
import type { StoredStyle } from '../../types/entity';

afterEach(async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
  await flushGuidanceBuilds();
  vi.restoreAllMocks();
});
const style: StoredStyle = {
  name: 'Player-chosen name',
  id: 'save-id',
  stances: [
    { name: 'My stance', techniques: ['Ritual'], stanceRule: { kind: 'rotation', position: 0 } },
    { name: 'Next stance', techniques: ['Ritual'], stanceRule: { kind: 'rotation', position: 1 } },
  ],
};

it('skips single-stance victories without queueing an upload', async () => {
  const request = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
  const single = { ...style, stances: style.stances.slice(0, 1) };
  await submitGuidanceBuild('meridianOpening', 'blood', single, [{ name: 'Ritual' }]);
  await flushGuidanceBuilds();
  expect(request).not.toHaveBeenCalled();
});

it('submits only canonical used build data without identity or unused techniques', async () => {
  const request = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
  await submitGuidanceBuild('meridianOpening', 'blood', style, [
    { name: 'Ritual' },
    { name: 'Unused' },
  ]);
  const bytes = request.mock.calls[0][1]?.body;
  if (!(bytes instanceof Blob)) throw new Error('Missing binary submission');
  const [body] = decodeGuidanceLibrary(
    JSON.parse(gunzipSync(Buffer.from(await bytes.arrayBuffer())).toString()),
  );
  expect(bytes.size).toBeLessThan(150);
  expect(body).toEqual({
    realm: 'meridianOpening',
    school: 'blood',
    style: {
      name: '',
      id: '',
      stances: [
        { name: 's0', techniques: ['Ritual'], stanceRule: { kind: 'rotation', position: 0 } },
        { name: 's1', techniques: ['Ritual'], stanceRule: { kind: 'rotation', position: 1 } },
      ],
    },
    knownTechniques: [{ name: 'Ritual' }],
  });
});

it('does not propagate a submission failure into combat completion', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  await expect(
    submitGuidanceBuild('meridianOpening', 'blood', style, [{ name: 'Ritual' }]),
  ).resolves.toBeUndefined();
});

it('includes selected equipment and its metadata in the compressed payload', async () => {
  const request = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
  const equipment = {
    condensationArt: { name: 'Cycle Of Nine Art' },
    clothing: {
      name: 'Selected Robe',
      harmonyAugment: { type: 'returningCycle' as const, quality: 4 },
      enchantment: { kind: 'Selected Enchantment', rarity: 'empowered' as const },
      hiddenPotential: 2,
    },
    talismans: [{ name: 'Selected Talisman' }],
    artefacts: [{ name: 'Selected Artefact' }],
    mount: { name: 'Selected Mount' },
  };
  await submitGuidanceBuild('coreFormation', 'blood', style, [{ name: 'Ritual' }], equipment);
  const bytes = request.mock.calls[0][1]?.body;
  if (!(bytes instanceof Blob)) throw new Error('Missing binary submission');
  const [body] = decodeGuidanceLibrary(
    JSON.parse(gunzipSync(Buffer.from(await bytes.arrayBuffer())).toString()),
  );
  expect(body.equipment).toEqual(equipment);
  expect(body).not.toHaveProperty('equipmentPool');
});

it('retains temporary failures and retries the same canonical build on the next flush', async () => {
  const request = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response('', { status: 503 }))
    .mockResolvedValue(new Response('{}'));
  await submitGuidanceBuild('meridianOpening', 'blood', style, [{ name: 'Ritual' }]);
  await flushGuidanceBuilds();
  expect(request).toHaveBeenCalledTimes(2);
  const first = request.mock.calls[0][1]?.body;
  const second = request.mock.calls[1][1]?.body;
  if (!(first instanceof Blob) || !(second instanceof Blob))
    throw new Error('Missing binary retries');
  expect(await first.arrayBuffer()).toEqual(await second.arrayBuffer());
  await flushGuidanceBuilds();
  expect(request).toHaveBeenCalledTimes(2);
});

it('discards permanently invalid modded builds rather than retrying forever', async () => {
  const request = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response('', { status: 400 }));
  await submitGuidanceBuild('meridianOpening', 'blood', style, [{ name: 'Ritual' }]);
  await flushGuidanceBuilds();
  expect(request).toHaveBeenCalledTimes(1);
});
