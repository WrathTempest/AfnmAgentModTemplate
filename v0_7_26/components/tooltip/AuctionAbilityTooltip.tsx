import { getActivityMasteryTooltipString } from '../../util/getActivityMasteryTooltipString';
import {
  activityMasteries,
  masteredAuctionAbility,
} from '../../util/activityMastery';
import { Stars } from '@mui/icons-material';
import { Avatar, Box, Typography, useTheme } from '@mui/material';
import { auctionResourceMap } from '../../data/auction/auctionResources';
import { BuildResourceAbilityEffect } from '../../types/auction';
import { getCharisma } from '../../util/getCharisma';
import { getCharismaDiscount } from '../../util/getCharismaDiscount';
import { AuctionResourceTooltip } from './AuctionResourceTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import { getAuctionAbilityTooltipString } from '../../util/getAuctionAbilityTooltipString';
import type { AuctionAbilityTooltipProps } from '../../types/components';

export const AuctionAbilityTooltip: React.FC<AuctionAbilityTooltipProps> = (props) => {
  const theme = useTheme();
  const fullCha = getCharisma(props.player, props.breakthrough);
  const discountMult = 1 + (getCharismaDiscount(fullCha, props.player.realm) - 1) * -1;

  const masteries = activityMasteries(props.player, props.ability);
  const tooltipString = getAuctionAbilityTooltipString(
    masteredAuctionAbility(props.ability, masteries),
    {
      discountMult,
    },
  );

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              mb: 1,
            }}
          >
            <Avatar
              sx={{
                width: '48px',
                height: '48px',
                mr: 1,
                border: '1px outset gold',
                background: 'rgb(50,50,50)',
              }}
              src={props.ability.icon}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t(props.ability.name)}
            </Typography>
          </Box>

          <TooltipLine
            sx={{
              my: 1,
            }}
          >
            {parseTooltipLine(
              props.ability.resourceCost
                ? t(
                    'Cost: <num>{cost}</num> <name>Bid Power</name> and <num>{resourceAmount}</num> <name>{resourceName}</name>',
                    {
                      cost: props.ability.cost,
                      resourceAmount: props.ability.resourceCost.amount,
                      resourceName: t(props.ability.resourceCost.name),
                    },
                  )
                : t('Cost: <num>{cost}</num> <name>Bid Power</name>', {
                    cost: props.ability.cost,
                  }),
            )}
          </TooltipLine>

          <TooltipLine>{parseTooltipLine(tooltipString)}</TooltipLine>
          {masteries.map((m, i) => (
            <TooltipLine key={i}>
              {parseTooltipLine(getActivityMasteryTooltipString(m, props.ability))}
            </TooltipLine>
          ))}

          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography>{t('Auction Ability')}</Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      <GameTooltipBox isAux>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Stars
              sx={{
                color: 'gold',
                strokeWidth: '1px',
                alignSelf: 'center',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
                ml: 1,
              }}
            >
              {t('Bid Power')}
            </Typography>
          </Box>
          <TooltipLine>{parseTooltipLine(t('Gain <num>1</num> per bid you make.'))}</TooltipLine>
          <TooltipLine>
            {parseTooltipLine(t('Gain <num>5</num> when winning an item.'))}
          </TooltipLine>
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography>{t('Auction Ability')}</Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {props.ability.resourceCost && (
        <AuctionResourceTooltip
          aux
          resource={auctionResourceMap[props.ability.resourceCost.name]}
        />
      )}
      {props.ability.effects
        .filter((e) => e.kind === 'resource')
        .map((e) => (
          <AuctionResourceTooltip
            aux
            resource={auctionResourceMap[(e as BuildResourceAbilityEffect).resource]}
          />
        ))}
    </>
  );
};
