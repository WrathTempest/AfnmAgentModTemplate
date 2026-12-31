import {
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Ref, RefObject } from 'react';
import type { BattleCamera } from '../../battle/camera';
import { useBattleCamera } from './useBattleCamera';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store';
import type {
  BattleEncounter,
  BattleFormation,
  BattleRosterUnit,
  BattleResult,
  BattleUnit,
} from '../../types/battle';
import type { BattleRange } from '../../types/battleArt';
import type { BattleCatalogue, BattleStart, BattleSnapshot } from '../../types/battleSimulation';
import { replayBattle } from '../../battle/replay';
import { BattlePlayback } from '../../battle/playback';
import { BattleInspectionSnapshots } from '../../battle/inspectionSnapshot';
import { BattleAudio } from '../../battle/audio';
import { SfxManagerContext } from '../../components/audio/AudioManagerContext';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import type { BattleRenderer } from '../../battle/renderer';
import {
  isBattlePlacementHit,
  projectBattlePosition,
  unprojectBattlePosition,
} from '../../battle/arenaGeometry';
import { previewBattleUnit } from '../../battle/preview';
import { canPlaceBattleUnit } from '../../battle/content';
import { settleBattle } from '../../battle/host';
import { t } from '../../util/translation';
import type { ControllerElementActions } from '../../components/controller/controllerTypes';
import { BattlefieldController, type BattlefieldControllerHandle } from './BattlefieldController';

export interface PreparationBattlefieldHandle {
  previewPlacement: (id: string, clientX: number, clientY: number) => void;
  finishPlacement: (id: string, clientX: number, clientY: number) => void;
  cancelPlacement: () => boolean;
  beginControllerPlacement: (id: string) => void;
}

