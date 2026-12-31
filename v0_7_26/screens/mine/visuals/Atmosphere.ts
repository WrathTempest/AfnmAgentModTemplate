import type { SceneFrame, SceneNode } from './VisualTypes';

export interface AtmosphereEnvironment {
  ctx: CanvasRenderingContext2D;
  hash: (x: number, y: number, salt?: number) => number;
  nodeImage: (node: SceneNode) => HTMLImageElement | undefined;
  lightAt?: (x: number, y: number) => number;
}

interface AtmospherePointer {
  x: number;
  y: number;
  active: boolean;
  dragging: boolean;
}
interface AtmosphereFrame extends SceneFrame {
  pointer?: AtmospherePointer;
  effects?: boolean;
}
interface Facet {
  u: number;
  v: number;
  r: number;
  g: number;
  b: number;
  score: number;
}
interface FacetSet {
  points: Facet[];
}
interface Grain {
  x: number;
  y: number;
  depth: number;
  rank: number;
  alpha: number;
  r: number;
  g: number;
  b: number;
}
interface Spark {
  node: SceneNode;
  facets: FacetSet;
  rank: number;
}
interface HoverSpark {
  node: SceneNode;
  facet: Facet;
  start: number;
  duration: number;
}

export function createAtmosphere(environment: AtmosphereEnvironment): {
  draw: (frame: SceneFrame) => void;
  dispose(): void;
} {
  const { ctx, hash, nodeImage } = environment;
  const imageFacets = new WeakMap<HTMLImageElement, FacetSet>();
  const sample = document.createElement('canvas');
  sample.width = sample.height = 64;
  const samplePaint = sample.getContext('2d', { willReadFrequently: true });
  let hoveredKey: string | undefined;
  let hoverSpark: HoverSpark | undefined;
  let lastHoverEntry = -Infinity;

  function facetsFor(image: HTMLImageElement): FacetSet | undefined {
    const cached = imageFacets.get(image);
    if (cached) return cached;
    if (!samplePaint || !image.complete || !image.naturalWidth) return undefined;
    samplePaint.clearRect(0, 0, 64, 64);
    samplePaint.drawImage(image, 0, 0, 64, 64);
    const candidates: Facet[] = [];
    try {
      const pixels = samplePaint.getImageData(0, 0, 64, 64).data;
      const brightness = (x: number, y: number): number => {
        const i = (y * 64 + x) * 4;
        return (
          (pixels[i] ?? 0) * 0.2126 + (pixels[i + 1] ?? 0) * 0.7152 + (pixels[i + 2] ?? 0) * 0.0722
        );
      };
      for (let y = 5; y < 59; y++)
        for (let x = 5; x < 59; x++) {
          const i = (y * 64 + x) * 4,
            a = pixels[i + 3] ?? 0;
          if (a < 232) continue;
          const left = pixels[(y * 64 + x - 1) * 4 + 3] ?? 0,
            right = pixels[(y * 64 + x + 1) * 4 + 3] ?? 0;
          const above = pixels[((y - 1) * 64 + x) * 4 + 3] ?? 0,
            below = pixels[((y + 1) * 64 + x) * 4 + 3] ?? 0;
          if (Math.min(left, right, above, below) < 205) continue;
          const r = pixels[i] ?? 0,
            g = pixels[i + 1] ?? 0,
            b = pixels[i + 2] ?? 0;
          const value = brightness(x, y),
            maximum = Math.max(r, g, b),
            minimum = Math.min(r, g, b);
          const saturation = (maximum - minimum) / Math.max(1, maximum);
          if (value < 112 || (value < 158 && saturation < 0.22)) continue;
          const neighbours =
            (brightness(x - 1, y) +
              brightness(x + 1, y) +
              brightness(x, y - 1) +
              brightness(x, y + 1)) /
            4;
          const contrast = value - neighbours;
          if (contrast < 2.5) continue;
          candidates.push({
            u: (x + 0.5) / 64,
            v: (y + 0.5) / 64,
            r,
            g,
            b,
            score: value + contrast * 3 + saturation * 28,
          });
        }
    } catch {
      return undefined;
    }
    candidates.sort((a, b) => b.score - a.score);
    const points: Facet[] = [];
    for (const candidate of candidates) {
      if (points.some((point) => Math.hypot(point.u - candidate.u, point.v - candidate.v) < 0.14))
        continue;
      points.push(candidate);
      if (points.length === 8) break;
    }
    const result = { points };
    imageFacets.set(image, result);
    return result;
  }

  function resource(node: SceneNode): boolean {
    return (
      node.size <= 60 &&
      ['ore', 'vein', 'spiritStone'].includes(node.kind) &&
      (!node.reached || node.kind === 'vein')
    );
  }

  function dust(frame: AtmosphereFrame, resources: SceneNode[], scale: number): void {
    const b = frame.bounds,
      pointer = frame.pointer;
    const cursor = Boolean(pointer?.active && !pointer.dragging);
    const grains: Grain[] = [];
    const centreX = (b.left + b.right) / 2,
      centreY = (b.top + b.bottom) / 2;
    const cellX = 180,
      cellY = 220;
    for (let gx = Math.floor(b.left / cellX) - 1; gx <= Math.floor(b.right / cellX) + 1; gx++)
      for (let gy = Math.floor(b.top / cellY) - 1; gy <= Math.floor(b.bottom / cellY) + 1; gy++) {
        const rank = hash(gx, gy, 28710);
        if (rank > 0.15) continue;
        const baseX = gx * cellX + hash(gx, gy, 28711) * cellX,
          baseY = gy * cellY + hash(gx, gy, 28712) * cellY;
        const depth = 0.3 + hash(gx, gy, 28713) * 0.7,
          phase = hash(gx, gy, 28714) * Math.PI * 2;
        let x = baseX,
          y = baseY;
        if (frame.motion) {
          x +=
            Math.sin(frame.time * 0.00014 + phase) * 5 * depth + (centreX - baseX) * 0.012 * depth;
          y +=
            Math.cos(frame.time * 0.00011 + phase) * 12 * depth + (centreY - baseY) * 0.006 * depth;
        }
        if (x < b.left || x > b.right || y < b.top || y > b.bottom) continue;
        let nearest: SceneNode | undefined,
          distance = Infinity;
        for (const node of resources) {
          const d = (node.x - x) ** 2 + (node.y - y) ** 2;
          if (d < distance) {
            distance = d;
            nearest = node;
          }
        }
        const mineralGate = environment.lightAt
          ? Math.min(1, environment.lightAt(x, y) * 4)
          : Math.max(0, 1 - Math.sqrt(distance) / 160);
        const pointerGate =
          cursor && pointer ? Math.max(0, 1 - Math.hypot(pointer.x - x, pointer.y - y) / 230) : 0;
        const gate = Math.max(mineralGate * 0.7, pointerGate);
        if (gate < 0.12) continue;
        const warm =
          pointerGate > mineralGate || Boolean(nearest && /gold|copper|iron/i.test(nearest.name));
        grains.push({
          x,
          y,
          depth,
          rank,
          alpha: frame.motion ? (0.035 + gate * 0.11) * (0.65 + depth * 0.35) : 0.025 * gate,
          r: warm ? 214 : 176,
          g: warm ? 190 : 202,
          b: warm ? 145 : 211,
        });
      }
    grains.sort((a, b) => a.rank - b.rank);
    const limit = frame.motion ? 6 : 2;
    ctx.save();
    for (const grain of grains.slice(0, limit)) {
      ctx.fillStyle = `rgba(${grain.r},${grain.g},${grain.b},${grain.alpha})`;
      ctx.beginPath();
      ctx.arc(grain.x, grain.y, (0.28 + grain.depth * 0.26) / scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function facetPoint(node: SceneNode, facet: Facet): { x: number; y: number } {
    const size = node.size * 1.1;
    return { x: node.x + (facet.u - 0.5) * size, y: node.y + (facet.v - 0.53) * size };
  }

  function drawFacet(node: SceneNode, facet: Facet, progress: number, scale: number): void {
    const envelope = Math.sin(progress * Math.PI) ** 3;
    const { x, y } = facetPoint(node, facet);
    const warm = facet.r > facet.b * 1.1;
    const red = warm ? 247 : 211,
      green = warm ? 229 : 231,
      blue = warm ? 181 : 237;
    const strength = envelope * (node.reached ? 0.46 : 0.7);
    ctx.save();
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 2.7 / scale);
    halo.addColorStop(0, `rgba(${red},${green},${blue},${strength * 0.22})`);
    halo.addColorStop(1, `rgba(${red},${green},${blue},0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(x - 3 / scale, y - 3 / scale, 6 / scale, 6 / scale);
    ctx.strokeStyle = `rgba(${red},${green},${blue},${strength})`;
    ctx.lineWidth = 0.65 / scale;
    ctx.lineCap = 'round';
    const ray = (1.2 + envelope * 1.9) / scale;
    ctx.beginPath();
    ctx.moveTo(x - ray, y);
    ctx.lineTo(x + ray, y);
    ctx.moveTo(x, y - ray * 0.68);
    ctx.lineTo(x, y + ray * 0.68);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,247,224,${strength * 0.92})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.42 / scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hoverGlint(frame: AtmosphereFrame, resources: SceneNode[], scale: number): boolean {
    const pointer = frame.pointer;
    let hovered: SceneNode | undefined,
      nearest = Infinity;
    if (pointer?.active)
      for (const node of resources) {
        const distance = (pointer.x - node.x) ** 2 + (pointer.y - node.y) ** 2;
        if (distance < (node.size * 0.58) ** 2 && distance < nearest) {
          hovered = node;
          nearest = distance;
        }
      }
    if (!frame.motion || !pointer?.active || pointer.dragging) {
      hoveredKey = hovered?.key;
      hoverSpark = undefined;
      return false;
    }
    if (hovered?.key !== hoveredKey) {
      hoveredKey = hovered?.key;
      hoverSpark = undefined;
      if (hovered && frame.time - lastHoverEntry >= 1000) {
        const image = nodeImage(hovered);
        const facets = image?.complete && image.naturalWidth ? facetsFor(image) : undefined;
        let chosen: Facet | undefined,
          distance = Infinity;
        for (const facet of facets?.points ?? []) {
          const point = facetPoint(hovered, facet),
            d = (point.x - pointer.x) ** 2 + (point.y - pointer.y) ** 2;
          if (d < distance) {
            chosen = facet;
            distance = d;
          }
        }
        if (chosen) {
          hoverSpark = { node: hovered, facet: chosen, start: frame.time + 150, duration: 450 };
          lastHoverEntry = frame.time;
        }
      }
    }
    if (!hoverSpark) return false;
    const progress = (frame.time - hoverSpark.start) / hoverSpark.duration;
    if (progress >= 1) {
      hoverSpark = undefined;
      return false;
    }
    if (progress > 0) drawFacet(hoverSpark.node, hoverSpark.facet, progress, scale);
    return true;
  }

  function glints(frame: AtmosphereFrame, resources: SceneNode[], scale: number): void {
    if (!frame.motion || frame.pointer?.dragging) return;
    const slot = Math.floor(frame.time / 8600);
    const start = slot * 8600 + 650 + hash(slot, 17, 28800) * 1850;
    const age = frame.time - start;
    if (age < 0 || age > 1150) return;
    const candidates: Spark[] = [];
    for (const node of resources) {
      if (
        node.x < frame.bounds.left ||
        node.x > frame.bounds.right ||
        node.y < frame.bounds.top ||
        node.y > frame.bounds.bottom
      )
        continue;
      const image = nodeImage(node);
      if (!image?.complete || !image.naturalWidth) continue;
      const facets = facetsFor(image);
      if (!facets?.points.length) continue;
      candidates.push({
        node,
        facets,
        rank: hash(node.x, node.y, 28810 + slot) - (node.kind === 'vein' ? 0.08 : 0),
      });
    }
    candidates.sort((a, b) => a.rank - b.rank);
    const roll = hash(slot, 31, 28820),
      count = roll > 0.96 ? 3 : roll > 0.79 ? 2 : 1;
    for (let i = 0; i < Math.min(count, candidates.length); i++) {
      const candidate = candidates[i];
      if (!candidate) continue;
      const { node, facets } = candidate;
      const duration = 440 + hash(node.x, node.y, 28830 + slot) * 300;
      const delay = i * 125 + hash(node.x, node.y, 28840 + slot) * 90;
      const progress = (age - delay) / duration;
      if (progress <= 0 || progress >= 1) continue;
      const facet =
        facets.points[Math.floor(hash(node.x, node.y, 28850 + slot) * facets.points.length)];
      if (!facet) continue;
      drawFacet(node, facet, progress, scale);
    }
  }

  return {
    dispose() {
      sample.width = sample.height = 1;
      hoveredKey = undefined;
      hoverSpark = undefined;
    },
    draw(frame: SceneFrame): void {
      const atmosphere: AtmosphereFrame = frame;
      if (atmosphere.effects === false) {
        hoveredKey = undefined;
        hoverSpark = undefined;
        return;
      }
      const scale = frame.width / Math.max(1, frame.bounds.right - frame.bounds.left);
      if (scale < 0.3) {
        hoveredKey = undefined;
        hoverSpark = undefined;
        return;
      }
      const b = frame.bounds;
      const resources = frame.scene.nodes.filter(
        (node) =>
          resource(node) &&
          node.x > b.left - 160 &&
          node.x < b.right + 160 &&
          node.y > b.top - 160 &&
          node.y < b.bottom + 160,
      );
      dust(atmosphere, resources, scale);
      if (!hoverGlint(atmosphere, resources, scale))
        glints(
          atmosphere,
          environment.lightAt
            ? resources.filter((node) => (environment.lightAt?.(node.x, node.y) ?? 0) > 0.025)
            : resources,
          scale,
        );
    },
  };
}
