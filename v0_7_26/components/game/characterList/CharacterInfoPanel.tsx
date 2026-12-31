import { cssVariableStyle } from '../../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { Character, CharacterDefinition } from '../../../types/character';
import { realmToName, realmToTier } from '../../../types/realm';
import { createGoldenCrosshatchPreset } from '../../../util/crosshatchPatterns';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

interface CharacterInfoPanelProps {
  selected: Character;
  def: CharacterDefinition | undefined;
}

export const CharacterInfoPanel: React.FC<CharacterInfoPanelProps> = ({ selected, def }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        position: 'relative',
        width: '100%',
        mt: '-10px',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          ml: 7,
        }}
      >
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                  whiteSpace: 'nowrap',
                }}
              >
                {selected.allegiance
                  ? t('{name} of the {allegiance}', {
                      name: t(selected.displayName ?? selected.name),
                      allegiance: t(selected.allegiance),
                    })
                  : t(selected.displayName ?? selected.name)}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <Box
            style={cssVariableStyle({
              '--afnm-characterinfopanel-5-0': createGoldenCrosshatchPreset('button'),
            })}
            sx={{
              flexGrow: 1,
              mr: '75px',
              pr: '30px',
              position: 'relative',
              transform: 'translate3d(0px, 5px, 0)',

              background: `
                radial-gradient(
                  ellipse at center,
                  rgba(10, 6, 4, 0.98) 0%,
                  rgba(15, 10, 6, 0.95) 30%,
                  rgba(20, 13, 8, 0.93) 50%,
                  rgba(25, 16, 10, 0.91) 70%,
                  rgba(30, 19, 12, 0.9) 100%
                )
              `,

              borderRadius: '20px',
              border: '3px solid #d4af37',

              boxShadow: `
                inset 0 2px 4px rgba(0, 0, 0, 0.3),
                inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                0 2px 4px rgba(0, 0, 0, 0.3),
                0 0 12px rgba(212, 175, 55, 0.3)
              `,

              pointerEvents: 'all',

              '&::before': {
                content: '""',
                position: 'absolute',
                top: '0',
                left: '0',
                right: '0',
                bottom: '0',
                background: 'var(--afnm-characterinfopanel-5-0)',
                mask: `
                  linear-gradient(90deg,
                    black 0%,
                    transparent 15%,
                    transparent 85%,
                    black 100%
                  )
                `,
                WebkitMask: `
                  linear-gradient(90deg,
                    black 0%,
                    transparent 15%,
                    transparent 85%,
                    black 100%
                  )
                `,
                borderRadius: '20px',
                pointerEvents: 'none',
              },

              '&::after': {
                content: '""',
                position: 'absolute',
                top: '2px',
                left: '2px',
                right: '2px',
                bottom: '2px',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: '18px',
                pointerEvents: 'none',
              },
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                color: '#f4e4bc',
                fontSize: '150%',

                textShadow:
                  '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 4px rgba(212, 175, 55, 0.3)',

                position: 'relative',
                zIndex: 1,
              }}
            >
              {t(selected.displayName ?? selected.name)}
            </Typography>
          </Box>
        </GameTooltip>
        <GameTooltip
          provider={() =>
            def ? (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t(`${realmToName[def.realm]} (${realmToTier[def.realm]}) ${def.realmProgress}`)}
                </Typography>
              </GameTooltipBox>
            ) : null
          }
        >
          <Box
            style={cssVariableStyle({
              '--afnm-characterinfopanel-10-0': createGoldenCrosshatchPreset('iconButton'),
            })}
            sx={{
              position: 'absolute',
              width: '100px',
              height: '100px',
              bottom: -5,
              right: 51,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',

              background: `
                radial-gradient(
                  ellipse at center,
                  rgba(10, 6, 4, 0.98) 0%,
                  rgba(15, 10, 6, 0.95) 30%,
                  rgba(20, 13, 8, 0.93) 50%,
                  rgba(25, 16, 10, 0.91) 70%,
                  rgba(30, 19, 12, 0.9) 100%
                )
              `,

              borderRadius: '50%',
              border: '3px solid #d4af37',

              boxShadow: `
                inset 0 2px 4px rgba(0, 0, 0, 0.3),
                inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                0 2px 4px rgba(0, 0, 0, 0.3),
                0 0 12px rgba(212, 175, 55, 0.3)
              `,

              pointerEvents: 'all',
              zIndex: 10,

              '&::before': {
                content: '""',
                position: 'absolute',
                top: '0',
                left: '0',
                right: '0',
                bottom: '0',
                background: 'var(--afnm-characterinfopanel-10-0)',
                mask: `
                  radial-gradient(
                    ellipse at center,
                    transparent 0%,
                    transparent 30%,
                    black 70%,
                    black 100%
                  )
                `,
                WebkitMask: `
                  radial-gradient(
                    ellipse at center,
                    transparent 0%,
                    transparent 30%,
                    black 70%,
                    black 100%
                  )
                `,
                borderRadius: '50%',
                pointerEvents: 'none',
              },

              '&::after': {
                content: '""',
                position: 'absolute',
                top: '3px',
                left: '3px',
                right: '3px',
                bottom: '3px',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: '50%',
                pointerEvents: 'none',
              },

              '& > *': {
                position: 'relative',
                zIndex: 1,
              },
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                color: '#f4e4bc',
                fontSize: '120%',

                textShadow:
                  '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 4px rgba(212, 175, 55, 0.3)',
              }}
            >
              {t('Realm')}
            </Typography>
            <Typography
              sx={{
                textAlign: 'center',
                lineHeight: '10px',
                color: '#f4e4bc',
                fontSize: '120%',

                textShadow:
                  '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 4px rgba(212, 175, 55, 0.3)',
              }}
            >
              {def ? t(realmToTier[def.realm]) : t('?')}
            </Typography>
            <Typography
              sx={{
                textAlign: 'center',
                lineHeight: '20px',
                color: '#f4e4bc',
                fontSize: '120%',

                textShadow:
                  '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000, 0 0 4px rgba(212, 175, 55, 0.3)',
              }}
            >
              {def ? t(def.realmProgress) : ''}
            </Typography>
          </Box>
        </GameTooltip>
      </Box>
    </Box>
  );
};
