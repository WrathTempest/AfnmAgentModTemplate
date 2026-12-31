// @vitest-environment jsdom
import { createRef, useRef, useState } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ControllerContext } from '../../components/controller/ControllerContext';
import type {
  ControllerContextValue,
  ControllerElementActions,
} from '../../components/controller/controllerTypes';
import type { BattleFormation, BattleRosterUnit } from '../../types/battle';
import { initialBattleCamera } from '../../battle/camera';
import { previewBattleUnit } from '../../battle/preview';
import { canPlaceBattleUnit } from '../../battle/content';
import { BattlefieldController, type BattlefieldControllerHandle } from './BattlefieldController';
import {
  nextBattleControllerUnit,
  moveBattleControllerPlacement,
} from './battleControllerNavigation';

vi.mock('../../battle/content', () => ({ canPlaceBattleUnit: vi.fn(() => true) }));

const encounter = {
  name: 'test',
  description: '',
  background: '',
  width: 20,
  depth: 8,
  capacity: 1,
  deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
  enemies: [],
};
const entry: BattleRosterUnit = {
  id: 'ally',
  sourceId: 'ally',
  source: 'sectMember',
  availability: 'available',
  knownArts: [],
  unlockedSlots: ['martial'],
  unit: {
    name: 'ally',
    image: {},
    realm: 'qiCondensation',
    primarySchool: 'fist',
    arts: {
      martial: {
        name: 'wait',
        icon: '',
        type: 'martial',
        school: 'fist',
        role: 'striker',
        targetting: { target: 'self' },
        castTime: 1,
        cooldown: 1,
        effects: [],
      },
    },
  },
};

