import type { ComponentProps } from 'react';
import { styled } from '@mui/material';
import { GameIconButton } from '../mui/GameIconButton';
import { t } from '../../util/translation';

// Preserve the original chart controls without depending on React Flow's UI or CSS.
const MapControlButton = styled(GameIconButton)({
  boxSizing: 'content-box',
  width: 16,
  height: 16,
  padding: 5,
  border: 'none',
  borderBottom: '1px solid black',
  borderRadius: 0,
  background: 'rgba(50,50,50,0.6)',
  color: 'white',
  fill: 'white',
  boxShadow: 'none',
  transition: 'none',
  '&::before, &::after': { display: 'none' },
  '&:hover': { background: 'rgba(70,70,70,0.9)', color: 'white', boxShadow: 'none' },
  '&:active': { boxShadow: 'none' },
  '&:focus-visible': { outline: '1px solid white', outlineOffset: 1 },
  '& svg, &:hover svg': { width: '100%', maxWidth: 12, maxHeight: 12, filter: 'none' },
});

interface MapZoomControlsProps extends ComponentProps<'div'> {
  zoomBy(factor: number): void;
  resetView(): void;
}

export function MapZoomControls({ zoomBy, resetView, style, ...props }: MapZoomControlsProps) {
  return (
    <div
      role="group"
      aria-label={t('Map controls')}
      {...props}
      style={{ display: 'flex', flexDirection: 'column', ...style }}
    >
      <MapControlButton
        aria-label={t('Zoom in')}
        tooltip={t('Zoom in')}
        disableRipple
        onClick={() => zoomBy(1.2)}
      >
        <svg aria-hidden="true" viewBox="0 0 32 32">
          <path d="M32 18.133H18.133V32h-4.266V18.133H0v-4.266h13.867V0h4.266v13.867H32z" />
        </svg>
      </MapControlButton>
      <MapControlButton
        aria-label={t('Zoom out')}
        tooltip={t('Zoom out')}
        disableRipple
        onClick={() => zoomBy(1 / 1.2)}
      >
        <svg aria-hidden="true" viewBox="0 0 32 5">
          <path d="M0 0h32v4.2H0z" />
        </svg>
      </MapControlButton>
      <MapControlButton
        aria-label={t('Reset view')}
        tooltip={t('Reset view')}
        disableRipple
        onClick={resetView}
      >
        <svg aria-hidden="true" viewBox="0 0 32 30">
          <path d="M3.692 4.63c0-.53.4-.938.939-.938h5.215V0H4.708C2.13 0 0 2.054 0 4.63v5.216h3.692V4.631zM27.354 0h-5.2v3.692h5.17c.53 0 .984.4.984.939v5.215H32V4.631A4.624 4.624 0 0027.354 0zm.954 24.83c0 .532-.4.94-.939.94h-5.215v3.768h5.215c2.577 0 4.631-2.13 4.631-4.707v-5.139h-3.692v5.139zm-23.677.94c-.531 0-.939-.4-.939-.94v-5.138H0v5.139c0 2.577 2.13 4.707 4.708 4.707h5.138V25.77H4.631z" />
        </svg>
      </MapControlButton>
    </div>
  );
}
