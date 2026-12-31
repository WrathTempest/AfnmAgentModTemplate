import { Box } from '@mui/material';
import { schoolBackgrounds } from '../../battle/renderer';
import type { BattleArtType, BattleSchool } from '../../types/battleArt';
import { getBattleArtFrameStyle } from './battleArtFrames';
import { getBattleArtImage } from './battleArtImages';

/** The same slot-coloured border follows an art through slots, choices and tooltips. */
export function BattleArtIcon({
  type,
  icon,
  school,
  size = 64,
  casting = false,
  unavailable = false,
}: {
  type: BattleArtType;
  icon?: string;
  school?: BattleSchool | 'none';
  size?: number | string;
  casting?: boolean;
  unavailable?: boolean;
}) {
  const source = icon ? getBattleArtImage(icon) : undefined;
  return (
    <Box
      component="span"
      style={{ filter: casting ? 'brightness(1.15)' : undefined }}
      data-art-type={type}
      aria-hidden="true"
      sx={{
        display: 'inline-block',
        position: 'relative',
        flexShrink: 0,
        width: size,
        height: size,
        maxWidth: '100%',
        maxHeight: '100%',
        verticalAlign: 'middle',
        ...getBattleArtFrameStyle(type),
      }}
    >
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          background: school
            ? schoolBackgrounds[school]
            : 'radial-gradient(ellipse at top, #34281b, #100c08)',
          filter: unavailable ? 'grayscale(0.7) brightness(0.5)' : undefined,
        }}
      >
        {source ? (
          <img
            key={source}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 1px #000) drop-shadow(0 1px 2px #000)',
            }}
            decoding="sync"
            loading="eager"
            fetchPriority="high"
            src={source}
            alt=""
          />
        ) : null}
      </span>
    </Box>
  );
}
