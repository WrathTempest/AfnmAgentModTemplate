import type { NodeReveal } from './NodeReveal';
import type { EmissionField } from './EmissionField';
import type { StoneContext } from './StoneDepth';

export const mineTextureUnits = Object.freeze({
  grain: 0,
  field: 1,
  mask: 2,
  emission: 3,
  rock: 4,
  depths: 5,
  atlas: 6,
  rawField: 7,
});

export interface MineGpuTextureFrame {
  artwork?: { canvas: HTMLCanvasElement; revision: number };
  nodeReveal?: NodeReveal;
  emissionField?: EmissionField;
  stone?: StoneContext;
}

export interface MineGpuTextureStats {
  detailUploads: number;
  maskUploads: number;
  emissionUploads: number;
  atlasUploads: number;
}

/** Own the backdrop's textures and upload only changed source surfaces. */
export function createMineGpuTextures(gl: WebGLRenderingContext) {
  const owned: WebGLTexture[] = [];
  function dispose(): void {
    for (const texture of owned) gl.deleteTexture(texture);
    owned.length = 0;
  }
  function texture(unit: number, seed?: readonly number[], nearest = false) {
    const result = gl.createTexture();
    if (!result) return undefined;
    owned.push(result);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, result);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (seed)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(seed),
      );
    return result;
  }
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const grain = texture(mineTextureUnits.grain),
    field = texture(mineTextureUnits.field),
    mask = texture(mineTextureUnits.mask, [255, 255, 255, 255]),
    emission = texture(mineTextureUnits.emission, [0, 0, 0, 255]),
    rock = texture(mineTextureUnits.rock, [128, 128, 128, 255]),
    depths = texture(mineTextureUnits.depths, [0, 0, 0, 255], true),
    atlas = texture(mineTextureUnits.atlas, [80, 80, 80, 255]),
    rawField = texture(mineTextureUnits.rawField),
    artwork = texture(mineTextureUnits.grain, [0, 0, 0, 0]);
  if (
    !grain ||
    !field ||
    !mask ||
    !emission ||
    !rock ||
    !depths ||
    !atlas ||
    !rawField ||
    !artwork
  ) {
    dispose();
    return undefined;
  }
  let lastArtwork: HTMLCanvasElement | undefined,
    artworkRevision = -1;
  let lastDetail: HTMLCanvasElement | undefined,
    lastMask: HTMLCanvasElement | undefined,
    maskRevision = -1,
    lastEmission: HTMLCanvasElement | undefined,
    emissionRevision = -1,
    lastDepths: HTMLCanvasElement | undefined,
    depthRevision = -1,
    lastRock: HTMLImageElement | undefined,
    lastAtlas: HTMLCanvasElement | undefined,
    atlasRevision = -1;

  function upload(
    target: WebGLTexture,
    unit: number,
    source: HTMLCanvasElement | HTMLImageElement,
    mipmaps = false,
  ): void {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (!mipmaps) return;
    const width = source instanceof HTMLImageElement ? source.naturalWidth : source.width,
      height = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
    const powerOfTwo = (value: number): boolean => (value & (value - 1)) === 0;
    if (powerOfTwo(width) && powerOfTwo(height)) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }

  return {
    field,
    rawField,
    bindGrain() {
      gl.activeTexture(gl.TEXTURE0 + mineTextureUnits.grain);
      gl.bindTexture(gl.TEXTURE_2D, grain);
    },
    bindArtwork() {
      // The lighting pass does not sample grain, so reuse its unit on 8-unit GPUs.
      gl.activeTexture(gl.TEXTURE0 + mineTextureUnits.grain);
      gl.bindTexture(gl.TEXTURE_2D, artwork);
    },
    rockReady: () => Boolean(lastRock),
    dispose,
    update(
      detail: HTMLCanvasElement,
      frame: MineGpuTextureFrame,
      dirty: boolean,
      stats: MineGpuTextureStats,
    ): { detailChanged: boolean } | undefined {
      let detailChanged = false;
      try {
        if (dirty || detail !== lastDetail) {
          upload(grain, mineTextureUnits.grain, detail, true);
          lastDetail = detail;
          detailChanged = true;
          stats.detailUploads++;
        }
        if (
          frame.artwork &&
          (frame.artwork.canvas !== lastArtwork || frame.artwork.revision !== artworkRevision)
        ) {
          upload(artwork, mineTextureUnits.grain, frame.artwork.canvas);
          lastArtwork = frame.artwork.canvas;
          artworkRevision = frame.artwork.revision;
        }
        const stone = frame.stone;
        if (stone && stone.count > 0) {
          const painting = stone.atlas;
          if (
            painting &&
            painting.width > 0 &&
            painting.height > 0 &&
            (painting !== lastAtlas || (stone.atlasRevision ?? 0) !== atlasRevision)
          ) {
            upload(atlas, mineTextureUnits.atlas, painting, true);
            lastAtlas = painting;
            atlasRevision = stone.atlasRevision ?? 0;
            stats.atlasUploads++;
          }
          if (stone.depths !== lastDepths || stone.revision !== depthRevision) {
            upload(depths, mineTextureUnits.depths, stone.depths);
            lastDepths = stone.depths;
            depthRevision = stone.revision;
          }
          const image = stone.grain;
          if (image?.complete && image.naturalWidth && image !== lastRock) {
            upload(rock, mineTextureUnits.rock, image, true);
            lastRock = image;
          }
        }
        const reveal = frame.nodeReveal;
        if (reveal && (reveal.canvas !== lastMask || reveal.revision !== maskRevision)) {
          upload(mask, mineTextureUnits.mask, reveal.canvas);
          lastMask = reveal.canvas;
          maskRevision = reveal.revision;
          stats.maskUploads++;
        }
        const light = frame.emissionField;
        if (light && (light.canvas !== lastEmission || light.revision !== emissionRevision)) {
          upload(emission, mineTextureUnits.emission, light.canvas);
          lastEmission = light.canvas;
          emissionRevision = light.revision;
          stats.emissionUploads++;
        }
      } catch {
        return undefined;
      }
      return { detailChanged };
    },
  };
}
