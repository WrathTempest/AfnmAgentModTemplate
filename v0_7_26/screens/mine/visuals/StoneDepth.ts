import type { MineTheme } from './VisualTypes';
export interface StoneStratum {
  realm: string;
  progress: string;
}
export interface StoneContext {
  depths: HTMLCanvasElement;
  revision: number;
  count: number;
  grain: HTMLImageElement | undefined;
  atlas?: HTMLCanvasElement;
  atlasRevision?: number;
  materialCount: number;
}

/** Visual material families follow the mine's real strata, not camera presets. */
const yinyingFamilies: Readonly<Record<string, number>> = {
  meridianOpening: 0,
  qiCondensation: 1,
  coreFormation: 2,
  pillarCreation: 3,
  lifeFlourishing: 4,
  worldShaping: 4,
  innerGenesis: 4,
  soulAscension: 4,
};

export function createStoneDepth(theme: MineTheme): {
  dispose(): void;
  update(
    strata: readonly StoneStratum[],
    grain: HTMLImageElement | undefined,
    materials?: readonly (HTMLImageElement | undefined)[],
  ): StoneContext;
} {
  const families: Readonly<Record<string, number>> =
    theme === 'yumai'
      ? {
          pillarCreation: 0,
          lifeFlourishing: 3,
          worldShaping: 4,
          innerGenesis: 4,
          soulAscension: 4,
        }
      : yinyingFamilies;
  const depths = document.createElement('canvas'),
    paint = depths.getContext('2d', { willReadFrequently: true });
  if (!paint) throw new Error('Stone depth palette unavailable');
  const context: StoneContext = {
    depths,
    revision: 0,
    count: 0,
    grain: undefined,
    materialCount: 0,
  };
  let key = '';
  let lastStrata: readonly StoneStratum[] | undefined;
  return {
    dispose() {
      depths.width = depths.height = 1;
      if (context.atlas) context.atlas.width = context.atlas.height = 1;
      context.atlas = undefined;
      context.grain = undefined;
      context.count = 0;
      lastStrata = undefined;
    },
    update(strata, grain, materials) {
      context.grain = grain;
      if (
        !context.atlas &&
        materials &&
        materials.length >= 5 &&
        materials.every((image) => image?.complete && image.naturalWidth > 0)
      ) {
        const atlas = document.createElement('canvas');
        atlas.width = 4096;
        atlas.height = 2048;
        const surface = atlas.getContext('2d');
        if (surface) {
          const tileSurface = document.createElement('canvas');
          tileSurface.width = tileSurface.height = 1024;
          const tilePaint = tileSurface.getContext('2d', { willReadFrequently: true });
          const tiles: ImageData[] = [];
          const normalized = new Map<HTMLImageElement, ImageData>();
          if (tilePaint)
            for (const image of materials) {
              if (!image) continue;
              const cached = normalized.get(image);
              if (cached) {
                tiles.push(cached);
                continue;
              }
              tilePaint.clearRect(0, 0, 1024, 1024);
              tilePaint.drawImage(image, 0, 0, 1024, 1024);
              const pixels = tilePaint.getImageData(0, 0, 1024, 1024);
              let sum = 0;
              for (let i = 0; i < pixels.data.length; i += 4)
                sum +=
                  (pixels.data[i] ?? 0) * 0.2126 +
                  (pixels.data[i + 1] ?? 0) * 0.7152 +
                  (pixels.data[i + 2] ?? 0) * 0.0722;
              // Source albedos have different photographic exposures. One shared RGB gain
              // preserves hue and fracture contrast, then the shader supplies game lighting.
              const gain = Math.max(0.75, Math.min(1.8, 100 / (sum / (1024 * 1024))));
              for (let i = 0; i < pixels.data.length; i += 4)
                for (let c = 0; c < 3; c++) pixels.data[i + c] = (pixels.data[i + c] ?? 0) * gain;
              tiles.push(pixels);
              normalized.set(image, pixels);
            }
          for (let tile = 0; tile < 8; tile++) {
            const pixels = tiles[Math.min(tile, 4)];
            if (pixels)
              surface.putImageData(pixels, (tile % 4) * 1024, Math.floor(tile / 4) * 1024);
          }
          context.atlas = atlas;
          context.atlasRevision = 1;
          context.materialCount = 5;
        }
      }
      if (lastStrata === strata && context.count) return context;
      lastStrata = strata;
      const next = strata.map((s) => s.realm + ':' + s.progress).join('|');
      if (key === next && context.count) return context;
      key = next;
      context.revision++;
      context.count = Math.max(1, strata.length);
      depths.width = 1;
      depths.height = context.count;
      const pixels = paint.createImageData(1, context.count);
      for (let row = 0; row < context.count; row++) {
        const stratum = strata[row];
        const progress =
          stratum?.progress === 'Middle' ? 0.5 : stratum?.progress === 'Late' ? 1 : 0;
        const family = stratum ? (families[stratum.realm] ?? 4) : 0;
        const material = Math.min(4, family + (theme === 'yumai' ? progress * 2 : 0));
        pixels.data[row * 4] = Math.round((material / 4) * 255);
        pixels.data[row * 4 + 1] = Math.round(progress * 255);
        pixels.data[row * 4 + 2] = Math.round((row / Math.max(1, context.count - 1)) * 255);
        pixels.data[row * 4 + 3] = 255;
      }
      paint.putImageData(pixels, 0, 0);
      return context;
    },
  };
}
