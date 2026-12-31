import { describe, expect, it, vi } from 'vitest';
import type { StoredPillarLayout } from '../types/entity';
import type * as pillarShardModule from '../data/items/pillarShards/pillarShards';
import { lifeFoundation } from '../data/items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { soulReinforcer } from '../data/items/pillarShards/pc/absorbers/jadeMine/soulReinforcer';
import { stablizerSplitter } from '../data/items/pillarShards/pc/channelling/fallenStar/stablizerSplitter';
import { portalExit } from '../data/items/pillarShards/pc/channelling/heavenlySword/portalExit';
import { redirectLeft } from '../data/items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../data/items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { separatorLeft } from '../data/items/pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../data/items/pillarShards/pc/channelling/jadeMine/separatorRight';
import { spreadOut } from '../data/items/pillarShards/pc/channelling/jadeMine/spreadOut';
import { pillarStabilizer } from '../data/items/pillarShards/pc/absorbers/jadeMine/pillarStabilizer';
import { grandEquilibriumShard } from '../data/items/pillarShards/pc/absorbers/jadeMine/grandEquilibriumShard';
import { heavensTouch } from '../data/items/pillarShards/pc/sources/heavensTouch';
import { getPillarImageDetails } from './getPillarImage';

// Exercise the real beam simulation without loading unrelated item catalogues.
vi.mock('../data/items/items', async () => {
  const { pillarShards } = await vi.importActual<typeof pillarShardModule>(
    '../data/items/pillarShards/pillarShards',
  );
  return { itemMap: Object.fromEntries(pillarShards.map((item) => [item.name, item])) };
});

type Layout = StoredPillarLayout['layout'];
const place = (x: number, y: number, shard = pillarStabilizer.name) => ({
  shard,
  pos: { x, y, rotation: 0 },
});
const layout = (shards: Layout['shards']): Layout => ({
  grid: shards.map(({ pos }) => `${pos.x}-${pos.y}`),
  shards,
});
const block = (width: number, height: number, x = 0, y = 0) =>
  Array.from({ length: width * height }, (_, i) =>
    place(x + (i % width), y + Math.floor(i / width)),
  );

