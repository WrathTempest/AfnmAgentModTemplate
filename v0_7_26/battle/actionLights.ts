import type { VfxCast, VfxLight } from '../types/vfx';
import type { TechniqueVfxSelection } from '../screens/combat/vfx/techniqueVfx';
import { isSelfVfxCast, timedGroundEruptions } from '../screens/combat/vfx/choreographyMotion';
import {
  isProjectileDelivery,
  projectileCount,
  projectileEndpoint,
  projectileMovement,
  projectilePoint,
  projectileProgress,
  projectileSize,
} from '../screens/combat/vfx/projectileMotion';
import { signatureFlight } from '../screens/combat/vfx/signatureMotion';

export interface BattleLight {
  x: number;
  /** Projected floor position, before the camera transform. */
  y: number;
  height: number;
  radius: number;
  power: number;
  colour: readonly [number, number, number];
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => {
  const p = clamp(n);
  return p * p * (3 - 2 * p);
};

/** Size is the rendered luminous artwork's extent, in arena pixels. */
export function createBattleLight(
  lighting: VfxLight,
  x: number,
  y: number,
  height: number,
  size: number,
  power = 1,
): BattleLight | undefined {
  const hex = lighting.colour;
  if (size <= 0 || power <= 0.001 || !/^#[\da-f]{6}$/i.test(hex)) return;
  return {
    x,
    y,
    height,
    radius: Math.min(600, 48 + size * 1.4),
    power: Math.min(4, Math.sqrt(size / 55) * power * (lighting.intensity ?? 1)),
    colour: [
      parseInt(hex.slice(1, 3), 16) / 255,
      parseInt(hex.slice(3, 5), 16) / 255,
      parseInt(hex.slice(5, 7), 16) / 255,
    ],
  };
}

/** Lights share the action's clock and projectile paths. No simulation state is changed. */
export function battleActionLights(
  selection: TechniqueVfxSelection,
  cast: VfxCast,
  age: number,
  /** Resolved damage in multiples of the caster's base Power, when available. */
  impact?: number,
  heights: { source: number; target: number } = { source: 50, target: 50 },
): BattleLight[] {
  const c = selection.choreography;
  const lighting = c.lighting;
  if (!lighting || age < 0 || age >= c.duration) return [];
  const scale = cast.projectileScale ?? 1;
  const materialScale = c.material?.visualScale ?? 1;
  const movingSize =
    c.delivery === 'beam' || c.delivery === 'spray' || c.lightning
      ? Math.min(c.width * scale, cast.beamHeight ?? 90) * (c.lightning ? 8 : 4) * materialScale
      : c.material && isProjectileDelivery(c.delivery)
        ? projectileSize(projectileMovement(c.material), selection.strength) * scale * materialScale
        : c.size * scale * materialScale;
  const impactSize = (c.impactSize ?? c.size) * (c.impact.visualScale ?? 1);
  const impactWeight =
    impact === undefined || !Number.isFinite(impact)
      ? 1
      : Math.max(0.25, Math.min(2.5, Math.sqrt(Math.max(0, impact))));
  const lights: BattleLight[] = [];
  const emit = (
    x: number,
    y: number,
    strength: number,
    height = heights.source,
    size = movingSize,
  ) => {
    const light = createBattleLight(
      lighting,
      x,
      y + height,
      height,
      size,
      strength * selection.share,
    );
    if (light) lights.push(light);
  };
  const elapsed = age - c.charge;
  const contact = c.charge + c.travel;
  if ((selection.support && c.delivery !== 'beam') || isSelfVfxCast(cast)) {
    if (elapsed >= 0)
      emit(
        cast.x,
        cast.y,
        clamp(elapsed / 0.035) * clamp((Math.min(c.duration - c.charge, 0.45) - elapsed) / 0.25),
        heights.source,
        impactSize,
      );
    return lights;
  }
  if (age < c.charge) {
    if (c.material)
      emit(
        cast.x,
        cast.y,
        0.25 * clamp(age / Math.max(0.01, c.charge)),
        heights.source,
        movingSize * 0.5,
      );
    return lights;
  }
  if (isProjectileDelivery(c.delivery) && c.material && age < contact) {
    const movement = projectileMovement(c.material);
    const count = projectileCount(c, movement, false, cast.projectileDensity ?? 1);
    const direction = Math.atan2(cast.ty - cast.y, cast.tx - cast.x);
    const muzzle = Math.min(
      Math.hypot(cast.tx - cast.x, cast.ty - cast.y) * 0.2,
      (cast.sourceSize ?? 82) * 0.35,
    );
    const source = {
      x: (cast.x + Math.cos(direction) * muzzle) / scale,
      y: (cast.y + Math.sin(direction) * muzzle) / scale,
    };
    // Sample at most three lanes, regardless of particle density.
    for (let sample = 0; sample < Math.min(3, count); sample++) {
      const index = Math.round((sample * (count - 1)) / Math.max(1, Math.min(3, count) - 1));
      const progress = projectileProgress(c, index, count, age);
      if (progress < 0 || progress > 1) continue;
      const target = cast.targets?.[index % cast.targets.length] ?? { x: cast.tx, y: cast.ty };
      const end = projectileEndpoint(c, { x: target.x / scale, y: target.y / scale }, index, count);
      const samplePoint = projectilePoint(movement, c, source, end, progress, index, count);
      const point = { x: samplePoint.x * scale, y: samplePoint.y * scale };
      const altitude = heights.source + (heights.target - heights.source) * clamp(progress);
      const floorY = source.y * scale + (end.y - source.y) * scale * clamp(progress) + altitude;
      emit(
        point.x,
        point.y,
        0.55 / Math.sqrt(Math.min(3, count)),
        Math.max(20, floorY - point.y),
        movingSize,
      );
    }
  } else if (
    c.delivery === 'beam' ||
    c.delivery === 'spray' ||
    c.delivery === 'lightning' ||
    c.delivery === 'lightning-bolt'
  ) {
    const bolt = c.delivery === 'lightning-bolt' || c.delivery === 'lightning';
    const growth = bolt
      ? 1
      : c.punch
        ? signatureFlight(elapsed / Math.max(0.01, c.travel), c.punch)
        : smooth(elapsed / Math.max(0.01, c.travel));
    const fade = bolt
      ? clamp((contact + (c.lightning?.duration ?? 0.2) - age) / 0.15) * (age >= contact ? 1 : 0)
      : c.punch
        ? 1 - smooth((elapsed - c.travel - 0.08) / 0.15)
        : 1 - smooth((elapsed - c.hold) / 0.3);
    const reach = Math.hypot(cast.tx - cast.x, cast.ty - cast.y) * growth;
    const count = Math.max(2, Math.min(8, Math.ceil(reach / (48 + movingSize)) + 1));
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * growth;
      emit(
        cast.x + (cast.tx - cast.x) * t,
        cast.y + (cast.ty - cast.y) * t,
        fade * 0.38,
        heights.source + (heights.target - heights.source) * t,
      );
    }
  } else if ((c.delivery === 'sweep' || c.delivery === 'crescent') && age < contact) {
    const p = clamp(elapsed / Math.max(0.12, c.travel));
    const travel = c.delivery === 'sweep' ? p * p : p;
    const altitude = heights.source + (heights.target - heights.source) * travel;
    const floorY = cast.y + (cast.ty - cast.y) * travel + altitude;
    const lift = c.delivery === 'crescent' ? Math.sin(p * Math.PI) * c.size * 0.3 : 0;
    emit(
      cast.x + (cast.tx - cast.x) * travel,
      floorY - altitude - lift,
      clamp(p * 12) * 0.6,
      altitude + lift,
    );
  } else if (c.delivery === 'ground-chain' || c.delivery === 'field') {
    for (const point of timedGroundEruptions(
      { x: cast.x, y: cast.y + (cast.sourceSize ?? 82) },
      { x: cast.tx, y: cast.ty + (cast.targetSize ?? 82) },
      Math.max(3, c.count),
      c.charge,
      c.travel,
    )) {
      const phase = (age - point.start) / 0.85;
      emit(point.x, point.y - 25, clamp(phase * 14) * clamp((1 - phase) * 5) * 0.4, 25);
    }
  }
  if (age >= contact) {
    const duration = Math.min(
      c.lightning?.duration ?? (c.delivery === 'impact' ? c.hold : 0.45),
      c.duration - contact,
    );
    const fade = clamp((contact + duration - age) / Math.max(0.01, duration));
    emit(
      cast.tx,
      cast.ty,
      fade * fade * impactWeight,
      heights.target,
      impactSize * Math.sqrt(impactWeight),
    );
  }
  return lights;
}