export function PreparationBattlefield({
  deploymentRef,
  renderer,
  cameraState,
  encounter,
  roster,
  formation,
  catalogue,
  selected,
  rangePreview,
  onSelect,
  onFormation,
  onError,
  selectedEnemy,
  onEnemySelect,
  controllerActions,
  onInspect,
}: {
  deploymentRef?: Ref<PreparationBattlefieldHandle>;
  renderer: BattleRenderer;
  cameraState: RefObject<BattleCamera>;
  encounter: BattleEncounter;
  roster: BattleRosterUnit[];
  formation: BattleFormation;
  catalogue: BattleCatalogue;
  selected?: string;
  rangePreview?: { rosterUnitId: string; range: BattleRange };
  onSelect: (id: string | undefined) => void;
  onFormation: (formation: BattleFormation) => void;
  onError: (message: string) => void;
  selectedEnemy?: number;
  onEnemySelect: (id: number) => void;
  controllerActions?: ControllerElementActions;
  onInspect?: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controller = useRef<BattlefieldControllerHandle>(null);
  const playSfx = usePlaySfx();
  const { quality } = useContext(VfxContext);
  const camera = useBattleCamera(canvas, cameraState);
  useLayoutEffect(() => renderer.resetScene(), [renderer]);
  const drag = useRef<
    { id: string; x: number; y: number; moved: boolean; wasSelected: boolean } | undefined
  >(undefined);
  const preview = useRef<{ unit: BattleUnit; valid: boolean } | undefined>(undefined);
  const units = useMemo(
    () =>
      formation.units.flatMap((placement) => {
        const entry = roster.find((unit) => unit.id === placement.rosterUnitId);
        return entry
          ? [
              previewBattleUnit(
                roster.indexOf(entry) + 1,
                entry.unit,
                'ally',
                placement.position,
                entry.id,
              ),
            ]
          : [];
      }),
    [formation.units, roster],
  );
  const enemies = useMemo(
    () =>
      encounter.enemies.flatMap((placement, index) =>
        catalogue.enemies[placement.unit]
          ? [
              previewBattleUnit(
                10000 + index,
                catalogue.enemies[placement.unit],
                'enemy',
                placement.position,
              ),
            ]
          : [],
      ),
    [encounter, catalogue],
  );
  const swapFormation = (reserveId: string, deployedId: string): BattleFormation | undefined => {
    const reserve = roster.find((unit) => unit.id === reserveId);
    const placement = formation.units.find((unit) => unit.rosterUnitId === deployedId);
    if (
      !reserve ||
      reserve.availability !== 'available' ||
      formation.units.some((unit) => unit.rosterUnitId === reserveId) ||
      !placement
    ) {
      return undefined;
    }
    const remaining = formation.units.filter((unit) => unit.rosterUnitId !== deployedId);
    if (
      !canPlaceBattleUnit(
        encounter,
        { ...formation, units: remaining },
        placement.position,
        reserveId,
      )
    )
      return undefined;
    return {
      ...formation,
      units: formation.units.map((unit) =>
        unit.rosterUnitId === deployedId ? { ...unit, rosterUnitId: reserveId } : unit,
      ),
    };
  };
  const swapDeployedUnit = (reserveId: string, deployedId: string) => {
    const nextFormation = swapFormation(reserveId, deployedId);
    if (!nextFormation) return false;
    onFormation(nextFormation);
    onSelect(reserveId);
    onError('');
    return true;
  };
  useLayoutEffect(() => {
    let request = 0;
    const draw = (time: number) => {
      if (canvas.current) {
        renderer.draw(
          canvas.current,
          {
            encounter,
            units: [...units, ...enemies],
            preparation: true,
            lighting: quality === 'high',
            camera: cameraState.current,
            rangePreviewRosterUnitId: rangePreview?.rosterUnitId,
            rangePreviewRange: rangePreview?.range,
            placement: preview.current,
            onDeploymentFlight: () => playSfx('Fly'),
            selected: units.find((unit) => unit.rosterUnitId === selected)?.id ?? selectedEnemy,
          },
          time / 1000,
        );
      }
      request = requestAnimationFrame(draw);
    };
    draw(performance.now());
    return () => cancelAnimationFrame(request);
  }, [
    encounter,
    units,
    enemies,
    renderer,
    selected,
    selectedEnemy,
    rangePreview,
    cameraState,
    playSfx,
    quality,
  ]);
  const logical = camera.logical;
  const hitUnit = (clientX: number, clientY: number) => {
    const point = logical(clientX, clientY);
    const rect = canvas.current?.getBoundingClientRect();
    if (!rect) return;
    return [...units, ...enemies].reverse().find((candidate) => {
      const position = projectBattlePosition(candidate.position, encounter);
      return (
        Math.abs(position.x - point.x) < 40 &&
        point.y > position.y - 110 &&
        point.y < position.y + 22
      );
    });
  };
  const hitPlacementUnit = (clientX: number, clientY: number) => {
    const point = logical(clientX, clientY);
    return [...units]
      .reverse()
      .find(
        (candidate) =>
          candidate.side === 'ally' && isBattlePlacementHit(point, candidate.position, encounter),
      );
  };
  const place = (id: string, clientX: number, clientY: number) => {
    const entry = roster.find((unit) => unit.id === id);
    if (!entry || entry.availability !== 'available') return;
    const position = unprojectBattlePosition(logical(clientX, clientY), encounter);
    const onCanvas = document.elementFromPoint(clientX, clientY) === canvas.current;
    const target = onCanvas ? hitPlacementUnit(clientX, clientY) : undefined;
    if (
      target?.side === 'ally' &&
      target.rosterUnitId &&
      swapDeployedUnit(id, target.rosterUnitId)
    ) {
      return;
    }
    onError('');
    if (!onCanvas || !canPlaceBattleUnit(encounter, { ...formation, units: [] }, position, id)) {
      if (formation.units.some((unit) => unit.rosterUnitId === id)) {
        renderer.setDeploymentReturnPosition(id, position);
        onFormation({
          ...formation,
          units: formation.units.filter((unit) => unit.rosterUnitId !== id),
        });
        if (selected === id) onSelect(undefined);
      }
      return;
    }
    if (
      formation.units.length >= encounter.capacity &&
      !formation.units.some((unit) => unit.rosterUnitId === id)
    ) {
      onError(t('The deployment is full.'));
      return;
    }
    if (!canPlaceBattleUnit(encounter, formation, position, id)) return;
    onFormation({
      ...formation,
      units: [
        ...formation.units.filter((unit) => unit.rosterUnitId !== id),
        { rosterUnitId: id, position },
      ],
    });
    onSelect(id);
  };
  const cancelPlacement = () => {
    const controllerCancelled = controller.current?.cancelPlacement() ?? false;
    const active = !!preview.current || !!drag.current;
    preview.current = undefined;
    drag.current = undefined;
    return active || controllerCancelled;
  };
  const previewPlacement = (id: string, clientX: number, clientY: number) => {
    const entry = roster.find((unit) => unit.id === id);
    if (!entry || entry.availability !== 'available') return;
    const position = unprojectBattlePosition(logical(clientX, clientY), encounter);
    const onCanvas = document.elementFromPoint(clientX, clientY) === canvas.current;
    const target = onCanvas ? hitPlacementUnit(clientX, clientY) : undefined;
    const canSwap =
      target?.side === 'ally' && target.rosterUnitId
        ? !!swapFormation(id, target.rosterUnitId)
        : false;
    preview.current = {
      unit: previewBattleUnit(-1, entry.unit, 'ally', position, id),
      valid:
        onCanvas &&
        (canSwap ||
          ((formation.units.length < encounter.capacity ||
            formation.units.some((unit) => unit.rosterUnitId === id)) &&
            canPlaceBattleUnit(encounter, formation, position, id))),
    };
  };
  const finishPlacement = (id: string, clientX: number, clientY: number) => {
    if (preview.current) place(id, clientX, clientY);
    cancelPlacement();
  };
  useImperativeHandle(deploymentRef, () => ({
    previewPlacement,
    finishPlacement,
    cancelPlacement,
    beginControllerPlacement: (id) => controller.current?.beginPlacement(id),
  }));
  return (
    <>
      <canvas
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          touchAction: 'none',
          outline: 'none',
          cursor: 'default',
        }}
        ref={canvas}
        data-controller-focusable
        data-battlefield
        aria-label={t(
          'Battlefield. Select a reserve portrait and click to place it, or drag units to position them.',
        )}
        tabIndex={0}
        onContextMenu={(event) => event.preventDefault()}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
        }}
        onDrop={(event) => {
          event.preventDefault();
          place(
            event.dataTransfer.getData('application/x-battle-unit') || selected || '',
            event.clientX,
            event.clientY,
          );
        }}
        onPointerDown={(event) => {
          if (event.button === 1 || event.button === 2) {
            camera.startPan(event);
            return;
          }
          if (event.button !== 0) return;
          const unit = hitUnit(event.clientX, event.clientY);
          if (unit?.side === 'enemy') {
            onEnemySelect(unit.id);
            return;
          }
          if (unit?.rosterUnitId) {
            const replacementTarget = hitPlacementUnit(event.clientX, event.clientY);
            if (
              selected &&
              selected !== replacementTarget?.rosterUnitId &&
              !formation.units.some((placement) => placement.rosterUnitId === selected) &&
              replacementTarget?.rosterUnitId &&
              swapDeployedUnit(selected, replacementTarget.rosterUnitId)
            ) {
              return;
            }
            onSelect(unit.rosterUnitId);
            drag.current = {
              id: unit.rosterUnitId,
              x: event.clientX,
              y: event.clientY,
              moved: false,
              wasSelected: selected === unit.rosterUnitId,
            };
            event.currentTarget.setPointerCapture(event.pointerId);
          } else {
            camera.startPan(event);
          }
        }}
        onPointerMove={(event) => {
          if (camera.movePan(event)) return;
          if (!drag.current) {
            const hovered = hitUnit(event.clientX, event.clientY);
            event.currentTarget.style.cursor =
              hovered?.side === 'ally' ? 'grab' : hovered ? 'pointer' : 'grab';
            return;
          }
          event.currentTarget.style.cursor = 'grabbing';
          drag.current.moved ||=
            Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y) > 5;
          if (drag.current.moved) previewPlacement(drag.current.id, event.clientX, event.clientY);
        }}
        onPointerUp={(event) => {
          const pan = camera.finishPan();
          if (pan) {
            if (!pan.moved && event.button === 0) {
              const position = unprojectBattlePosition(
                logical(event.clientX, event.clientY),
                encounter,
              );
              if (
                selected &&
                canPlaceBattleUnit(encounter, { ...formation, units: [] }, position, selected)
              ) {
                place(selected, event.clientX, event.clientY);
              } else {
                onSelect(undefined);
                onError('');
              }
            }
            event.currentTarget.style.cursor = 'grab';
            return;
          }
          if (drag.current?.moved) finishPlacement(drag.current.id, event.clientX, event.clientY);
          else if (drag.current?.wasSelected) onSelect(undefined);
          event.currentTarget.style.cursor = hitUnit(event.clientX, event.clientY)
            ? 'grab'
            : 'default';
          cancelPlacement();
        }}
        onPointerCancel={() => {
          camera.finishPan();
          cancelPlacement();
        }}
        onKeyDown={(event) => {
          if ((event.key === 'Delete' || event.key === 'Backspace') && selected) {
            event.preventDefault();
            onFormation({
              ...formation,
              units: formation.units.filter((unit) => unit.rosterUnitId !== selected),
            });
          }
        }}
      />
      <BattlefieldController
        controllerRef={controller}
        canvas={canvas}
        camera={cameraState}
        encounter={encounter}
        getUnits={() => [...units, ...enemies]}
        selected={units.find((unit) => unit.rosterUnitId === selected)?.id ?? selectedEnemy}
        onSelect={(unit) => {
          if (unit.rosterUnitId) onSelect(unit.rosterUnitId);
          else onEnemySelect(unit.id);
        }}
        onInspect={onInspect}
        actions={controllerActions}
        deployment={{
          roster,
          formation,
          onFormation,
          onSelect,
          onError,
          onPreview: (id, position) => {
            const entry = roster.find((entry) => entry.id === id);
            preview.current = entry
              ? {
                  unit: previewBattleUnit(-1, entry.unit, 'ally', position, id),
                  valid: canPlaceBattleUnit(encounter, formation, position, entry.id),
                }
              : undefined;
          },
        }}
      />
    </>
  );
}

