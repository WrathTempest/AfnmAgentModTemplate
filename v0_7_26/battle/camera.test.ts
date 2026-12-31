import { describe, expect, it } from 'vitest';
import {
  battleCanvasTransform,
  cameraBattlePoint,
  canvasBattlePoint,
  initialBattleCamera,
  preparationBattleCamera,
  zoomBattleCamera,
} from './camera';
import {
  isBattlePlacementHit,
  projectBattlePosition,
  unprojectBattlePosition,
} from './arenaGeometry';
import { battleTreasurePosition, BATTLE_TREASURE_SLOT_SIZE } from './treasures';
import type { BattleSide } from '../types/battle';

describe('battle camera and placement coordinates', () => {
  it('limits replacement hits to the same circle used to space deployed units', () => {
    const encounter = { width: 22, depth: 8 };
    const unit = { x: 2, y: 4 };
    expect(isBattlePlacementHit(projectBattlePosition(unit, encounter), unit, encounter)).toBe(
      true,
    );

    // At this spacing the placement circles are separate, though the old tall sprite hitbox overlapped.
    const nearbyPoint = projectBattlePosition({ x: unit.x, y: unit.y + 0.6 }, encounter);
    expect(isBattlePlacementHit(nearbyPoint, unit, encounter)).toBe(false);
  });

  it.each([
    [1664, 1000],
    [1050, 800],
    [2560, 1080],
  ])('fits preparation beside the reserves at %i × %i', (width, height) => {
    const sidebarWidth = 368;
    const viewport = battleCanvasTransform(width, height);
    const available = battleCanvasTransform(width - sidebarWidth, height);
    const combat = initialBattleCamera();
    const preparation = preparationBattleCamera(width, height, sidebarWidth);
    for (const position of [
      { x: 120, y: 780 },
      { x: 900, y: 600 },
      { x: 1540, y: 440 },
    ]) {
      const client = {
        x: (position.x * preparation.zoom + preparation.x) * viewport.scale + viewport.x,
        y: (position.y * preparation.zoom + preparation.y) * viewport.scale + viewport.y,
      };
      expect(client.x).toBeCloseTo(
        (position.x * combat.zoom + combat.x) * available.scale + available.x + sidebarWidth,
      );
      expect(client.y).toBeCloseTo(
        (position.y * combat.zoom + combat.y) * available.scale + available.y,
      );
      const restored = cameraBattlePoint(canvasBattlePoint(client, width, height), preparation);
      expect(restored.x).toBeCloseTo(position.x);
      expect(restored.y).toBeCloseTo(position.y);
    }
    expect(preparation.zoom).toBeLessThanOrEqual(combat.zoom);
    expect(combat).toEqual({ x: -135, y: -190, zoom: 1.15 });
  });

  it('keeps every treasure slot visible in the default combat and preparation views', () => {
    const encounter = { width: 22, depth: 8 };
    const sides: BattleSide[] = ['ally', 'enemy'];
    for (const [width, height] of [
      [1600, 1000],
      [1050, 800],
    ]) {
      const viewport = battleCanvasTransform(width, height);
      for (const sidebar of [0, 368]) {
        const camera = sidebar
          ? preparationBattleCamera(width, height, sidebar)
          : initialBattleCamera();
        for (const side of sides)
          for (const slot of [0, 1, 2]) {
            const projected = projectBattlePosition(
              battleTreasurePosition(encounter, side, slot),
              encounter,
            );
            const left =
              viewport.x +
              (camera.x + (projected.x - BATTLE_TREASURE_SLOT_SIZE / 2) * camera.zoom) *
                viewport.scale;
            const right =
              viewport.x +
              (camera.x + (projected.x + BATTLE_TREASURE_SLOT_SIZE / 2) * camera.zoom) *
                viewport.scale;
            expect(left).toBeGreaterThan(sidebar);
            expect(right).toBeLessThan(width);
          }
      }
    }
  });

  it('keeps the world point under the cursor fixed when zooming', () => {
    const camera = { x: 120, y: -40, zoom: 0.85 };
    const cursor = { x: 760, y: 430 };
    const before = cameraBattlePoint(cursor, camera);
    const after = cameraBattlePoint(cursor, zoomBattleCamera(camera, cursor, 1.8));
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it('keeps treasure markers and their full hit areas outside the deployment boundary', () => {
    const sides: BattleSide[] = ['ally', 'enemy'];
    for (const width of [22, 24]) {
      const encounter = {
        width,
        depth: 8,
        deploymentArea: { x: 1, y: 0.5, width: 8, depth: 7 },
      };
      for (const side of sides)
        for (const slot of [0, 1, 2]) {
          const position = projectBattlePosition(
            battleTreasurePosition(encounter, side, slot),
            encounter,
          );
          // Covers both the empty marker and an equipped treasure's floating sprite.
          for (const x of [
            position.x - BATTLE_TREASURE_SLOT_SIZE / 2,
            position.x + BATTLE_TREASURE_SLOT_SIZE / 2,
          ])
            for (const y of [position.y - 82, position.y + 16]) {
              const corner = unprojectBattlePosition({ x, y }, encounter);
              if (side === 'ally') expect(corner.x).toBeLessThan(encounter.deploymentArea.x);
              else expect(corner.x).toBeGreaterThan(width - encounter.deploymentArea.x);
            }
        }
    }
  });

  it('keeps treasure bases on the painted courtyard floor on both sides', () => {
    const encounter = { width: 22, depth: 8, deploymentArea: { x: 1, y: 0.5, width: 8, depth: 7 } };
    const sides: BattleSide[] = ['ally', 'enemy'];
    for (const side of sides)
      for (const slot of [0, 1, 2]) {
        const point = projectBattlePosition(
          battleTreasurePosition(encounter, side, slot),
          encounter,
        );
        for (const y of [point.y - 28, point.y + 28]) {
          const depth = (y - 440) / 340;
          const paintedLeft = 260 - 140 * depth;
          const paintedRight = 1540 + 140 * depth;
          expect(point.x - BATTLE_TREASURE_SLOT_SIZE / 2).toBeGreaterThan(paintedLeft);
          expect(point.x + BATTLE_TREASURE_SLOT_SIZE / 2).toBeLessThan(paintedRight);
        }
      }
  });

  it('leaves vertical clearance between each floor seal and the next floating treasure', () => {
    const encounter = { width: 22, depth: 8 };
    const points = [0, 1, 2].map((slot) =>
      projectBattlePosition(battleTreasurePosition(encounter, 'ally', slot), encounter),
    );
    for (const index of [0, 1]) {
      expect(points[index].y + 12).toBeLessThan(points[index + 1].y - 82);
    }
  });

  it('centres equally spaced treasure seals between the deployment edges', () => {
    const sides: BattleSide[] = ['ally', 'enemy'];
    for (const deploymentArea of [
      { x: 1, y: 0.5, width: 8, depth: 7 },
      { x: 1, y: 0.75, width: 8, depth: 5.5 },
    ]) {
      const encounter = { width: 22, depth: 8, deploymentArea };
      const rear = projectBattlePosition({ x: 1, y: deploymentArea.y }, encounter);
      const front = projectBattlePosition(
        { x: 1, y: deploymentArea.y + deploymentArea.depth },
        encounter,
      );
      for (const side of sides) {
        const points = [0, 1, 2].map((slot) =>
          projectBattlePosition(battleTreasurePosition(encounter, side, slot), encounter),
        );
        expect(points[0].y - rear.y).toBeCloseTo(front.y - points[2].y);
        expect(points[1].y).toBeCloseTo((rear.y + front.y) / 2);
        expect(points[1].y - points[0].y).toBeCloseTo(points[2].y - points[1].y);
      }
    }
  });

  it('round-trips world positions through projection, pan, zoom and letterboxing', () => {
    const encounter = { width: 22, depth: 8 };
    const camera = { x: -180, y: 75, zoom: 1.7 };
    for (const world of [
      { x: 0, y: 0 },
      { x: 22, y: 0 },
      { x: 0, y: 8 },
      { x: 22, y: 8 },
      { x: 1.4, y: 0.8 },
      { x: 8.5, y: 7 },
      { x: 19, y: 4 },
      { x: -2, y: 10 },
      { x: 24, y: -2 },
    ]) {
      const projected = projectBattlePosition(world, encounter);
      // A 900 × 600 canvas has a scale of .5 and 50px of vertical letterboxing.
      const client = {
        x: (projected.x * camera.zoom + camera.x) * 0.5,
        y: (projected.y * camera.zoom + camera.y) * 0.5 + 50,
      };
      const restored = unprojectBattlePosition(
        cameraBattlePoint(canvasBattlePoint(client, 900, 600), camera),
        encounter,
      );
      expect(restored.x).toBeCloseTo(world.x);
      expect(restored.y).toBeCloseTo(world.y);
    }
  });

  it('widens toward the foreground with both sides following the arena floor', () => {
    const encounter = { width: 22, depth: 8 };
    const rearLeft = projectBattlePosition({ x: 0, y: 0 }, encounter);
    const rearRight = projectBattlePosition({ x: 22, y: 0 }, encounter);
    const frontLeft = projectBattlePosition({ x: 0, y: 8 }, encounter);
    const frontRight = projectBattlePosition({ x: 22, y: 8 }, encounter);
    expect(frontLeft.x).toBeLessThan(rearLeft.x);
    expect(frontRight.x).toBeGreaterThan(rearRight.x);
    expect(frontRight.x - frontLeft.x).toBeGreaterThan(rearRight.x - rearLeft.x);
    expect(frontLeft.y).toBeGreaterThan(rearLeft.y);
  });

  it('clamps the zoom limits without moving the anchor', () => {
    const camera = { x: 0, y: 0, zoom: 1 };
    const anchor = { x: 900, y: 500 };
    expect(zoomBattleCamera(camera, anchor, 100).zoom).toBe(2.5);
    expect(zoomBattleCamera(camera, anchor, 0).zoom).toBe(0.5);
    expect(cameraBattlePoint(anchor, zoomBattleCamera(camera, anchor, 100))).toEqual(anchor);
  });
});
