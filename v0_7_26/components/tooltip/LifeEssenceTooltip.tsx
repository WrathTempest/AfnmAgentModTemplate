import { Box, Divider, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TechniqueTooltip } from './TechniqueTooltip';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import type { LifeEssenceTooltipProps } from '../../types/components';

export const LifeEssenceTooltip: React.FC<LifeEssenceTooltipProps> = ({
  item,
  entity,
  isAux,
  alreadyCreated = new Set<string>(),
}) => {
  const aux: ReactNode[] = [];

  // Add buffs and techniques from each threshold
  for (const threshold of item.thresholds) {
    // Add buffs
    for (const buff of threshold.buffs) {
      if (!alreadyCreated.has(buff.name)) {
        alreadyCreated.add(buff.name);
        aux.push(
          <BuffTooltip
            key={'buff' + buff.name}
            buff={buff}
            entity={entity}
            alreadyCreated={alreadyCreated}
            isAux
          />,
        );
      }
    }

    // Add techniques
    for (const technique of threshold.techniques) {
      if (!alreadyCreated.has(technique.name)) {
        alreadyCreated.add(technique.name);
        aux.push(
          <TechniqueTooltip
            key={'technique' + technique.name}
            technique={technique}
            entity={entity}
            opponent={undefined}
            isAux
          />,
        );
      }
    }
  }

  return (
    <>
      <GameTooltipBox isAux={isAux}>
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
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
          </Box>
          <ItemHeaderComponent item={item} />

          <Divider sx={{ my: 1 }} />

          {/* Thresholds */}
          {item.thresholds.map((threshold, index) => (
            <Box
              key={index}
              sx={{
                mb: index < item.thresholds.length - 1 ? 2 : 0,
              }}
            >
              <Typography
                sx={{
                  fontSize: '120%',
                  fontWeight: 600,
                }}
              >
                {parseTooltipLine(t('Threshold <num>{level}</num>', { level: threshold.level }))}
              </Typography>

              {threshold.buffs.length > 0 && (
                <>
                  <TooltipLine
                    sx={{
                      ml: 1,
                      mt: 0.5,
                    }}
                  >
                    {t('Passive Effects:')}
                  </TooltipLine>
                  {threshold.buffs.map((buff, buffIndex) => (
                    <TooltipLine
                      key={buffIndex}
                      sx={{
                        ml: 2,
                      }}
                    >
                      {parseTooltipLine(
                        t('<name>{name}</name>', { name: t(buff.displayName ?? buff.name) }),
                      )}
                    </TooltipLine>
                  ))}
                </>
              )}

              {threshold.techniques.length > 0 && (
                <>
                  <TooltipLine
                    sx={{
                      ml: 1,
                      mt: 0.5,
                    }}
                  >
                    {t('Techniques:')}
                  </TooltipLine>
                  {threshold.techniques.map((technique, techIndex) => (
                    <TooltipLine
                      key={techIndex}
                      sx={{
                        ml: 2,
                      }}
                    >
                      {parseTooltipLine(
                        t('<name>{name}</name>', { name: technique.displayName ?? technique.name }),
                      )}
                    </TooltipLine>
                  ))}
                </>
              )}
            </Box>
          ))}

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
              {t('Life Essence', undefined, 'itemKind')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>

      {aux}
    </>
  );
};
