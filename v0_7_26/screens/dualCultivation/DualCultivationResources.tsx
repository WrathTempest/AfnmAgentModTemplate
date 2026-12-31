import React from 'react';
import { Box, Avatar, Badge, Typography } from '@mui/material';
import energyIcon from '../../assets/techniques/mastery/pool.png';
import satisfactionIcon from '../../assets/techniques/mastery/intensity.png';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getIntimateMasteryBuffTooltipString } from '../../util/getActivityMasteryTooltipString';
import { IntimateMasteryBuff, IntimateResource } from '../../types/dualCultivation';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { IntimateResourceTooltip } from '../../components/tooltip/IntimateResourceTooltip';
import { dualCultivationResourceInfo } from '../../data/dualCultivation/resources';

interface DualCultivationResourcesProps {
  resources: Record<IntimateResource, number>;
  masteryBuffs?: IntimateMasteryBuff[];
  resourceRef: React.RefObject<HTMLElement | undefined>;
}

export const DualCultivationResources: React.FC<DualCultivationResourcesProps> = ({
  resources,
  masteryBuffs,
  resourceRef,
}) => {
  return (
    <Box
      ref={resourceRef}
      sx={{
        mt: 2,
        minHeight: '50px',
        display: 'flex',
        mx: 13,
      }}
    >
      {(Object.keys(resources) as IntimateResource[]).map((resource) => {
        const value = resources[resource];
        const info = dualCultivationResourceInfo[resource];

        if (value === 0) {
          return null;
        }

        return (
          <GameTooltip
            key={resource}
            provider={() => <IntimateResourceTooltip resource={resource} value={value} />}
          >
            <Badge
              badgeContent={
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    width: '24px',
                    height: '24px',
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
                    }}
                  >
                    {value}
                  </Typography>
                </Box>
              }
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
              <Avatar
                sx={{
                  width: '48px',
                  height: '48px',
                  mr: '3px',
                  border: '1px outset gold',
                  background: 'rgb(50,50,50)',
                }}
                src={info.icon}
              />
            </Badge>
          </GameTooltip>
        );
      })}
      {masteryBuffs?.map((buff) => (
        <GameTooltip
          key={buff.stat + buff.duration}
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(getIntimateMasteryBuffTooltipString(buff))}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Badge
            badgeContent={buff.turns}
            color="primary"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Avatar
              src={buff.stat === 'energyCost' ? energyIcon : satisfactionIcon}
              sx={{
                width: 48,
                height: 48,
                mr: 1,
                border: '1px outset gold',
                background: 'rgb(50,50,50)',
              }}
            />
          </Badge>
        </GameTooltip>
      ))}
    </Box>
  );
};
