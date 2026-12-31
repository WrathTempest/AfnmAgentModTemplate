import { Badge, Box, Typography, Avatar } from '@mui/material';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { advanceDays } from '../../store/slices/calendarSlice';
import { advanceMysticalRegion } from '../../store/slices/mysticalRegionSlice';
import { Blessing, CombatEntity } from '../../types';
import { t } from '../../util/translation';
import { getPortalImg } from './getPortalImg';
import { PortalComponent } from './PortalComponent';
import Prando from 'prando';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store';

interface BlessingPortalProps {
  blessing: Blessing;
  rng: Prando;
  playerEntity: CombatEntity;
}

export const BlessingPortal: React.FC<BlessingPortalProps> = ({ blessing, rng, playerEntity }) => {
  const dispatch = useDispatch<AppDispatch>();

  return (
    <PortalComponent
      img={getPortalImg('blessing')}
      rng={rng}
      ariaLabel={t('Receive Blessing of {name}', {
        name: t(blessing.buff.displayName ?? blessing.buff.name),
      })}
      onClick={() => {
        dispatch(
          advanceMysticalRegion({
            newCurses: [],
            newBlessings: [blessing.buff.name],
            newRewards: [],
          }),
        );
        dispatch(advanceDays(1));
      }}
      footer={
        <>
          <Badge
            badgeContent={
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  width: '16px',
                  height: '16px',
                  background: 'black',
                  color: 'white',
                  borderRadius: '50%',
                  p: 0.25,
                  marginTop: '-15px',
                  marginRight: '25px',
                }}
              >
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '90%',
                  }}
                >
                  {blessing.stacks}
                </Typography>
              </Box>
            }
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Avatar
              src={blessing.buff.icon}
              sx={{ background: 'darkgreen', border: '1px outset gold' }}
            />
          </Badge>

          <Typography
            sx={{
              color: 'white',
              textAlign: 'center',
              alignSelf: 'center',
              ml: 1,
            }}
          >
            {t('Blessing of {name}', {
              name: t(blessing.buff.displayName ?? blessing.buff.name),
            })}
          </Typography>
        </>
      }
      tooltip={
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <TooltipLine>
            {parseTooltipLine(
              t(
                'You gain <num>{stacks}</num> [[{stacks} | 1 : stack | stacks]] of <name>Blessing of {name}</name>.',
                {
                  stacks: blessing.stacks,
                  name: t(blessing.buff.displayName ?? blessing.buff.name),
                },
              ),
            )}
          </TooltipLine>
          <BuffTooltip
            buff={{
              ...blessing.buff,
              name: t('Blessing of {name}', {
                name: t(blessing.buff.displayName ?? blessing.buff.name),
              }),
              colour: 'darkgreen',
              stacks: blessing.stacks,
            }}
            isAux
            entity={playerEntity}
          />
        </Box>
      }
    />
  );
};
