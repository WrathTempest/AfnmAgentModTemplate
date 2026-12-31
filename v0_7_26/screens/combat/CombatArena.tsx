import {
  useContext,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { SfxManagerContext } from '../../components/audio/AudioManagerContext';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { CombatArenaAudio } from './presentation/audio';
import type { CombatEntity } from '../../types/entity';
import type { RenderBounds } from './RenderBounds';
import type { CombatPresentation } from './presentation/playback';
import { CombatArenaRenderer } from './presentation/renderer';
import ExtraHealthOrbs from './ExtraHealthOrbs';
import type { ArenaScene } from './presentation/scene';
import { t } from '../../util/translation';
import type { BattleArenaTerrain } from '../../types/battle';
import { useBattleCamera } from '../battles/useBattleCamera';
import { zoomBattleCamera } from '../../battle/camera';
import { initialCombatCamera, combatCanvasTransform } from './presentation/camera';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { ZoomIn, ZoomOut, CenterFocusStrong } from '@mui/icons-material';
import { useMobileLayout } from '../../components/hooks/useMobileLayout';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { arenaSlowdown } from './presentation/timing';
import { acquireActionSpriteRenderer } from './vfx/actionSpriteRenderer';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { formatNumber } from '../../util/formatNumber';
import { findArenaOrbGroup } from './arenaOrbLayer';

interface HoveredGuardian {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
}

interface Props {
  presentation: CombatPresentation;
  restWhenIdle?: boolean;
  /** During replay the timeline owns the clock and waits for each action to finish. */
  replayPlayback?: { rate: number; onBusyChange: (busy: boolean) => void };
  player: CombatEntity;
  playerBounds: MutableRefObject<RenderBounds>;
  enemyBounds: MutableRefObject<RenderBounds>;
  onEnemyDefeated: (enemy: DOMRect | undefined, player: DOMRect | undefined, scale: number) => void;
  terrain?: BattleArenaTerrain;
}

/** A view of simulation events, never a driver of combat turns, damage, resources or rewards. */
export function CombatArena({
  presentation,
  restWhenIdle,
  replayPlayback,
  player,
  playerBounds,
  enemyBounds,
  onEnemyDefeated,
  terrain = 'courtyard',
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const floorCanvas = useRef<HTMLCanvasElement>(null);
  const defenseCanvas = useRef<HTMLCanvasElement>(null);
  const actionLayer = useRef<HTMLDivElement>(null);
  const requestPaint = useRef<() => void>(() => {});
  const wake = useCallback(() => requestPaint.current(), []);
  const { speedMult } = useContext(CombatContext);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const settings = useContext(GameSettings);
  const { hideUI } = useContext(UIVisibilityContext);
  const isMobileLayout = useMobileLayout();
  const cameraState = useRef(initialCombatCamera(1, presentation.hasWaitingReserves));
  const camera = useBattleCamera(canvas, cameraState, wake);
  const [hoveredGuardian, setHoveredGuardian] = useState<HoveredGuardian | undefined>(undefined);
  const hoveredGuardianRef = useRef<HoveredGuardian | undefined>(undefined);
  const pointerPosition = useRef<{ x: number; y: number } | undefined>(undefined);
  const updateGuardianHover = useRef<(x: number, y: number) => void>(() => {});
  const guardianTooltipAnchor = useRef<HTMLDivElement>(null);
  const resetCamera = () => {
    cameraState.current = initialCombatCamera(1, presentation.hasWaitingReserves);
    wake();
  };
  const previousCameraSetup = useRef({ presentation, zoom: settings.combatZoom });
  useLayoutEffect(() => {
    const previous = previousCameraSetup.current;
    if (previous.presentation !== presentation) {
      cameraState.current = initialCombatCamera(1, presentation.hasWaitingReserves);
    } else if (previous.zoom !== settings.combatZoom) {
      cameraState.current = zoomBattleCamera(
        cameraState.current,
        { x: 900, y: 500 },
        initialCombatCamera(1, presentation.hasWaitingReserves).zoom * settings.combatZoom,
      );
    }
    previousCameraSetup.current = { presentation, zoom: settings.combatZoom };
    wake();
  }, [settings.combatZoom, presentation, wake]);
  const audio = useContext(SfxManagerContext);
  const playSfx = usePlaySfx();
  const [scene, setScene] = useState<ArenaScene>(() => presentation.tick(0).scene);
  const options = useRef({
    restWhenIdle,
    speedMult,
    replayPlayback,
    quality,
    accessibilityMode,
    settings,
    audio,
    playSfx,
    player,
    onEnemyDefeated,
    terrain,
  });
  useLayoutEffect(() => {
    options.current = {
      restWhenIdle,
      speedMult,
      replayPlayback,
      quality,
      accessibilityMode,
      settings,
      audio,
      playSfx,
      player,
      onEnemyDefeated,
      terrain,
    };
    wake();
  });

  const replaying = replayPlayback !== undefined;
  useEffect(() => {
    presentation.setWallClockSource(replaying ? undefined : () => performance.now() / 1000);
    return () => presentation.setWallClockSource();
  }, [presentation, replaying]);

  useEffect(() => {
    const element = canvas.current;
    const floorElement = floorCanvas.current;
    const defenseElement = defenseCanvas.current;
    if (!element || !floorElement || !defenseElement) return;
    const renderer = new CombatArenaRenderer(wake);
    let replayBusy = false;
    const sounds = new CombatArenaAudio();
    const orbs = new Map<string, HTMLDivElement>();
    let animation = 0;
    let closed = false;
    let painting = false;
    let paintRetry: ReturnType<typeof setTimeout> | undefined;
    let paintFailed = false;
    let effectsDisabled = false;
    let actionCanvas: HTMLCanvasElement | undefined;
    let last = performance.now();
    let previousScene: ArenaScene | undefined;
    let diagnosticTime = -Infinity;
    let rect = element.getBoundingClientRect();
    const resize = () => {
      renderer.invalidate();
      rect = element.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.ceil(rect.width * ratio));
      const height = Math.max(1, Math.ceil(rect.height * ratio));
      if (element.width !== width) element.width = width;
      if (element.height !== height) element.height = height;
      if (floorElement.width !== width) floorElement.width = width;
      if (floorElement.height !== height) floorElement.height = height;
      if (defenseElement.width !== width) defenseElement.width = width;
      if (defenseElement.height !== height) defenseElement.height = height;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const retryPaint = (error: unknown) => {
      if (!paintFailed) {
        const detail =
          error instanceof Error || error instanceof DOMException
            ? (error.stack ?? `${error.name}: ${error.message}`)
            : String(error);
        console.error(`Combat arena frame failed. Retrying. ${detail}`);
      } else if (!effectsDisabled) {
        effectsDisabled = true;
        if (actionCanvas) actionCanvas.style.visibility = 'hidden';
      }
      paintFailed = true;
      paintRetry ??= setTimeout(() => {
        paintRetry = undefined;
        renderer.invalidate();
      }, 100);
    };
    const restore = () => renderer.invalidate();
    const canvases = [element, floorElement, defenseElement];
    for (const canvas of canvases) canvas.addEventListener('contextrestored', restore);
    resize();
    const drawFrame = (now: number) => {
      animation = 0;
      painting = true;
      const opts = options.current;
      const quality = effectsDisabled ? 'off' : opts.quality;
      const delta =
        Math.min(0.05, Math.max(0, (now - last) / 1000)) * (opts.replayPlayback?.rate ?? 1);
      last = now;
      const tempo = opts.replayPlayback ? 1 : arenaSlowdown(opts.speedMult);
      const frame = presentation.tick(delta, tempo, (event) => {
        const visualReady =
          (quality === 'off' && !event.phaseShift) || renderer.prepare(event);
        sounds.prepare(event, opts.audio);
        return visualReady;
      });
      if (frame.scrubbed && previousScene !== frame.scene) sounds.dispose();
      if (quality !== 'off' && frame.layers.length && paintRetry === undefined) {
        const batch = acquireActionSpriteRenderer();
        if (batch && batch.canvas !== actionCanvas) {
          actionCanvas = batch.canvas;
          actionCanvas.setAttribute('aria-hidden', 'true');
          Object.assign(actionCanvas.style, {
            position: 'absolute',
            inset: '0',
            width: '100%',
            height: '100%',
            display: 'block',
            pointerEvents: 'none',
            zIndex: 'auto',
            visibility: 'hidden',
          });
          actionLayer.current?.replaceChildren(actionCanvas);
        }
      }
      // An impact is consumed by tick even if the canvas cannot paint this frame.
      for (const event of frame.impacts) {
        if (event.deaths.length) opts.playSfx('Death');
      }
      renderer.setPlayer(opts.player);
      let painted = false;
      if (paintRetry === undefined) {
        try {
          painted = renderer.draw(
            element,
            frame,
            delta,
            {
              quality,
              accessible: opts.accessibilityMode,
              zoom: opts.settings.combatZoom,
              vfxScale: opts.settings.vfxScale,
              hideAdditional: opts.settings.hideCombatAvatars,
              camera: cameraState.current,
              terrain: opts.terrain,
            },
            floorElement,
            actionCanvas,
            defenseElement,
          );
          paintFailed = false;
        } catch (error) {
          retryPaint(error);
        }
      }
      const pendingReplayFrame = (painted || paintRetry !== undefined) && frame.pending > 0;
      if (opts.replayPlayback && replayBusy !== pendingReplayFrame) {
        replayBusy = pendingReplayFrame;
        opts.replayPlayback.onBusyChange(replayBusy);
      }
      for (const event of frame.impacts) {
        for (const dead of event.deaths)
          if (dead.id === event.defeatedEnemy) {
            opts.onEnemyDefeated(
              painted ? renderer.bounds(dead.id, rect) : undefined,
              painted && frame.scene.player ? renderer.bounds(frame.scene.player, rect) : undefined,
              combatCanvasTransform(rect.width, rect.height, cameraState.current).scale,
            );
          }
      }
      if (!painted) {
        element.dataset.pending = String(frame.pending);
        element.dataset.rate = frame.rate.toFixed(2);
        element.dataset.clock = frame.clock.toFixed(4);
        element.dataset.compressed = String(frame.compressed);
        painting = false;
        if (!frame.scrubbed && frame.pending) animation = requestAnimationFrame(paint);
        return;
      }
      const updateHover = (x: number, y: number) => {
        let target: HoveredGuardian | undefined;
        for (const actor of [...frame.scene.actors].reverse()) {
          if (
            actor.kind !== 'guardian' ||
            !actor.isGuardianInterceptor ||
            !actor.alive ||
            !actor.maxHp ||
            opts.settings.hideCombatAvatars
          ) {
            continue;
          }
          const bounds = renderer.bounds(actor.id, rect);
          if (
            bounds &&
            x >= bounds.left &&
            x <= bounds.right &&
            y >= bounds.top &&
            y <= bounds.bottom
          ) {
            target = { id: actor.id, name: actor.name, hp: actor.hp, maxHp: actor.maxHp };
            if (guardianTooltipAnchor.current) {
              Object.assign(guardianTooltipAnchor.current.style, {
                left: `${bounds.left}px`,
                top: `${bounds.top}px`,
                width: `${bounds.width}px`,
                height: `${bounds.height}px`,
              });
            }
            break;
          }
        }
        const current = hoveredGuardianRef.current;
        if (
          current?.id === target?.id &&
          current?.name === target?.name &&
          current?.hp === target?.hp &&
          current?.maxHp === target?.maxHp
        ) {
          return;
        }
        hoveredGuardianRef.current = target;
        setHoveredGuardian(target);
      };
      updateGuardianHover.current = updateHover;
      if (pointerPosition.current) {
        updateHover(pointerPosition.current.x, pointerPosition.current.y);
      }
      if (!frame.scrubbed) {
        sounds.update(
          frame,
          opts.audio,
          (id) => (renderer.motion.bodies.get(id)?.position.x ?? 800) / 1600 - 0.5,
        );
      }
      const anchors: [string | undefined, MutableRefObject<RenderBounds>][] = [
        [frame.scene.player, playerBounds],
        [frame.scene.enemy, enemyBounds],
      ];
      for (const [id, bounds] of anchors) {
        const anchor = id ? renderer.bounds(id, rect) : undefined;
        if (!anchor) continue;
        bounds.current.technique = anchor;
        bounds.current.hp = new DOMRect(anchor.x + anchor.width / 2, anchor.y, 0, 0);
        bounds.current.buff = bounds.current.hp;
      }
      if (previousScene !== frame.scene) {
        const hadOrbs = previousScene?.actors.some((actor) => actor.orbs?.length);
        previousScene = frame.scene;
        if (hadOrbs || frame.scene.actors.some((actor) => actor.orbs?.length)) {
          setScene(frame.scene);
          orbs.clear();
        }
      }
      for (const actor of frame.scene.actors) {
        if (!actor.orbs?.length) continue;
        let group = orbs.get(actor.id);
        if (!group) {
          group = findArenaOrbGroup(element, actor.id);
          if (group) orbs.set(actor.id, group);
        }
        const bounds = renderer.bounds(actor.id, rect, 'buff');
        if (group && bounds)
          group.style.transform = `translate(${bounds.x - rect.x}px, ${bounds.y - rect.y - bounds.height * 0.2}px) scale(${bounds.height / 300})`;
      }
      // These attributes are diagnostics, not animation state. Avoid invalidating
      // the DOM seven times per frame while Canvas and camera continue at full rate.
      if (now - diagnosticTime >= 250) {
        diagnosticTime = now;
        element.dataset.pending = String(frame.pending);
        element.dataset.rate = frame.rate.toFixed(2);
        element.dataset.clock = frame.clock.toFixed(4);
        element.dataset.compressed = String(frame.compressed);
        element.dataset.cameraX = cameraState.current.x.toFixed(3);
        element.dataset.cameraY = cameraState.current.y.toFixed(3);
        element.dataset.cameraZoom = cameraState.current.zoom.toFixed(3);
      }
      painting = false;
      // Camera, image loads and the next selected step already wake the canvas.
      if (!frame.scrubbed && (!opts.restWhenIdle || frame.pending || frame.completed.length))
        animation = requestAnimationFrame(paint);
    };
    function paint(now: number) {
      if (closed) return;
      try {
        drawFrame(now);
      } catch (error) {
        painting = false;
        retryPaint(error);
      }
    }
    requestPaint.current = () => {
      if (closed || painting || animation) return;
      last = performance.now();
      animation = requestAnimationFrame((now) => paint(now));
    };
    const unsubscribe = presentation.subscribe(wake);
    wake();
    return () => {
      closed = true;
      requestPaint.current = () => {};
      unsubscribe();
      cancelAnimationFrame(animation);
      clearTimeout(paintRetry);
      actionCanvas?.remove();
      observer.disconnect();
      for (const canvas of canvases) canvas.removeEventListener('contextrestored', restore);
      renderer.dispose();
      sounds.dispose();
    };
  }, [presentation, playerBounds, enemyBounds, wake]);

  return (
    <div
      data-combat-arena-layer="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={floorCanvas}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
      <div
        ref={guardianTooltipAnchor}
        aria-hidden="true"
        style={{ position: 'fixed', width: 0, height: 0, pointerEvents: 'none' }}
      />
      <GameTooltip
        placement="avoid"
        placementAnchor={guardianTooltipAnchor}
        controllerLabel={
          hoveredGuardian ? t(hoveredGuardian.name) : t('Combat', undefined, 'screenLabel')
        }
        provider={() =>
          hoveredGuardian ? (
            <GameTooltipBox>
              <TooltipLine>{t(hoveredGuardian.name)}</TooltipLine>
              <TooltipLine>
                {t('Health', {}, 'stat')}: {formatNumber(hoveredGuardian.hp)} /{' '}
                {formatNumber(hoveredGuardian.maxHp)}
              </TooltipLine>
            </GameTooltipBox>
          ) : null
        }
      >
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'auto' }}>
          <canvas
            ref={canvas}
            data-combat-arena="true"
            aria-label={t('Combat', undefined, 'screenLabel')}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              position: 'relative',
              pointerEvents: 'auto',
              touchAction: 'none',
              cursor: hoveredGuardian ? 'help' : 'grab',
            }}
            tabIndex={0}
            onContextMenu={(event) => event.preventDefault()}
            onPointerDown={(event) => {
              if (event.button <= 2) camera.startPan(event);
            }}
            onPointerMove={(event) => {
              camera.movePan(event);
              pointerPosition.current = { x: event.clientX, y: event.clientY };
              updateGuardianHover.current(event.clientX, event.clientY);
            }}
            onPointerLeave={() => {
              pointerPosition.current = undefined;
              hoveredGuardianRef.current = undefined;
              setHoveredGuardian(undefined);
            }}
            onPointerUp={(event) => {
              camera.finishPan();
              if (event.currentTarget.hasPointerCapture(event.pointerId))
                event.currentTarget.releasePointerCapture(event.pointerId);
              event.currentTarget.style.cursor = 'grab';
            }}
            onPointerCancel={() => {
              camera.finishPan();
              if (canvas.current) canvas.current.style.cursor = 'grab';
            }}
            onLostPointerCapture={() => {
              camera.finishPan();
              if (canvas.current) canvas.current.style.cursor = 'grab';
            }}
            onDoubleClick={resetCamera}
          />
        </div>
      </GameTooltip>
      <div ref={actionLayer} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      <canvas
        ref={defenseCanvas}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          visibility: 'hidden',
        }}
      />
      {/* Preserve the existing interactive, expression-driven health-orb readout. */}
      {scene.actors
        .filter((actor) => actor.orbs?.length)
        .map((actor) => (
          <div
            key={actor.id}
            data-arena-orbs={actor.id}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              transformOrigin: 'top left',
              pointerEvents: 'auto',
            }}
          >
            <ExtraHealthOrbs orbs={[...(actor.orbs ?? [])]} left={actor.side === 'player'} />
          </div>
        ))}
      {!hideUI && (
        <div
          role="group"
          aria-label={t('Battlefield camera')}
          style={{
            position: 'absolute',
            left: 16,
            bottom: isMobileLayout ? 170 : 20,
            display: 'flex',
            gap: 6,
            pointerEvents: 'auto',
          }}
        >
          <GameIconButton
            aria-label={t('Zoom in')}
            tooltip={t('Zoom in')}
            clickSfx="Select"
            onClick={() => camera.zoom(1.2)}
          >
            <ZoomIn />
          </GameIconButton>
          <GameIconButton
            aria-label={t('Zoom out')}
            tooltip={t('Zoom out')}
            clickSfx="Select"
            onClick={() => camera.zoom(1 / 1.2)}
          >
            <ZoomOut />
          </GameIconButton>
          <GameIconButton
            aria-label={t('Reset battlefield view')}
            tooltip={t('Reset battlefield view')}
            clickSfx="Select"
            onClick={resetCamera}
          >
            <CenterFocusStrong />
          </GameIconButton>
        </div>
      )}
    </div>
  );
}
