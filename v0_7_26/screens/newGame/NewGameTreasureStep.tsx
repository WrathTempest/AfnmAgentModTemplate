import { Check } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { PlayerEntity } from '../../types/entity';
import { StartingTreasure } from '../../types/background';
import { startingTreasures } from '../../data/newGame';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { TreasurePile } from './TreasurePile';
import { t } from '../../util/translation';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';

interface NewGameTreasureStepProps {
  treasure: StartingTreasure | undefined;
  setTreasure: (item: StartingTreasure) => void;
  previewPlayer: PlayerEntity;
  scenarioPicker: ReactNode;
}

export const NewGameTreasureStep = ({
  treasure,
  setTreasure,
  scenarioPicker,
  previewPlayer,
}: NewGameTreasureStepProps) => {
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  return (
    <>
      <Box
        sx={{
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '14px',
        }}
      >
        {startingTreasures.map((item) => (
          <GameTooltip
            key={item.name}
            provider={() => (
              <>
                <ItemTooltip
                  item={item.items[0]}
                  equipped={undefined}
                  entity={createPlayerCombatEntity(previewPlayer, breakthrough)}
                  craftingEntity={createPlayerCraftingEntity(previewPlayer, breakthrough)}
                  player={previewPlayer}
                />
                {item.items.slice(1).map((i) => (
                  <ItemTooltip
                    item={i}
                    equipped={undefined}
                    entity={createPlayerCombatEntity(previewPlayer, breakthrough)}
                    craftingEntity={createPlayerCraftingEntity(previewPlayer, breakthrough)}
                    player={previewPlayer}
                    isAux
                  />
                ))}
              </>
            )}
          >
            <GameButton
              aria-pressed={treasure?.name === item.name}
              onClick={() => setTreasure(item)}
              sx={{
                width: 'calc((100% - 28px) / 3)',
                display: 'flex',
                textAlign: 'left',
                textTransform: 'none',
                fontSize: '100%',
                whiteSpace: 'normal',
                textShadow: 'none',
                '&::before, &::after': {
                  display: 'none',
                },
                '&:focus-visible': {
                  outline: '2px solid #d4af37',
                  outlineOffset: 2,
                },
                position: 'relative',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 0,
                p: 0,
                overflow: 'hidden',
                color: 'var(--creation-cream)',
                background:
                  'var(--creation-material), radial-gradient(ellipse at 50% 35%, #282a2a, #0b1013 85%)',
                border: '1px solid #8a724e',
                borderRadius: '4px',
                boxShadow: 'inset 0 1px #cab37614, 0 3px 8px #090d0840',
                '&:hover': {
                  backgroundColor: 'rgba(147, 104, 20, 0.18)',
                  borderColor: '#c7a554',
                  background:
                    'var(--creation-material), radial-gradient(ellipse at center, #39352a, #111619 85%)',
                  transform: 'translateY(-2px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
                "&[aria-pressed='true']": {
                  borderColor: '#ecc849',
                  background:
                    'var(--creation-material), radial-gradient(ellipse at top, #514322, #101518 80%)',
                  boxShadow: 'inset 0 0 0 1px #ecc849, inset 0 0 8px #efc34655, 0 0 9px #efbd4599',
                },
                '& > img': {
                  height: '165px',
                  padding: '2px',
                },
                '@media (prefers-reduced-motion: reduce)': {
                  '&:hover': {
                    transform: 'none',
                  },
                },
                '& > span .MuiTypography-root': {
                  fontSize: '1.2em',
                  color: '#f3d487',
                },
                '& > svg': {
                  width: '32px',
                  height: '32px',
                  border: '2px solid #efc346',
                  boxShadow: '0 0 7px #efbd4580',
                },
              }}
            >
              <TreasurePile items={item.items} />
              <Box
                component="span"
                sx={{
                  display: 'block',
                  width: '100%',
                  p: 1,
                  textAlign: 'center',
                  borderTop: '1px solid #796346',
                  background: 'rgba(0,0,0,0.18)',
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    display: 'block',
                    fontSize: '105%',
                  }}
                >
                  {t(item.name)}
                </Typography>
              </Box>
              <Check
                sx={{
                  position: 'absolute',
                  top: 10,
                  right: 10,
                  border: '1px solid #d4af37',
                  borderRadius: '50%',
                  background: '#211b10',
                  color: 'secondary.main',
                }}
                style={{
                  visibility: treasure?.name === item.name ? 'visible' : 'hidden',
                }}
              />
            </GameButton>
          </GameTooltip>
        ))}
      </Box>
      {scenarioPicker}
    </>
  );
};
