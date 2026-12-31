import { Badge, Box, Typography, Avatar } from '@mui/material';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { advanceDays } from '../../store/slices/calendarSlice';
import { advanceMysticalRegion } from '../../store/slices/mysticalRegionSlice';
import { RewardPool, Blessing, CombatEntity } from '../../types';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { PortalComponent } from './PortalComponent';
import { useDispatch } from 'react-redux';
import Prando from 'prando';
import { AppDispatch } from '../../store';
import { getPortalImg } from './getPortalImg';

import stepReward from '../../assets/screens/mysticalRegion/stepReward.png';

interface CursePortalProps {
  curse: Blessing;
  reward: RewardPool;
  rng: Prando;
  curseEntity: CombatEntity;
}

export const CursePortal: React.FC<CursePortalProps> = ({ curse, reward, rng, curseEntity }) => {
  const dispatch = useDispatch<AppDispatch>();

  const accept = () => {
    dispatch(
      advanceMysticalRegion({
        newCurses: [curse.buff.name],
        newBlessings: [],
        newRewards: [reward.name],
      }),
    );
    dispatch(advanceDays(1));
  };

  return (
    <PortalComponent
      img={getPortalImg('curse')}
      rng={rng}
      ariaLabel={t('Accept Curse of {curseName} for {rewardName} reward', {
        curseName: t(curse.buff.name),
        rewardName: t(reward.displayName ?? reward.name),
      })}
      onClick={accept}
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
                  {curse.stacks}
                </Typography>
              </Box>
            }
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Avatar
              src={curse.buff.icon}
              sx={{ background: 'darkred', border: '1px outset gold' }}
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
            {parseTooltipLine(
              t('Curse of {name}', {
                name: t(curse.buff.displayName ?? curse.buff.name),
              }),
            )}
          </Typography>
        </>
      }
      header={
        <>
          <Box
            sx={{
              position: 'relative',
              alignSelf: 'center',
            }}
          >
            <Avatar src={stepReward} />
            <Avatar
              src={getFullItem(reward.rewards[0].item)?.icon}
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '20px',
                height: '20px',
              }}
            />
          </Box>
          <Typography
            sx={{
              color: 'white',
              textAlign: 'center',
              alignSelf: 'center',
              ml: 1,
            }}
          >
            {parseTooltipLine(t(reward.displayName ?? reward.name))}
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
                'Enemies gain <num>{stacks}</num> [[{stacks} | 1 : stack | stacks]] of <name>Curse of {name}</name>.',
                {
                  stacks: curse.stacks,
                  name: t(curse.buff.displayName ?? curse.buff.name),
                },
              ),
            )}
          </TooltipLine>
          <TooltipLine>
            {parseTooltipLine(
              t('A <name>{name}</name> is added to the final rewards.', {
                name: t(reward.displayName ?? reward.name),
              }),
            )}
          </TooltipLine>
          <BuffTooltip
            buff={{
              ...curse.buff,
              displayName: t('Curse of {name}', {
                name: t(curse.buff.displayName ?? curse.buff.name),
              }),
              colour: 'darkred',
              stacks: curse.stacks,
            }}
            isAux
            entity={curseEntity}
          />
        </Box>
      }
    />
  );
};
