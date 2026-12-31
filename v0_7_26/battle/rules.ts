import type { BattleFormation, BattlePosition, BattleStatistics } from '../types/battle';
import type { BattleDamageType, BattleRange } from '../types/battleArt';
import type { BattleResolvedShape } from '../types/battleSimulation';
import type { Realm } from '../types/realm';
import { getExpectedPlayerPower } from '../util/getExpectedPlayerPower';

export const validDeploymentSize = (formation: BattleFormation, capacity: number): boolean =>
  formation.units.length > 0 && formation.units.length <= capacity;

export const BATTLE_STEP = 1 / 30;
export const BATTLE_RANGE: Record<BattleRange, number> = { touch: 1, close: 3, far: 7 };
export const UNIT_RADIUS = 0.28;
export const RECOVERY = 0.35;
export const distance = (a: BattlePosition, b: BattlePosition): number =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

/** Normal arrival speed at half the opening force, rising to 8x at quarter strength. */
export const reinforcementRate = (openingCount: number, livingCount: number): number =>
  openingCount > 0 ? 1 + 7 * clamp(2 - (4 * livingCount) / openingCount, 0, 1) : 1;

export const realmAttributes = (realm: Realm) => {
  // Use combat's expected power scale while preserving battle Health and Barrier budgets.
  const power = getExpectedPlayerPower(realm, 'Early');
  return {
    maxhp: Math.round(10 * power),
    power: Math.round(power),
    maxbarrier: Math.round(6 * power),
    speed: 2,
  };
};

export const emptyStatistics = (): BattleStatistics => ({
  damage: 0,
  damageTaken: 0,
  kills: 0,
  healing: 0,
  barrier: 0,
  damageIntercepted: 0,
  resourcesBuilt: 0,
  resourcesSpent: 0,
  finisherQiGenerated: 0,
  finisherQiReceived: 0,
  artUses: {},
});

export const desperation = (time: number) => ({
  damage: 1 + Math.max(0, time - 30) * 0.05,
  restoration: clamp((90 - time) / 30, 0, 1),
  ceiling: clamp((110 - time) / 20, 0, 1),
});

export const battlePressureTime = (
  time: number,
  waveCount: number,
  deployedWaveCount: number,
  desperationStartTime?: number,
): number => {
  if (waveCount === 0) return time;
  if (deployedWaveCount < waveCount) return 0;
  return Math.max(0, time - (desperationStartTime ?? time));
};

export const splitDamage = (
  amount: number,
  barrier: number,
  hp: number,
  type: BattleDamageType = 'normal',
  bypassBarrier = false,
) => {
  const barrierMultiplier = type === 'disruption' ? 2 : type === 'corrupt' ? 0.5 : 1;
  const healthMultiplier = type === 'disruption' ? 0.5 : type === 'corrupt' ? 2 : 1;
  const barrierLost =
    bypassBarrier || type === 'true' ? 0 : Math.min(barrier, amount * barrierMultiplier);
  const healthLost = Math.min(
    hp,
    Math.max(0, amount - barrierLost / barrierMultiplier) * healthMultiplier,
  );
  return { barrier: barrierLost, health: healthLost };
};

export const isInShape = (
  point: BattlePosition,
  origin: BattlePosition,
  target: BattlePosition,
  shape: BattleResolvedShape,
): boolean => {
  if (shape.kind === 'circle') return distance(point, target) <= shape.radius + 1e-6;
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const length = Math.hypot(dx, dy) || 1;
  const px = point.x - origin.x;
  const py = point.y - origin.y;
  if (shape.kind === 'line') {
    const forward = (px * dx + py * dy) / length;
    return (
      forward >= -1e-6 &&
      forward <= shape.length + 1e-6 &&
      Math.abs(px * dy - py * dx) / length <= shape.width / 2 + 1e-6
    );
  }
  const radius = Math.hypot(px, py);
  return (
    radius <= shape.radius + 1e-6 &&
    (radius === 0 ||
      (px * dx + py * dy) / (radius * length) >= Math.cos((shape.angle * Math.PI) / 360) - 1e-6)
  );
};
