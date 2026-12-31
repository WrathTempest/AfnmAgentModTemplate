import { Box, Divider, Typography } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import { GameCloseButton } from '../../components/mui/GameCloseButton';
import { t } from '../../util/translation';
import type { SoundEffectName } from '../../types/audio';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { pathOfSublimeCraftingComplete } from '../../data/quests/pathOfSublimeCrafting';

export interface ModeSelectionProps {
  onSelectMode: (mode: 'upgrade' | 'reforge' | 'retarget') => void;
  onExit: () => void;
  playSfx: (sfx: SoundEffectName) => void;
}

export const ModeSelection: React.FC<ModeSelectionProps> = ({ onSelectMode, onExit, playSfx }) => {
  const { flags } = useGameFlags();

  return (
    <Box>
      <GameCloseButton
        onClick={onExit}
        sx={{ position: 'absolute', top: '30px', right: '30px', zIndex: 10 }}
      />
      <Box
        sx={{
          display: 'flex',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '100%',
            height: '100vh',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <GameButton
              onClick={() => {
                onSelectMode('upgrade');
                playSfx('ChangeTab');
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  mx: 3,
                  pb: 1,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '250%',
                  }}
                >
                  {t('Reforge Realm', {}, 'reforge')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '80%',
                    mt: '-10px',
                  }}
                >
                  {t('Increase item realm')}
                </Typography>
              </Box>
            </GameButton>
          </Box>
        </Box>
        <Divider orientation="vertical" />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '100%',
            height: '100vh',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-evenly',
              alignItems: 'center',
            }}
          >
            <GameButton
              onClick={() => {
                onSelectMode('reforge');
                playSfx('ChangeTab');
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  mx: 3,
                  pb: 1,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '250%',
                  }}
                >
                  {t('Unlock Potential', {}, 'reforge')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '80%',
                    mt: '-10px',
                  }}
                >
                  {t('Unveil hidden potential')}
                </Typography>
              </Box>
            </GameButton>

            {flags[pathOfSublimeCraftingComplete] === 1 && (
              <GameButton
                onClick={() => {
                  onSelectMode('retarget');
                  playSfx('ChangeTab');
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    mx: 3,
                    pb: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '250%',
                    }}
                  >
                    {t('Reharmonise', {}, 'reforge')}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '80%',
                      mt: '-10px',
                    }}
                  >
                    {t('Change Harmony')}
                  </Typography>
                </Box>
              </GameButton>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
