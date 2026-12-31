import { addMetric } from '../../util/playerMetrics';
import { Avatar, Badge, Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { updatePlayer } from '../../store/slices/playerSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';

interface CleanseDialogProps {
  showCleanse: boolean;
  setShowCleanse: (show: boolean) => void;
}

const CleanseDialog: React.FC<CleanseDialogProps> = ({ showCleanse, setShowCleanse }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);

  if (!showCleanse) {
    return null;
  }

  const buffs = player.monthBuffs?.filter(
    (e) => !e.persistence && (e.buffType === 'House' || !e.buffType),
  );

  return (
    <GameDialog
      id="house-cleanse"
      showBackdrop
      onClose={() => setShowCleanse(false)}
      width="md"
      height="35vh"
      removePad
      title={t('Cleansing Chamber')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          mx: 10,
          mt: 10,
          gap: 3,
        }}
      >
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {t('Cleanse all meditation granted buffs.')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            gap: '5px',
            justifyContent: 'center',
          }}
        >
          {buffs?.length ? (
            buffs?.map((e) => (
              <GameTooltip
                key={e.name}
                provider={() => (
                  <BuffTooltip
                    buff={{ ...e, buffType: 'House' }}
                    entity={getPlayerCombatEntity()}
                  />
                )}
              >
                <Badge
                  badgeContent={
                    <Box
                      sx={{
                        background: 'black',
                        color: 'white',
                        borderRadius: '50%',
                        p: 0.25,
                        marginTop: '-15px',
                        marginRight: '20px',
                        minWidth: '16px',
                        height: '16px',
                        border: '1px outset gold',
                      }}
                    >
                      <Typography
                        sx={{
                          textAlign: 'center',
                          fontSize: '90%',
                          lineHeight: '12px',
                          ml: '-1px',
                        }}
                      >
                        {e.stacks}
                      </Typography>
                    </Box>
                  }
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                  <Avatar
                    sx={{
                      width: '36px',
                      height: '36px',
                      border: '1px outset gold',
                    }}
                    src={e.icon}
                    style={{
                      background: e.colour ?? 'rgb(50,50,50)',
                    }}
                  />
                </Badge>
              </GameTooltip>
            ))
          ) : (
            <Typography>
              <i>{t('No buffs')}</i>
            </Typography>
          )}
        </Box>
        <GameButton
          disabled={buffs?.length === 0}
          onClick={() => {
            const newPlayer = { ...player };
            newPlayer.monthBuffs = newPlayer.monthBuffs?.filter(
              (e) => e.persistence || (e.buffType && e.buffType !== 'House'),
            );
            dispatch(updatePlayer(newPlayer));
            addMetric('houseBuffsCleansed', buffs?.length ?? 0);

            setShowCleanse(false);
            playSfx('Confirm');
          }}
          sx={{ alignSelf: 'center' }}
        >
          {t('Cleanse Buffs')}
        </GameButton>
      </Box>
    </GameDialog>
  );
};

export default CleanseDialog;
