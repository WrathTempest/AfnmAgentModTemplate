import { Avatar, Badge, Box, Typography, useTheme } from '@mui/material';
import React, { ReactNode } from 'react';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { Buff } from '../../types/buff';
import { BuffTooltip } from './BuffTooltip';
import { Diamond } from '@mui/icons-material';
import { getIconStroke } from '../../util/getIconStroke';
import type { QiDensityFormationTooltipProps } from '../../types/components';

export const QiDensityFormationTooltip: React.FC<QiDensityFormationTooltipProps> = ({
  item,
  equipped,
  entity,
  isSecondary,
  alreadyCreated,
}) => {
  const theme = useTheme();
  let secondary: ReactNode = null;
  if (equipped && equipped !== item) {
    secondary = (
      <QiDensityFormationTooltip
        item={equipped}
        equipped={undefined}
        entity={entity}
        isSecondary
        alreadyCreated={alreadyCreated}
      />
    );
  }

  const buffs: ReactNode[] = [];

  const addBuff = (buff: Buff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      buffs.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={{ ...buff, buffType: 'House' }}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const statLines: ReactNode[] = [];
  statLines.push(
    <TooltipLine>
      {parseTooltipLine(t('Meditation Qi per day: <num>+{value}</num>', { value: item.qi }))}
    </TooltipLine>,
  );
  statLines.push(
    <Box
      sx={{
        display: 'flex',
      }}
    >
      <TooltipLine>
        {parseTooltipLine(
          t('Meditation spirit stone cost per day: <num>{value}</num>', {
            value: item.moneyCost,
          }),
        )}
      </TooltipLine>
      <Diamond
        sx={{
          ml: 0.5,
          mr: 1,
          color: 'gold',
          strokeWidth: '1px',
          alignSelf: 'center',
          width: '18px',
          height: '18px',
        }}
        style={{
          stroke: getIconStroke(theme),
        }}
      />
    </Box>,
  );

  if (item.buffs.length > 0) {
    item.buffs.forEach(addBuff);
    statLines.push(
      <Box
        sx={{
          display: 'flex',
          gap: '10px',
        }}
      >
        <TooltipLine>{parseTooltipLine(t('For each day meditating gain:'))}</TooltipLine>
        {item.buffs.map((e) => (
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
                  width: '16px',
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
        ))}
      </Box>,
    );
  }

  return (
    <>
      <GameTooltipBox isSecondary={isSecondary}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />{' '}
            {isSecondary && <Typography>{t('Set')}</Typography>}
          </Box>
          <ItemHeaderComponent item={item} />
          {statLines}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('Qi Density Formation')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {secondary}
      {buffs}
    </>
  );
};