function setup(deployed = false) {
  const registrations = new Map<HTMLElement, () => ControllerElementActions>();
  const context: ControllerContextValue = {
    active: true,
    inspecting: false,
    family: 'xbox',
    inspections: [],
    setInspectionTarget: () => {},
    registerTooltip: () => () => {},
    focusTooltip: () => {},
    inspectTooltip: () => {},
    registerActions: (element, actions) => {
      registrations.set(element, actions);
      return () => {
        registrations.delete(element);
      };
    },
  };
  const handle = createRef<BattlefieldControllerHandle>();
  const onFormation = vi.fn();
  const onError = vi.fn();
  const onPreview = vi.fn();
  const onInspect = vi.fn();
  const primary = vi.fn();
  const controls = vi.fn();
  const original = { x: 4, y: 4 };
  const camera = { current: initialBattleCamera() };
  function Harness() {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [selected, setSelected] = useState<string>();
    const [formation, setFormation] = useState<BattleFormation>({
      name: '',
      treasures: [],
      units: deployed ? [{ rosterUnitId: entry.id, position: original }] : [],
    });
    const units = formation.units.map((placement) =>
      previewBattleUnit(1, entry.unit, 'ally', placement.position, entry.id),
    );
    return (
      <>
        <canvas ref={canvas} tabIndex={0} />
        <BattlefieldController
          controllerRef={handle}
          canvas={canvas}
          camera={camera}
          encounter={encounter}
          getUnits={() => units}
          selected={selected ? 1 : undefined}
          onSelect={(unit) => setSelected(unit.rosterUnitId)}
          onInspect={onInspect}
          actions={{
            leftTrigger: { label: 'Controls', run: controls },
            rightTrigger: { label: 'Fight', run: primary },
          }}
          deployment={{
            roster: [entry, { ...entry, id: 'reserve', sourceId: 'reserve' }],
            formation,
            onFormation: (next) => {
              onFormation(next);
              setFormation(next);
            },
            onSelect: setSelected,
            onPreview,
            onError,
          }}
        />
      </>
    );
  }
  const view = render(
    <ControllerContext.Provider value={context}>
      <Harness />
    </ControllerContext.Provider>,
  );
  const surface = view.container.querySelector('canvas');
  if (!surface) throw new Error('Missing canvas');
  const actions = () => {
    const current = registrations.get(surface)?.();
    if (!current) throw new Error('Missing controller actions');
    return current;
  };
  const deactivate = () =>
    view.rerender(
      <ControllerContext.Provider value={{ ...context, active: false }}>
        <Harness />
      </ControllerContext.Provider>,
    );
  return {
    deactivate,
    view,
    handle,
    surface,
    actions,
    onFormation,
    onError,
    onPreview,
    onInspect,
    primary,
    controls,
    original,
    camera,
  };
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.mocked(canPlaceBattleUnit).mockReturnValue(true);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('battlefield controller', () => {
  it('moves a reserve preview with the D-pad and stick, then commits only on confirm', () => {
    const scene = setup();
    act(() => scene.handle.current?.beginPlacement('ally'));
    expect(document.activeElement).toBe(scene.surface);
    expect(scene.actions().confirm?.label).toBe('Place unit');
    act(() => {
      scene.actions().move?.('right');
      scene.actions().analog?.({ moveX: 1, moveY: 0, scrollX: 0, scrollY: 0, elapsed: 40 });
    });
    expect(scene.onFormation).not.toHaveBeenCalled();
    act(() => scene.actions().confirm?.run());
    expect(scene.onFormation).toHaveBeenCalledWith(
      expect.objectContaining({ units: [{ rosterUnitId: 'ally', position: { x: 5.24, y: 4 } }] }),
    );
    expect(scene.actions().confirm?.label).toBe('Move unit');
    expect(scene.onPreview.mock.lastCall?.[0]).toBeUndefined();
  });
  it('cancels repositioning without changing the formation and can return a unit to reserves', () => {
    const scene = setup(true);
    act(() => scene.actions().move?.('right'));
    act(() => scene.actions().confirm?.run());
    act(() => scene.actions().move?.('down'));
    act(() => scene.actions().back?.run());
    expect(scene.onFormation).not.toHaveBeenCalled();
    act(() => scene.actions().alternate?.run());
    expect(scene.onFormation).toHaveBeenLastCalledWith(expect.objectContaining({ units: [] }));
  });
  it('rejects a full deployment and an invalid placement without losing the preview', () => {
    const scene = setup(true);
    // Unknown/unavailable reserves cannot enter placement mode.
    act(() => scene.handle.current?.beginPlacement('missing'));
    expect(scene.actions().confirm).toBeUndefined();
    act(() => scene.handle.current?.beginPlacement('reserve'));
    expect(scene.onError).toHaveBeenLastCalledWith('The deployment is full.');
    expect(scene.actions().confirm).toBeUndefined();
    act(() => scene.handle.current?.beginPlacement('ally'));
    vi.mocked(canPlaceBattleUnit).mockReturnValue(false);
    act(() => scene.actions().confirm?.run());
    expect(scene.onFormation).not.toHaveBeenCalled();
    expect(scene.onError).toHaveBeenLastCalledWith(
      'Choose an open position in your deployment area.',
    );
    expect(scene.actions().back?.label).toBe('Cancel placement');
  });
  it('keeps contextual controls and statistics available and pans without changing formation', () => {
    const scene = setup(true);
    act(() => scene.actions().move?.('right'));
    const actions = scene.actions();
    act(() => {
      actions.leftTrigger?.run();
      actions.rightTrigger?.run();
      if (actions.inspect) actions.inspect.run();
    });
    expect(scene.controls).toHaveBeenCalledOnce();
    expect(scene.primary).toHaveBeenCalledOnce();
    expect(scene.onInspect).toHaveBeenCalledOnce();
    const before = scene.camera.current;
    act(() => actions.analog?.({ moveX: 0, moveY: 0, scrollX: 1, scrollY: -1, elapsed: 40 }));
    expect(scene.camera.current.x).toBeLessThan(before.x);
    expect(scene.camera.current.y).toBeGreaterThan(before.y);
    expect(scene.onFormation).not.toHaveBeenCalled();
  });
  it('clears a pending preview when switching away from controller input', () => {
    const scene = setup(true);
    act(() => scene.handle.current?.beginPlacement('ally'));
    expect(scene.actions().back?.label).toBe('Cancel placement');
    scene.deactivate();
    expect(scene.onPreview.mock.lastCall?.[0]).toBeUndefined();
    expect(scene.actions().back).toBeUndefined();
    expect(scene.onFormation).not.toHaveBeenCalled();
  });
});

describe('battle controller navigation', () => {
  it('selects living units in screen directions and recovers a missing selection', () => {
    const units = [
      previewBattleUnit(1, entry.unit, 'ally', { x: 2, y: 4 }),
      previewBattleUnit(2, entry.unit, 'enemy', { x: 12, y: 4 }),
      previewBattleUnit(3, entry.unit, 'enemy', { x: 10, y: 2 }),
    ];
    units[2].hp = 0;
    expect(nextBattleControllerUnit(units, undefined, 'right', encounter)?.id).toBe(1);
    expect(nextBattleControllerUnit(units, 1, 'right', encounter)?.id).toBe(2);
    expect(nextBattleControllerUnit(units, 2, 'left', encounter)?.id).toBe(1);
    expect(nextBattleControllerUnit(units, 2, 'up', encounter)).toBeUndefined();
    expect(nextBattleControllerUnit(units, 99, 'down', encounter)?.id).toBe(1);
  });
  it('clamps placement inside all deployment edges', () => {
    expect(moveBattleControllerPlacement({ x: 4, y: 4 }, -100, 100, encounter)).toEqual({
      x: 0.28,
      y: 7.72,
    });
    expect(moveBattleControllerPlacement({ x: 4, y: 4 }, 100, -100, encounter)).toEqual({
      x: 8.72,
      y: 0.28,
    });
  });
});