export function CombatBattlefield({
  renderer,
  cameraState,
  id,
  initial,
  catalogue,
  paused,
  result,
  speed,
  selected,
  rangePreview,
  onFrame,
  onSelect,
  onError,
  onPause,
  withdraw,
  controllerActions,
  onInspect,
}: {
  renderer: BattleRenderer;
  cameraState: RefObject<BattleCamera>;
  id: string;
  initial: BattleStart;
  catalogue: BattleCatalogue;
  paused: boolean;
  result?: BattleResult;
  speed: number;
  selected?: number;
  rangePreview?: { rosterUnitId: string; range: BattleRange };
  onFrame: (snapshot: BattleSnapshot) => void;
  onSelect: (id: number | undefined) => void;
  onError: (message: string) => void;
  onPause: () => void;
  withdraw: number;
  controllerActions?: ControllerElementActions;
  onInspect?: () => void;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useBattleCamera(canvas, cameraState);
  const [simulation] = useState(() => {
    const battle = replayBattle(catalogue, initial);
    if (result && !battle.state.result) {
      battle.advance(result.duration);
      if (!battle.state.result) battle.withdraw();
    }
    return battle;
  });
  const [playback] = useState(() => new BattlePlayback(simulation));
  const [inspectionSnapshots] = useState(() => new BattleInspectionSnapshots());
  const audio = useContext(SfxManagerContext);
  const { quality } = useContext(VfxContext);
  const playSfx = usePlaySfx();
  const [battleAudio] = useState(() => new BattleAudio(simulation.state, playback.time));
  useLayoutEffect(() => {
    battleAudio.prepare(
      [
        ...simulation.state.actors.flatMap((unit) => Object.values(unit.definition.arts)),
        ...Object.values(catalogue.enemies).flatMap((unit) => Object.values(unit.arts)),
      ],
      audio,
    );
    return () => battleAudio.dispose(audio);
  }, [battleAudio, simulation, catalogue, audio]);
  useLayoutEffect(() => renderer.resetScene(), [renderer]);
  const selectedRef = useRef(selected);
  const reported = useRef(!!result);
  const suppressClick = useRef(false);
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  useEffect(() => {
    if (withdraw > 0 && !simulation.state.result) {
      simulation.withdraw();
      reported.current = true;
      dispatch(settleBattle(id, simulation.snapshot()));
      onFrame(simulation.snapshot());
    }
  }, [withdraw, dispatch, id, simulation, onFrame]);
  useLayoutEffect(() => {
    let request = 0,
      previous = 0,
      published = 0,
      failed = false;
    // Publish once on mount or a playback-control change, then only on simulation changes.
    let publishedTick = simulation.state.tick;
    onFrame(inspectionSnapshots.capture(simulation.state));
    const draw = (now: number) => {
      const elapsed = previous ? Math.max(0, (now - previous) / 1000) : 0;
      previous = now;
      if (!paused && !failed && !playback.finished) {
        try {
          const playbackElapsed = document.hidden ? elapsed : Math.min(0.1, elapsed);
          playback.advance(playbackElapsed, speed, () =>
            battleAudio.update(simulation.state, playback.time, audio),
          );
        } catch (error) {
          failed = true;
          onPause();
          onError(error instanceof Error ? error.message : t('The battle could not continue.'));
        }
      }
      if (canvas.current)
        renderer.draw(
          canvas.current,
          {
            encounter: simulation.state.encounter,
            units: simulation.state.actors,
            snapshot: simulation.state,
            time: playback.time,
            preparation: false,
            lighting: quality === 'high',
            camera: cameraState.current,
            selected: selectedRef.current,
            rangePreviewRosterUnitId: rangePreview?.rosterUnitId,
            rangePreviewRange: rangePreview?.range,
          },
          now / 1000,
        );
      if (
        (simulation.state.tick !== publishedTick && now - published >= 150) ||
        (playback.finished && !reported.current)
      ) {
        onFrame(inspectionSnapshots.capture(simulation.state));
        published = now;
        publishedTick = simulation.state.tick;
      }
      if (simulation.state.result && playback.finished && !reported.current) {
        reported.current = true;
        if (simulation.state.result.outcome !== 'victory') playSfx('Failed');
        dispatch(settleBattle(id, simulation.snapshot()));
      }
      request = requestAnimationFrame(draw);
    };
    draw(performance.now());
    return () => {
      cancelAnimationFrame(request);
    };
  }, [
    simulation,
    inspectionSnapshots,
    playback,
    battleAudio,
    audio,
    quality,
    playSfx,
    renderer,
    dispatch,
    id,
    paused,
    speed,
    rangePreview,
    onFrame,
    onError,
    onPause,
    cameraState,
  ]);
  return (
    <>
      <canvas
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          touchAction: 'none',
          outline: 'none',
        }}
        ref={canvas}
        tabIndex={0}
        data-controller-focusable
        data-controller-default="true"
        data-battlefield
        aria-label={t(
          'Battle in progress. Select a unit to inspect its resources and battle arts.',
        )}
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if ([0, 1, 2].includes(event.button)) {
            suppressClick.current = false;
            camera.startPan(event);
          }
        }}
        onPointerUp={(event) => {
          suppressClick.current = !!camera.finishPan()?.moved || event.button !== 0;
        }}
        onPointerCancel={() => {
          camera.finishPan();
          suppressClick.current = true;
        }}
        onPointerMove={(event) => {
          if (camera.movePan(event)) return;
          const point = camera.logical(event.clientX, event.clientY);
          const hovered = simulation.state.actors.some((unit) => {
            const position = projectBattlePosition(unit.position, simulation.state.encounter);
            return (
              unit.hp > 0 &&
              Math.abs(position.x - point.x) < 40 &&
              point.y > position.y - 110 &&
              point.y < position.y + 20
            );
          });
          event.currentTarget.style.cursor = hovered ? 'pointer' : 'grab';
        }}
        onClick={(event) => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          const point = camera.logical(event.clientX, event.clientY);
          const unit = [...simulation.state.actors].reverse().find((candidate) => {
            const position = projectBattlePosition(candidate.position, simulation.state.encounter);
            return (
              candidate.hp > 0 &&
              Math.abs(position.x - point.x) < 40 &&
              point.y > position.y - 110 &&
              point.y < position.y + 20
            );
          });
          onSelect(unit?.id === selected ? undefined : unit?.id);
        }}
      />
      <BattlefieldController
        canvas={canvas}
        camera={cameraState}
        encounter={initial.encounter}
        getUnits={() => simulation.state.actors}
        selected={selected}
        onSelect={(unit) => onSelect(unit.id)}
        onInspect={onInspect}
        actions={controllerActions}
      />
    </>
  );
}
