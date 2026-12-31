import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { MapZoomControls } from '../../components/game/MapZoomControls';
import { useControllerActions } from '../../components/controller/useControllerActions';
import { t } from '../../util/translation';
import { createMineCanvasController, type MineCanvasController } from './MineCanvasController';
import type { MineCanvasNode, MineCanvasProps } from './MineCanvasTypes';
import { MineRendererCacheContext } from './MineRendererCache';
import { MineUniqueSignals } from './MineUniqueSignals';

/** The map transforms outside React. Only its bounded interactive overlay reculls. */
export function MineCanvas(props: MineCanvasProps) {
  const element = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const sceneCache = useContext(MineRendererCacheContext);
  const world = useRef<HTMLDivElement>(null);
  const controller = useRef<MineCanvasController | undefined>(undefined);
  const latest = useRef(props);
  latest.current = props;
  const [overlay, setOverlay] = useState<readonly string[]>([]);
  const [target, setTarget] = useState<MineCanvasNode | undefined>(undefined);

  useLayoutEffect(() => {
    if (!element.current || !canvas.current || !world.current) return;
    const current = createMineCanvasController({
      element: element.current,
      canvas: canvas.current,
      sceneCache,
      world: world.current,
      props: latest.current,
      onOverlay: setOverlay,
      onCursorTarget: setTarget,
    });
    controller.current = current;
    return () => {
      controller.current = undefined;
      current.dispose();
    };
  }, [props.mineId, sceneCache]);
  useLayoutEffect(() => {
    controller.current?.update(props);
    controller.current?.overlayCommitted();
  });
  useControllerActions(element, () => ({
    moveLabel: t('Move'),
    scrollLabel: t('Zoom'),
    alternate: { label: t('Reset view'), run: () => controller.current?.handle.fitView() },
    analog: (input) => controller.current?.analog(input) ?? false,
    confirm:
      props.controllerActive && !props.paused && target
        ? { label: t('Explore'), run: () => controller.current?.activate() }
        : undefined,
  }));
  const visible = new Set(overlay);
  return (
    <Box
      ref={element}
      className="mine-canvas"
      data-controller-region="mine-map"
      data-controller-layout="spatial"
      role="region"
      tabIndex={0}
      data-controller-focusable
      data-controller-default="true"
      data-controller-map-cursor={props.controllerActive ? true : undefined}
      aria-label={target && props.controllerActive ? t(target.name) : t('Interactive Mine Map')}
      sx={{
        '&[data-controller-focus="true"]': {
          outline: 'none !important',
          boxShadow: 'none !important',
        },
      }}
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        minWidth: 0,
        minHeight: 240,
        overflow: 'hidden',
        background: '#03060a',
        touchAction: 'none',
      }}
    >
      <div
        ref={canvas}
        aria-hidden="true"
        style={{
          display: 'block',
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
      <div
        ref={world}
        className="mine-canvas-world"
        data-controller-ignore={props.controllerActive ? true : undefined}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1,
          height: 1,
          transformOrigin: '0 0',
          pointerEvents: 'none',
          willChange: 'transform',
        }}
      >
        <MineUniqueSignals
          points={props.uniqueSignals ?? []}
          quality={props.quality}
          paused={props.paused}
        />
        {props.nodes
          .filter((node) => visible.has(node.id))
          .map((node) => (
            <div
              key={node.id}
              data-mine-node={node.id}
              style={{
                position: 'absolute',
                left: node.position.x,
                top: node.position.y,
                width: node.size,
                height: node.size,
                pointerEvents: 'auto',
                outline:
                  props.controllerActive && target?.id === node.id
                    ? '3px solid #ffde80'
                    : undefined,
                outlineOffset: 4,
                borderRadius: '50%',
              }}
            >
              {props.renderNode(node)}
            </div>
          ))}
      </div>
      {props.controllerActive && (
        <Box
          data-mine-crosshair
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            color: target ? '#ffe68b' : '#fff8df',
            filter: 'drop-shadow(0 2px 2px #19120d)',
          }}
        >
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
            <path
              d="M15 7H7V15M29 7H37V15M7 29V37H15M37 29V37H29"
              fill="none"
              stroke="#241a10"
              strokeWidth="5"
            />
            <path
              d="M15 7H7V15M29 7H37V15M7 29V37H15M37 29V37H29"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <circle cx="22" cy="22" r="2" fill="currentColor" />
          </svg>
          {target && (
            <Box
              sx={{
                position: 'absolute',
                top: 50,
                left: '50%',
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                px: 1.25,
                py: 0.5,
                background: '#21190ee8',
                border: '1px solid #b39a62',
                borderRadius: 1,
                fontSize: 14,
              }}
            >
              {t(target.name)}
            </Box>
          )}
        </Box>
      )}
      {!props.controllerActive && (
        <MapZoomControls
          data-mine-controls
          zoomBy={(factor) => controller.current?.zoomBy(factor)}
          resetView={() => controller.current?.handle.fitView()}
          style={{
            position: 'absolute',
            bottom: 15,
            left: 15,
            padding: 10,
            boxShadow: '0 0 2px 1px rgba(0,0,0,0.08)',
          }}
        />
      )}
    </Box>
  );
}
