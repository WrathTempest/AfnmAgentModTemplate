import type { GroundCombatImage } from '../../../types/buff';
import { projectBattlePosition } from '../../../battle/arenaGeometry';
import { COMBAT_FIELD_ORIGIN } from './camera';
import type { ArenaPoint } from './motion';
import { vfxHash } from '../vfx/techniqueVfx';

interface GrowthSite {
  x: number;
  y: number;
  direction: number;
  depth: number;
}

const colonies = new Map<string, GrowthSite[]>();
const field = { width: 1, depth: 1 };
const rearLeft = projectBattlePosition({ x: 0, y: 0 }, field);
const rearRight = projectBattlePosition({ x: 1, y: 0 }, field);
const front = projectBattlePosition({ x: 0, y: 1 }, field);
const floorDepth = front.y - rearLeft.y;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function turnAtEdge(value: number, min: number, max: number): number {
  const span = max - min;
  if (span <= 0) return min;
  const offset = (value - min) % (2 * span);
  return min + span - Math.abs(span - Math.abs(offset));
}

function growthSites(key: string, random: (index: number) => number): GrowthSite[] {
  const cached = colonies.get(key);
  if (cached) return cached;
  const sites: GrowthSite[] = [{ x: 0, y: 0, direction: random(900) * Math.PI * 2, depth: 0 }];
  for (let index = 0; index < 24; index++) {
    let selected = sites[0];
    let bestClearance = -Infinity;
    // Growth starts from existing patches. Local crowding redirects a tip,
    // while choosing a different parent creates an independently placed fork.
    for (let attempt = 0; attempt < 20; attempt++) {
      const sample = 1000 + index * 100 + attempt * 4;
      const parent = sites[Math.floor(random(sample) * sites.length)];
      const direction = parent.direction + (random(sample + 1) - 0.5) * Math.PI * 1.7;
      const step = 1.05 + random(sample + 2) * 0.85;
      const candidate = {
        x: parent.x + Math.cos(direction) * step,
        y: parent.y + Math.sin(direction) * step,
        direction,
        depth: parent.depth + 1,
      };
      const clearance = Math.min(
        ...sites.map((site) => Math.hypot(site.x - candidate.x, site.y - candidate.y)),
      );
      if (clearance > bestClearance) {
        selected = candidate;
        bestClearance = clearance;
      }
      if (clearance > 0.95 + random(sample + 3) * 0.25) break;
    }
    sites.push(selected);
  }
  const result = sites.slice(1);
  colonies.set(key, result);
  if (colonies.size > 128) {
    const oldest = colonies.keys().next();
    if (!oldest.done) colonies.delete(oldest.value);
  }
  return result;
}

