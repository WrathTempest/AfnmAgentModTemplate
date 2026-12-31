import { describe, expect, it } from 'vitest';
import { unprojectBattlePosition } from '../../../battle/arenaGeometry';
import { COMBAT_FIELD_ORIGIN, combatScreenPoint, initialCombatCamera } from './camera';
import {
  combatPlantPoint,
  combatWaitingReservePoint,
  floorRightEdgeFromPixels,
  type GroundPlacement,
  type PlacedReserve,
} from './floor';
import { arenaReserveHome } from './motion';

it('scatters large groups of rooted plants inside the battlefield on either side', () => {
  for (const owner of [
    { x: 160, y: 350 },
    { x: 1440, y: 690 },
  ]) {
    const points: GroundPlacement[] = [];
    for (let i = 0; i < 200; i++) {
      const key = `Growing Heavenbloom:${i}`;
      const size = 100;
      const point = combatPlantPoint(key, owner, size, points);
      expect(combatPlantPoint(key, owner, size, points)).toEqual(point);
      if (i < 12) {
        for (const other of points) {
          expect(Math.abs(point.x - other.x) >= size || Math.abs(point.y - other.y) >= size).toBe(
            true,
          );
        }
      }
      const field = unprojectBattlePosition(
        { x: point.x + COMBAT_FIELD_ORIGIN.x, y: point.y + COMBAT_FIELD_ORIGIN.y },
        { width: 1, depth: 1 },
      );
      for (const coordinate of [field.x, field.y]) {
        expect(coordinate).toBeGreaterThan(0);
        expect(coordinate).toBeLessThan(1);
      }
      for (const [width, height] of [
        [1280, 720],
        [1024, 768],
        [2560, 1080],
      ]) {
        const screen = combatScreenPoint(
          point,
          { left: 0, top: 0, width, height },
          initialCombatCamera(),
        );
        expect(screen.x).toBeGreaterThan(0);
        expect(screen.x).toBeLessThan(width);
        expect(screen.y).toBeGreaterThan(0);
        expect(screen.y).toBeLessThan(height);
      }
      points.push(point);
    }
    expect(points.slice(1, 12).some((point) => Math.abs(point.x - owner.x) > 300)).toBe(true);
    expect(new Set(points.map((point) => Math.round(point.x))).size).toBeGreaterThan(50);
    expect(new Set(points.map((point) => Math.round(point.y))).size).toBeGreaterThan(50);
  }
});

describe('active horde and scattered waiting reserves', () => {
  it('keeps active horde members on the battlefield', () => {
    for (let i = 0; i < 50; i++)
      for (let formation = 0; formation < 4; formation++) {
        const point = arenaReserveHome(formation, `enemy:${i}`);
        const floor = unprojectBattlePosition(
          { x: point.x + COMBAT_FIELD_ORIGIN.x, y: point.y + COMBAT_FIELD_ORIGIN.y },
          { width: 1, depth: 1 },
        );
        expect(floor.x).toBeGreaterThan(0);
        expect(floor.x).toBeLessThan(1);
        expect(floor.y).toBeGreaterThan(0);
        expect(floor.y).toBeLessThan(1);
      }
  });

  it('packs a stable irregular swarm close to the sloped edge without intersecting silhouettes', () => {
    const edge = (y: number) => 1400 + (y - 360) * 0.42;
    const placed: PlacedReserve[] = [];
    for (let i = 0; i < 8; i++) {
      const size = { width: 80 + (i % 3) * 12, height: 110 + (i % 3) * 15 };
      const point = combatWaitingReservePoint(`enemy:${i + 5}`, size, placed, edge);
      expect(combatWaitingReservePoint(`enemy:${i + 5}`, size, placed, edge)).toEqual(point);
      const gap = point.x - size.width / 2 - edge(point.y);
      expect(gap).toBeGreaterThanOrEqual(18);
      expect(gap).toBeLessThan(360);
      for (const other of placed) {
        const separated =
          Math.abs(point.x - other.point.x) >= (size.width + other.width) / 2 + 14 - 1e-8 ||
          point.y + 14 <= other.point.y - other.height ||
          other.point.y + 14 <= point.y - size.height;
        expect(separated).toBe(true);
      }
      placed.push({ point, ...size });
    }
    expect(new Set(placed.map((other) => other.point.y.toFixed(1))).size).toBe(8);
    for (const other of placed) {
      const aligned = placed.filter(
        (candidate) => candidate.point.y >= other.point.y && candidate.point.y < other.point.y + 18,
      );
      expect(aligned.length).toBeLessThanOrEqual(2);
    }
    expect(
      new Set(placed.map((other) => (other.point.x - edge(other.point.y)).toFixed(1))).size,
    ).toBe(8);
    expect(
      Math.min(...placed.map((other) => other.point.x - other.width / 2 - edge(other.point.y))),
    ).toBeLessThan(80);
  });

  it('follows the actual terrain edge instead of a vertical rectangle', () => {
    const flat = () => 1400;
    const slope = (y: number) => 1400 + (y - 360) * 0.5;
    const size = { width: 100, height: 140 };
    const a = combatWaitingReservePoint('enemy:5', size, [], flat);
    const b = combatWaitingReservePoint('enemy:5', size, [], slope);
    expect(b.y).toBe(a.y);
    expect(b.x - a.x).toBeCloseTo(slope(b.y) - flat());
  });

  it('measures the painted floor boundary, ignoring transparent padding and faint shadow', () => {
    const width = 12,
      height = 8,
      pixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x <= y + 2; x++) pixels[(y * width + x) * 4 + 3] = 255;
      pixels[(y * width + 11) * 4 + 3] = 24;
    }
    const edge = floorRightEdgeFromPixels(pixels, width, height);
    for (let y = 0; y < height; y++)
      expect(edge((y * 1000) / height - 100)).toBeCloseTo(((y + 3) * 1800) / width - 100);
  });
});
