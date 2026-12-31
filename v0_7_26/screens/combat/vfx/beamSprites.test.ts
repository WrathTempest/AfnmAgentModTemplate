// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { prepareBeamBody } from './beamSprites';
import { withBeamHeightLimit } from './beamSizing';
import { registerBakedBeamGeometry } from './bakedCombatArt';
import {
  clearChoreographyArt,
  drawChoreographyMaterial,
  drawChoreographyRibbon,
  ensureVfxSprite,
  choreographySheet,
} from './choreographyArt';
import { loadVfxImage } from './vfxImages';
import { ActionSpriteCommands } from './actionSpriteRenderer';
import type { VfxSprite } from '../../../types/vfx';

vi.mock('./vfxImages', () => ({ loadVfxImage: vi.fn() }));

const Context = vi.fn<new () => CanvasRenderingContext2D>();
const drawImage = vi.fn();

function beamImage() {
  const image = document.createElement('img');
  image.src = 'https://example.com/registered-beam.png';
  image.width = 80;
  image.height = 20;
  registerBakedBeamGeometry(image.src, 80, 20, 4, 1, 4, {
    left: 1,
    right: 18,
    top: 4,
    bottom: 15,
    coreY: 10,
    coreHeight: 6,
  });
  const context = new Context();
  context.drawImage = drawImage;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  return image;
}

afterEach(() => {
  clearChoreographyArt();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it('registers only source cells and retains native blends on demand', () => {
  const beam = prepareBeamBody(beamImage());
  expect(beam.cells).toHaveLength(4);
  expect(drawImage).toHaveBeenCalledTimes(8);
  expect(beam.cells[0].width).toBe(38);
  expect(beam.cells[0].height).toBe(32);
  expect(beam.coreY).toBe(10);
  expect(beam.coreHeight).toBe(6);
  drawImage.mockClear();
  expect(beam.blend(0, 0)).toBe(beam.cells[0]);
  expect(drawImage).not.toHaveBeenCalled();
  const native = beam.blend(3, 6);
  expect(drawImage.mock.calls).toEqual([
    [beam.cells[3], 0, 0],
    [beam.cells[0], 0, 0],
  ]);
  expect(beam.blend(3, 6)).toBe(native);
  expect(drawImage).toHaveBeenCalledTimes(2);
});

it('preserves eighth-step interpolation and the loop seam without creating native blends on GPU', async () => {
  const image = beamImage();
  vi.mocked(loadVfxImage).mockResolvedValue(image);
  const definition: VfxSprite = {
    name: 'beam',
    image: image.src,
    kind: 'beam',
    columns: 4,
    rows: 1,
    frames: 4,
    registerBeam: true,
  };
  await ensureVfxSprite(definition);
  const sheet = choreographySheet(definition);
  if (!sheet?.beam) throw new Error('Missing beam');
  const blend = vi.spyOn(sheet.beam, 'blend');
  const commands = new ActionSpriteCommands();
  const sample = vi.spyOn(commands, 'drawSprite');
  drawChoreographyMaterial(commands, definition, 3.99, 0, 0, 120);
  expect(sample).toHaveBeenLastCalledWith(
    expect.objectContaining({ image: sheet.cells?.[3] }),
    expect.objectContaining({ image: sheet.cells?.[0] }),
    7 / 8,
    expect.any(Number),
    expect.any(Number),
    120,
    expect.any(Number),
  );
  drawChoreographyRibbon(
    commands,
    definition,
    [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
    ],
    10,
    1.49,
    1,
  );
  expect(sample.mock.calls.at(-1)?.[2]).toBe(3 / 8);
  expect(blend).not.toHaveBeenCalled();
  const native = new Context();
  native.save = vi.fn();
  native.restore = vi.fn();
  native.translate = vi.fn();
  native.rotate = vi.fn();
  native.drawImage = drawImage;
  native.globalAlpha = 1;
  drawChoreographyMaterial(native, definition, 3.99, 0, 0, 120);
  expect(blend).toHaveBeenCalledWith(3, 7);
});

it('caps the full beam halo on Canvas and GPU after core scaling, including ribbons', async () => {
  const image = beamImage();
  vi.mocked(loadVfxImage).mockResolvedValue(image);
  const sprite: VfxSprite = {
    name: 'oversized beam',
    image: image.src,
    kind: 'beam',
    columns: 4,
    rows: 1,
    frames: 4,
    registerBeam: true,
  };
  await ensureVfxSprite(sprite);
  const commands = new ActionSpriteCommands();
  const sample = vi.spyOn(commands, 'drawSprite');
  const native = new Context();
  native.save = vi.fn();
  native.restore = vi.fn();
  native.translate = vi.fn();
  native.rotate = vi.fn();
  native.drawImage = drawImage;
  native.globalAlpha = 1;
  const points = [
    { x: 0, y: 0 },
    { x: 400, y: 0 },
  ];
  for (const limit of [24, 60, 90]) {
    withBeamHeightLimit(commands, limit, () => {
      drawChoreographyMaterial(commands, sprite, 0, 0, 0, 400, 200);
      drawChoreographyRibbon(commands, sprite, points, 200, 0);
    });
    expect(sample.mock.calls.at(-2)?.[5]).toBe(400);
    expect(sample.mock.calls.at(-2)?.[6]).toBe(limit);
    expect(sample.mock.calls.at(-1)?.[6]).toBe(limit);
    withBeamHeightLimit(native, limit, () => {
      drawChoreographyMaterial(native, sprite, 0, 0, 0, 400, 200);
      expect(drawImage.mock.calls.at(-1)?.[4]).toBe(limit);
      drawChoreographyRibbon(native, sprite, points, 200, 0);
      expect(drawImage.mock.calls.at(-1)?.[8]).toBe(limit);
    });
  }
  // A small emitter's cap must not leak into the next actor's draw.
  drawChoreographyMaterial(commands, sprite, 0, 0, 0, 400, 200);
  expect(sample.mock.calls.at(-1)?.[6]).toBe(90);
  // Cropped art with no core registration obeys the same cap.
  const unregistered = {
    ...sprite,
    registerBeam: false,
    content: { x: 0, y: 0, width: 20, height: 20 },
  };
  await ensureVfxSprite(unregistered);
  drawChoreographyRibbon(commands, unregistered, points, 500, 0);
  expect(sample.mock.calls.at(-1)?.[6]).toBe(90);
  // Narrow cores retain their authored width.
  drawChoreographyMaterial(commands, sprite, 0, 0, 0, 400, 2);
  expect(sample.mock.calls.at(-1)?.[6]).toBeCloseTo((2 * 32) / 6);
});
