import {
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { Ref, RefObject } from 'react';
import { canPlaceBattleUnit } from '../../battle/content';
import { battleCanvasTransform } from '../../battle/camera';
import type { BattleCamera } from '../../battle/camera';
import { projectBattlePosition } from '../../battle/arenaGeometry';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { useControllerActions } from '../../components/controller/useControllerActions';
import type { ControllerElementActions } from '../../components/controller/controllerTypes';
import type {
  BattleEncounter,
  BattleFormation,
  BattlePosition,
  BattleRosterUnit,
  BattleUnit,
} from '../../types/battle';
import { t } from '../../util/translation';
import {
  moveBattleControllerPlacement,
  nextBattleControllerUnit,
} from './battleControllerNavigation';

export interface BattlefieldControllerHandle {
  beginPlacement: (id: string) => void;
  cancelPlacement: () => boolean;
}

export function BattlefieldController({
  controllerRef,
  canvas,
  camera,
  encounter,
  getUnits,
  selected,
  onSelect,
  onInspect,
  actions,
  deployment,
}: {
  controllerRef?: Ref<BattlefieldControllerHandle>;
  canvas: RefObject<HTMLCanvasElement | null>;
  camera: RefObject<BattleCamera>;
  encounter: BattleEncounter;
  getUnits: () => readonly BattleUnit[];
  selected?: number;
  onSelect: (unit: BattleUnit) => void;
  onInspect?: () => void;
  actions?: ControllerElementActions;
  deployment?: {
    roster: BattleRosterUnit[];
    formation: BattleFormation;
    onFormation: (formation: BattleFormation) => void;
    onSelect: (id: string) => void;
    onPreview: (id: string | undefined, position: BattlePosition) => void;
    onError: (message: string) => void;
  };
}) {
  const { active } = useContext(ControllerContext);
  const marker = useRef<HTMLDivElement>(null);
  const cursor = useRef<BattlePosition>({ x: 0, y: 0 });
  const carrying = useRef<string | undefined>(undefined);
  const [moving, setMoving] = useState<string>();
  const target = getUnits().find((unit) => unit.id === selected && unit.hp > 0);
  const cancelPlacement = () => {
    if (!carrying.current) return false;
    carrying.current = undefined;
    setMoving(undefined);
    deployment?.onPreview(undefined, cursor.current);
    deployment?.onError('');
    return true;
  };
  const beginPlacement = (id: string) => {
    const entry = deployment?.roster.find((entry) => entry.id === id);
    if (!deployment || !entry || entry.availability !== 'available') return;
    const placement = deployment.formation.units.find((unit) => unit.rosterUnitId === id);
    if (!placement && deployment.formation.units.length >= encounter.capacity) {
      deployment.onError(t('The deployment is full.'));
      return;
    }
    cursor.current = placement?.position ?? {
      x: encounter.deploymentArea.x + encounter.deploymentArea.width / 2,
      y: encounter.deploymentArea.y + encounter.deploymentArea.depth / 2,
    };
    carrying.current = id;
    setMoving(id);
    deployment.onSelect(id);
    deployment.onError('');
    deployment.onPreview(id, cursor.current);
    canvas.current?.focus({ preventScroll: true });
  };
  useImperativeHandle(controllerRef, () => ({ beginPlacement, cancelPlacement }));
  useEffect(() => {
    if (!active) cancelPlacement();
  });
  useLayoutEffect(() => {
    if (!active || !moving) return;
    let request = 0;
    const draw = () => {
      const element = marker.current;
      const surface = canvas.current;
      if (element && surface) {
        const visible = !!carrying.current && document.activeElement === surface;
        element.style.display = visible ? 'block' : 'none';
        if (visible) {
          const transform = battleCanvasTransform(surface.clientWidth, surface.clientHeight);
          const point = projectBattlePosition(cursor.current, encounter);
          const x =
            transform.x + (camera.current.x + point.x * camera.current.zoom) * transform.scale;
          const y =
            transform.y + (camera.current.y + point.y * camera.current.zoom) * transform.scale;
          element.style.transform = `translate(${x}px, ${y}px)`;
        }
      }
      request = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(request);
      if (marker.current) marker.current.style.display = 'none';
    };
  }, [active, moving, canvas, camera, encounter]);
  const movePlacement = (x: number, y: number) => {
    cursor.current = moveBattleControllerPlacement(cursor.current, x, y, encounter);
    deployment?.onPreview(carrying.current, cursor.current);
  };
  const place = () => {
    const id = carrying.current;
    const entry = deployment?.roster.find((entry) => entry.id === id);
    if (!deployment || !id || entry?.availability !== 'available') return;
    if (
      (deployment.formation.units.length >= encounter.capacity &&
        !deployment.formation.units.some((unit) => unit.rosterUnitId === id)) ||
      !canPlaceBattleUnit(encounter, deployment.formation, cursor.current, id)
    ) {
      deployment.onError(t('Choose an open position in your deployment area.'));
      return;
    }
    deployment.onFormation({
      ...deployment.formation,
      units: [
        ...deployment.formation.units.filter((unit) => unit.rosterUnitId !== id),
        { rosterUnitId: id, position: { ...cursor.current } },
      ],
    });
    deployment.onError('');
    cancelPlacement();
  };
  const removeId = moving ?? target?.rosterUnitId;
  const removable = deployment?.formation.units.some((unit) => unit.rosterUnitId === removeId);
  useControllerActions(canvas, {
    ...actions,
    moveLabel: t(moving ? 'Position unit' : 'Select unit'),
    scrollLabel: t('Pan camera'),
    move: (direction) => {
      if (carrying.current) {
        movePlacement(
          direction === 'left' ? -0.5 : direction === 'right' ? 0.5 : 0,
          direction === 'up' ? -0.5 : direction === 'down' ? 0.5 : 0,
        );
      } else {
        const unit = nextBattleControllerUnit(getUnits(), selected, direction, encounter);
        if (unit) onSelect(unit);
      }
      return true;
    },
    analog: ({ moveX, moveY, scrollX, scrollY, elapsed }) => {
      if (carrying.current) movePlacement(moveX * elapsed * 0.006, moveY * elapsed * 0.006);
      if (scrollX || scrollY) {
        camera.current = {
          ...camera.current,
          x: camera.current.x - scrollX * elapsed * 0.8,
          y: camera.current.y - scrollY * elapsed * 0.8,
        };
      }
      return !!carrying.current || !!scrollX || !!scrollY;
    },
    confirm: moving
      ? { label: t('Place unit'), run: place }
      : target && deployment && target.rosterUnitId
        ? {
            label: t('Move unit'),
            run: () => {
              if (target.rosterUnitId) beginPlacement(target.rosterUnitId);
            },
          }
        : onInspect && target
          ? { label: t('View statistics'), run: onInspect }
          : undefined,
    inspect:
      onInspect && (target || moving) ? { label: t('View statistics'), run: onInspect } : false,
    alternate:
      removable && deployment
        ? {
            label: t('Return to reserves'),
            run: () => {
              cancelPlacement();
              deployment.onFormation({
                ...deployment.formation,
                units: deployment.formation.units.filter((unit) => unit.rosterUnitId !== removeId),
              });
            },
          }
        : actions?.alternate,
    back: moving ? { label: t('Cancel placement'), run: cancelPlacement } : actions?.back,
  });
  return (
    <div
      ref={marker}
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        display: 'none',
        pointerEvents: 'none',
        color: '#ffe68b',
        zIndex: 1,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: -16,
          top: -16,
          width: 32,
          height: 32,
          border: '2px solid currentColor',
          borderRadius: '50%',
          boxShadow: '0 0 0 2px #21170b',
        }}
      />
    </div>
  );
}
