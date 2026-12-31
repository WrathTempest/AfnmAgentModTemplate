import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import React from 'react';
import portraitMist from '../../assets/ui/mainMenu/portraitMist.webp';
// Character layer exported from steam/store_capsule_vertical.psd.
import steamCharacters from '../../assets/ui/mainMenu/steamCharacters.png';
import { AvatarCanvas } from '../../components/game/AvatarCanvas';
import PlayerImageComponent from '../../components/game/PlayerImageComponent';
import { PlayerEntity } from '../../types/entity';

interface CharacterPreviewProps {
  previewPlayerData: PlayerEntity | null;
}

export const CharacterPreview: React.FC<CharacterPreviewProps> = ({ previewPlayerData }) => {
  return (
    <Box
      aria-hidden="true"
      sx={{
        '--mist-size': 'min(43vw, 77vh)',
        // The editor stores shifts in pixels relative to a 400px square portrait.
        '--pose-offset-unit': 'calc(var(--portrait-size) / 400)',
        position: 'absolute',
        zIndex: 1,
        width: 'var(--portrait-size)',
        aspectRatio: '1',
        // Put the dense cloud bank across the screen edge, with its lower wisps below it.
        bottom: 'calc(var(--portrait-size) * -0.17)',
        pointerEvents: 'none',
        '@media (prefers-reduced-motion: reduce)': {
          '& *': { animation: 'none !important' },
        },
      }}
      style={cssVariableStyle({
        '--portrait-size': previewPlayerData ? 'min(54vw, 96vh)' : 'min(43vw, 77vh)',
        right: previewPlayerData ? '-9vw' : 0,
      })}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          maskImage: 'linear-gradient(to bottom, #000 81%, #0009 82.5%, transparent 84.5%)',
          '& > div': { borderRadius: 0 },
        }}
        style={{
          transform: previewPlayerData ? 'scaleX(-1)' : undefined,
        }}
      >
        {previewPlayerData ? (
          <PlayerImageComponent player={previewPlayerData} size="100%" top="-5%" supersampled />
        ) : (
          <AvatarCanvas
            currentImage={steamCharacters}
            allImages={[steamCharacters]}
            fadeDurationMs={0}
            canvasStyle={{ top: '-6vh', borderRadius: 0 }}
          />
        )}
      </Box>
      <Box
        component="img"
        src={portraitMist}
        alt=""
        draggable={false}
        sx={{
          position: 'absolute',
          zIndex: 4,
          display: 'block',
          width: 'calc(var(--mist-size) * 1.08)',
          height: 'calc(var(--mist-size) * 0.38)',
          left: '50%',
          transform: 'translateX(-50%)',
          // Keep the cloud bank at the screen edge regardless of portrait size.
          bottom: 'calc(var(--portrait-size) * 0.17 - var(--mist-size) * 0.05)',
          objectFit: 'fill',
          maskImage:
            'linear-gradient(to bottom, transparent, #0001 45%, #0009 64%, #000 78%, #000 90%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />
    </Box>
  );
};
