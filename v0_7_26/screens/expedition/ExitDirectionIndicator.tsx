import { FC } from 'react';
import { useStore, useViewport, XYPosition } from 'reactflow';

interface ExitDirectionIndicatorProps {
  exitPosition: XYPosition;
}

export const ExitDirectionIndicator: FC<ExitDirectionIndicatorProps> = ({ exitPosition }) => {
  const viewport = useViewport();
  const width = useStore((s) => s.width);
  const height = useStore((s) => s.height);

  if (!width || !height) return null;

  const screenX = exitPosition.x * viewport.zoom + viewport.x;
  const screenY = exitPosition.y * viewport.zoom + viewport.y;

  const padding = 80;
  const isOffScreen =
    screenX < padding ||
    screenX > width - padding ||
    screenY < padding ||
    screenY > height - padding;

  if (!isOffScreen) return null;
  const clampedX = Math.max(padding, Math.min(width - padding, screenX));
  const clampedY = Math.max(padding, Math.min(height - padding, screenY));

  const dx = screenX - width / 2;
  const dy = screenY - height / 2;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(${clampedX}px, ${clampedY}px) translate(-50%, -50%) rotate(${angle}deg)`,
        zIndex: 10,
        pointerEvents: 'none',
        width: 0,
        height: 0,
        borderLeft: '12px solid transparent',
        borderRight: '12px solid transparent',
        borderBottom: '24px solid gold',
        filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.5))',
        opacity: 0.9,
        willChange: 'transform',
      }}
    />
  );
};