/** Stable growing sites: adding stacks never rearranges an established colony. */
export function fungalColony(
  key: string,
  stacks: number,
  image: GroundCombatImage,
  origin: ArenaPoint,
  size: number,
  visualScale: number,
) {
  const tiers = [{ stacks: 0, image: image.image }, ...(image.imageOverrides ?? [])];
  const coreTier = Math.max(
    0,
    tiers.findLastIndex((tier) => tier.stacks <= stacks),
  );
  const base = size * 0.5 * (image.scale ?? 1);
  const growthLimit = 3;
  const growth = (amount: number) =>
    1 + (growthLimit - 1) * (1 - Math.exp(-amount * (image.stacksScale ?? 0.02) * 0.5));
  const seed = vfxHash(key);
  const random = (index: number) => (vfxHash(`${seed}:${index}`) % 10000) / 10000;
  const coreHeight = base * growth(stacks);
  const maxHeight = growthLimit * base;
  function patch(
    url: string,
    x: number,
    groundY: number,
    height: number,
    matureHeight: number,
    angle: number,
    opacity: number,
    core = false,
  ) {
    // Reserve room for mature, rotated art so a patch stays rooted as it grows.
    const cos = Math.cos(angle);
    const sin = Math.abs(Math.sin(angle));
    const halfWidth = 2 * cos + sin / 2;
    const halfHeight = 2 * sin + cos / 2;
    const fit = Math.min(
      1,
      floorDepth / (2 * halfHeight * matureHeight * visualScale),
      (rearRight.x - rearLeft.x) / (2 * halfWidth * matureHeight * visualScale),
    );
    const radiusX = halfWidth * matureHeight * visualScale * fit;
    const radiusY = halfHeight * matureHeight * visualScale * fit;
    const rootOffset = 0.38 * matureHeight * visualScale * fit;
    const place = core ? clamp : turnAtEdge;
    const root = place(
      groundY + COMBAT_FIELD_ORIGIN.y,
      rearLeft.y + radiusY + rootOffset,
      front.y - radiusY + rootOffset,
    );
    const topDepth = clamp((root - rootOffset - radiusY - rearLeft.y) / floorDepth, 0, 1);
    const left = projectBattlePosition({ x: 0, y: topDepth }, field).x;
    const right = projectBattlePosition({ x: 1, y: topDepth }, field).x;
    const fittedHeight = height * fit;
    return {
      url,
      x: place(x + COMBAT_FIELD_ORIGIN.x, left + radiusX, right - radiusX) - COMBAT_FIELD_ORIGIN.x,
      y: root - COMBAT_FIELD_ORIGIN.y - fittedHeight * 0.38 * visualScale,
      width: fittedHeight * 4,
      height: fittedHeight,
      groundY: root - COMBAT_FIELD_ORIGIN.y,
      grounded: true,
      front: false,
      angle,
      opacity,
    };
  }
  const core = patch(
    tiers[coreTier].image,
    origin.x,
    origin.y + base * 0.38 * visualScale,
    coreHeight,
    maxHeight,
    0,
    1,
    true,
  );
  const sprites = [core];
  for (const [index, site] of growthSites(key, random).entries()) {
    const birth = 3 + index * 5.5 + random(index * 4) * 4;
    const age = Math.max(0, stacks - birth);
    if (!age) continue;
    const emergence = Math.min(1, age / 9);
    const smooth = emergence * emergence * (3 - 2 * emergence);
    // Older inner growth matures one tier below the core. New tips stay young.
    const localStacks = (age * 0.55) / (1 + site.depth * 0.22);
    const tier = Math.min(
      Math.max(0, coreTier - 1),
      Math.max(
        0,
        tiers.findLastIndex((entry) => entry.stacks <= localStacks),
      ),
    );
    const patchScale = 0.34 + random(index * 4 + 1) * 0.2;
    const height = base * growth(localStacks) * patchScale * smooth;
    const groundY = core.groundY + site.y * base * 0.55 * visualScale;
    const x = core.x + site.x * base * visualScale;
    const leadingPatch = patch(
      tiers[tier].image,
      x,
      groundY,
      height,
      maxHeight * patchScale,
      (random(index * 4 + 3) - 0.5) * 0.18,
      smooth,
    );
    sprites.push(leadingPatch);
    // Small side shoots make each established site an irregular patch. Delay
    // these until the leading growth has emerged so the frontier stays sparse.
    const offshootGrowth = Math.min(1, Math.max(0, (age - 7) / 14));
    const offshootScale = 0.35 + random(index + 500) * 0.22;
    const offshootHeight = height * offshootScale * offshootGrowth;
    const side = random(index + 800) < 0.5 ? 1 : -1;
    const offset = base * (0.35 + random(index + 600) * 0.45) * visualScale;
    const offshootGroundY = leadingPatch.groundY + Math.cos(site.direction) * offset * side * 0.55;
    if (offshootGrowth > 0) {
      sprites.push(
        patch(
          tiers[Math.max(0, tier - 1)].image,
          leadingPatch.x - Math.sin(site.direction) * offset * side,
          offshootGroundY,
          offshootHeight,
          maxHeight * patchScale * offshootScale,
          (random(index + 700) - 0.5) * 0.24,
          smooth * offshootGrowth,
        ),
      );
    }
  }
  return sprites.sort((a, b) => a.groundY - b.groundY);
}