describe('getPillarImageDetails', () => {
  it('leaves empty slots unassigned', () => {
    expect(getPillarImageDetails(undefined)).toBeUndefined();
    expect(getPillarImageDetails({ grid: ['0-0'], shards: [] })).toBeUndefined();
  });

  it('counts only positive stability from active shards, even with a stale activation cache', () => {
    // Ten 60-point receivers in one column. The other has a cost and a
    // disconnected five-point stabilizer until the last source turns upward.
    const pillar = {
      ...layout(
        Array.from({ length: 10 }, (_, i) => [
          place(0, i * 2, grandEquilibriumShard.name),
          place(0, i * 2 + 1, heavensTouch.name),
          place(1, i * 2, i === 9 ? pillarStabilizer.name : spreadOut.name),
          place(1, i * 2 + 1, heavensTouch.name),
        ]).flat(),
      ),
      activatedShards: [],
    };
    const last = pillar.shards[pillar.shards.length - 1];
    last.pos.rotation = 1;
    expect(getPillarImageDetails(pillar)?.image).toMatch(/\/needle\.png$/);
    last.pos.rotation = 0;
    expect(getPillarImageDetails(pillar)?.image).toMatch(/\/crystal-needle\.png$/);
    pillar.shards[2].shard = '';
    expect(getPillarImageDetails(pillar)?.image).toMatch(/\/needle\.png$/);
  });

  it('resolves both Root Crown filenames using supplied stability and ignores spare cells', () => {
    const pillar = layout(block(6, 12, -3, -8));
    for (const piece of pillar.shards.slice(0, 5)) piece.shard = lifeFoundation.name;
    pillar.grid.push('45-52');
    expect(getPillarImageDetails(pillar, 600)?.image).toMatch(/\/root-crown-565\.png$/);
    expect(getPillarImageDetails(pillar, 601)?.image).toMatch(/\/root-crown-640\.png$/);
  });

  it('distinguishes portal runs, including the standard counterpart of Folded Gates', () => {
    const exits = (width: number, height: number, x = 0, y = 0) =>
      block(width, height, x, y).map((p) => ({ ...p, shard: portalExit.name }));
    const gates = layout([...exits(1, 6), ...exits(1, 6, 4)]);
    expect(getPillarImageDetails(gates, 600)?.image).toMatch(/\/gates\.png$/);
    expect(getPillarImageDetails(gates, 601)?.image).toMatch(/\/crystal-gates\.png$/);
    expect(getPillarImageDetails(layout(exits(7, 1)), 601)?.image).toMatch(
      /\/crystal-arcade\.png$/,
    );
    expect(getPillarImageDetails(layout(exits(1, 7)), 601)?.image).toMatch(/\/crystal-chain\.png$/);
    expect(
      getPillarImageDetails(layout([...exits(1, 6, 3), ...exits(1, 1, 0, 5)]), 601)?.image,
    ).toMatch(/\/crystal-hook\.png$/);
  });

  it('recognises the eight-shard window only while its centre is empty', () => {
    const frame = block(3, 3).filter((p) => p.pos.x !== 1 || p.pos.y !== 1);
    for (const piece of frame) {
      const { x, y } = piece.pos;
      piece.shard =
        y === 0 && x === 1
          ? spreadOut.name
          : y === 0 || x === 1
            ? stablizerSplitter.name
            : soulReinforcer.name;
    }
    expect(getPillarImageDetails(layout(frame))?.image).toMatch(/\/window\.png$/);
    expect(getPillarImageDetails(layout(frame), 601)?.image).toMatch(/\/crystal-window\.png$/);
    expect(getPillarImageDetails(layout([...frame, place(1, 1)]))?.image).toMatch(/\/spark\.png$/);
  });

  it('matches the number of links and the relative heights of separated peaks', () => {
    const pair = (left: number, right: number, links: number) =>
      layout([
        ...block(5, left),
        ...block(5, right, 7),
        ...Array.from({ length: links }, (_, i) => block(2, 1, 5, 2 * i)).flat(),
      ]);
    expect(getPillarImageDetails(pair(8, 10, 1))).toEqual({
      image: expect.stringMatching(/\/twins\.png$/),
      flipX: false,
    });
    expect(getPillarImageDetails(pair(10, 8, 3))).toEqual({
      image: expect.stringMatching(/\/triple\.png$/),
      flipX: true,
    });
    expect(getPillarImageDetails(pair(10, 10, 3))?.image).toMatch(/\/levelTriple\.png$/);
    expect(getPillarImageDetails(pair(10, 10, 4))?.image).toMatch(/\/cleft\.png$/);
    expect(getPillarImageDetails(pair(8, 10, 1), 601)?.image).toMatch(/\/crystal-twins\.png$/);
    expect(getPillarImageDetails(pair(10, 8, 3), 601)).toEqual({
      image: expect.stringMatching(/\/crystal-triple\.png$/),
      flipX: true,
    });
    expect(getPillarImageDetails(pair(10, 10, 3), 601)?.image).toMatch(
      /\/crystal-levelTriple\.png$/,
    );
    expect(getPillarImageDetails(pair(10, 10, 4), 601)?.image).toMatch(/\/crystal-cleft\.png$/);
  });

  it('keeps the same crest image and mirrors it when the peak leans left', () => {
    const right = [...block(4, 3, 6), ...block(6, 7, 0, 3)];
    const left = right.map(({ pos }) => place(-pos.x, pos.y));
    const crest = getPillarImageDetails(layout(right));
    expect(crest).toEqual({ image: expect.stringMatching(/\/swept\.png$/), flipX: false });
    expect(getPillarImageDetails(layout(left))).toEqual({ image: crest?.image, flipX: true });
    expect(getPillarImageDetails(layout(left), 601)).toEqual({
      image: expect.stringMatching(/\/crystal-swept\.png$/),
      flipX: true,
    });
  });

  it.each([
    { shape: 'spark', shards: block(3, 3) },
    { shape: 'spire', shards: block(7, 7) },
    {
      shape: 'arch',
      shards: [...block(7, 12, 1), place(4, 12), ...block(9, 1, 0, 13), place(4, 14)],
    },
    {
      shape: 'stair',
      shards: block(6, 10).map((p, i) => ({
        ...p,
        shard: i < 5 ? redirectLeft.name : i < 9 ? redirectRight.name : p.shard,
      })),
    },
    {
      shape: 'openFoot',
      shards: block(7, 10).filter(({ pos }) => pos.y !== 7 || pos.x % 5 === 0 || pos.x === 6),
    },
    { shape: 'crown', shards: [...block(9, 2), ...block(5, 6, 2, 2)] },
    { shape: 'fan', shards: [...block(5, 6, 2), ...block(9, 2, 0, 6)] },
    { shape: 'broken', shards: block(9, 10).filter(({ pos }) => pos.x % 3 === 0 || pos.x === 8) },
  ])('selects both tiers for $shape', ({ shape, shards }) => {
    expect(getPillarImageDetails(layout(shards), 600)?.image).toContain('/' + shape + '.png');
    expect(getPillarImageDetails(layout(shards), 601)?.image).toContain(
      '/crystal-' + shape + '.png',
    );
  });

  it('distinguishes an open weave from a grid with a wide crossbar', () => {
    const weave = block(6, 20)
      .filter(({ pos }) => pos.x === 0 || pos.x === 5)
      .map((p, i) => ({
        ...p,
        shard: i < 5 ? separatorLeft.name : i < 10 ? separatorRight.name : p.shard,
      }));
    expect(getPillarImageDetails(layout(weave))?.image).toMatch(/\/braid\.png$/);
    expect(getPillarImageDetails(layout(weave), 601)?.image).toMatch(/\/crystal-braid\.png$/);
    const cross = [...block(20, 1), ...block(2, 9, 9, 1)];
    expect(getPillarImageDetails(layout(cross))?.image).toMatch(/\/sun\.png$/);
    expect(getPillarImageDetails(layout(cross), 601)?.image).toMatch(/\/crystal-sun\.png$/);
  });
});
