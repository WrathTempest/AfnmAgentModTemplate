import { Box, Typography } from '@mui/material';
import React, { useContext, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from '../../components/contexts/translation/useTranslation';
import { isDemoMode } from '../../util/demoMode';
import { isPatreonBuild, patreonBuildMode } from '../../util/patreonMode';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import { TitleShimmer } from './TitleShimmer';
import {
  getMainMenuTitleImage,
  getPreloadedMainMenuTitle,
  preloadMainMenuTitle,
} from './mainMenuTitleAssets';

interface MainMenuTitleProps {
  compact?: boolean;
}

export const MainMenuTitle: React.FC<MainMenuTitleProps> = ({ compact = false }) => {
  const { t, language } = useTranslation();
  const { quality, accessibilityMode } = useContext(VfxContext);
  const titleImage = getMainMenuTitleImage(language);
  const imageHost = useRef<HTMLDivElement>(null);
  const [decodedTitle, setDecodedTitle] = useState<string>(() =>
    getPreloadedMainMenuTitle(language) ? titleImage : '',
  );
  const titleAlt = t('Ascend from Nine Mountains');

  useLayoutEffect(() => {
    const host = imageHost.current;
    if (!host) return;
    let active = true;
    const attach = (image: HTMLImageElement) => {
      if (!active) return;
      image.alt = titleAlt;
      image.draggable = false;
      Object.assign(image.style, {
        position: 'absolute',
        inset: '0',
        display: 'block',
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        objectPosition: 'left center',
        filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.45))',
      });
      // Reuse the decoded element before paint instead of loading a fresh img on every return.
      host.replaceChildren(image);
      setDecodedTitle(titleImage);
    };
    const cached = getPreloadedMainMenuTitle(language);
    if (cached) attach(cached);
    else
      void preloadMainMenuTitle(language)
        .then(attach)
        .catch(() => undefined);
    return () => {
      active = false;
      host.replaceChildren();
    };
  }, [language, titleImage, titleAlt]);
  return (
    <Box
      sx={{
        position: 'relative',
        flexShrink: 0,
        marginBottom: compact ? '16px' : '3vh',
        '@media (max-height: 850px)': {
          marginBottom: compact ? '16px' : '1vh',
        },
      }}
      style={{
        width: compact ? '280px' : '100%',
        alignSelf: compact ? 'center' : undefined,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          aspectRatio: '2738 / 1568',
          maxHeight: '30vh',
          '@media (max-height: 850px)': {
            maxHeight: '20vh',
          },
        }}
      >
        <Box ref={imageHost} sx={{ position: 'absolute', inset: 0 }} />
        {decodedTitle === titleImage && !compact && quality !== 'off' && !accessibilityMode && (
          <TitleShimmer image={titleImage} />
        )}
      </Box>
      {(isDemoMode || isPatreonBuild) && (
        <Typography
          component="span"
          sx={{
            display: 'block',
            width: 'fit-content',
            margin: '8px auto 0',
            padding: '3px 14px',
            border: '1px solid #b89c63',
            color: '#e3c27a',
            background: '#2d2012',
            letterSpacing: '0.18em',
            fontSize: '90%',
          }}
        >
          {isDemoMode ? t('DEMO') : patreonBuildMode === 'nightly' ? t('NIGHTLY') : t('PATREON')}
        </Typography>
      )}
    </Box>
  );
};
