import { describe, expect, it } from 'vitest';
import {
  battleCanvasTransform,
  cameraBattlePoint,
  canvasBattlePoint,
  zoomBattleCamera,
} from '../../../battle/camera';
import {
  COMBAT_FIELD_ORIGIN,
  combatCanvasTransform,
  combatScreenPoint,
  initialCombatCamera,
} from './camera';
import { combatArenaTerrain } from './terrain';
import { battleArenas } from '../../../battle/arenas';

describe('combat battlefield camera', () => {
  it('uses the default framing and leaves room for waiting reserves', () => {
    expect(initialCombatCamera()).toEqual({ x: -135, y: -190, zoom: 1.15 });
    expect(initialCombatCamera(1, true)).toEqual({ x: 0, y: -90, zoom: 0.9 });
  });

  it('keeps the terrain and fighter anchors on the same native battle projection', () => {
    const camera = initialCombatCamera();
    for (const [width, height] of [
      [1440, 960],
      [430, 900],
      [2560, 1080],
    ]) {
      const viewport = battleCanvasTransform(width, height);
      const point = { x: 465, y: 550 };
      const screen = combatScreenPoint(point, { left: 20, top: 35, width, height }, camera);
      expect(screen.x).toBeCloseTo(
        20 +
          viewport.x +
          (camera.x + (point.x + COMBAT_FIELD_ORIGIN.x) * camera.zoom) * viewport.scale,
      );
      expect(screen.y).toBeCloseTo(
        35 +
          viewport.y +
          (camera.y + (point.y + COMBAT_FIELD_ORIGIN.y) * camera.zoom) * viewport.scale,
      );
      const restored = cameraBattlePoint(
        canvasBattlePoint({ x: screen.x - 20, y: screen.y - 35 }, width, height),
        camera,
      );
      expect(restored.x).toBeCloseTo(point.x + COMBAT_FIELD_ORIGIN.x);
      expect(restored.y).toBeCloseTo(point.y + COMBAT_FIELD_ORIGIN.y);
    }
  });

  it('zooms about the actual pointer without moving its world anchor', () => {
    const point = { x: 1000, y: 500 };
    const rect = { left: 40, top: 70, width: 1440, height: 960 };
    const camera = initialCombatCamera();
    const before = combatScreenPoint(point, rect, camera);
    const anchor = canvasBattlePoint(
      { x: before.x - rect.left, y: before.y - rect.top },
      rect.width,
      rect.height,
    );
    const zoomed = zoomBattleCamera(camera, anchor, 2.1);
    const after = combatScreenPoint(point, rect, zoomed);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
    expect(combatCanvasTransform(rect.width, rect.height, zoomed).scale).toBeGreaterThan(
      combatCanvasTransform(rect.width, rect.height, camera).scale,
    );
  });

  it('moves DOM effect anchors with a camera drag and preserves their DPR alignment', () => {
    const camera = initialCombatCamera();
    const moved = { ...camera, x: camera.x + 120, y: camera.y - 45 };
    const rect = { left: 0, top: 0, width: 1440, height: 960 };
    const point = { x: 900, y: 510 };
    const before = combatScreenPoint(point, rect, camera);
    const after = combatScreenPoint(point, rect, moved);
    const viewport = battleCanvasTransform(rect.width, rect.height);
    expect(after.x - before.x).toBeCloseTo(120 * viewport.scale);
    expect(after.y - before.y).toBeCloseTo(-45 * viewport.scale);
    const backing = combatCanvasTransform(rect.width * 2, rect.height * 2, moved);
    expect((backing.x + point.x * backing.scale) / 2).toBeCloseTo(after.x);
    expect((backing.y + point.y * backing.scale) / 2).toBeCloseTo(after.y);
  });

  it('chooses painted terrain for mines, forests, mountains and authored arena backgrounds', () => {
    expect(combatArenaTerrain('cave-background', { music: 'Mine', ambience: 'Crypt' })).toBe(
      'mine',
    );
    expect(combatArenaTerrain('forest-background', { music: 'Forest', ambience: 'Forest' })).toBe(
      'woodland',
    );
    expect(combatArenaTerrain('snow-background', { music: 'North', ambience: 'Wind' })).toBe(
      'mountainPass',
    );
    expect(
      combatArenaTerrain(battleArenas.shoreline.image, { music: 'Sect', ambience: 'SectHall' }),
    ).toBe('shoreline');
  });
});
