import { Box, Typography, useTheme } from '@mui/material';
import { ReactNode } from 'react';
import { getCraftingVariables } from '../../util/craftingUtils';
import { getEffectivePillToxicity } from '../../util/getEffectivePillToxicity';
import { CraftingBuff, rarityToName, realmToName, realmToTier } from '../../types';
import { getAmountColor } from './colours';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import { defaultRecipeStats, defaultProgressState } from './defaultCraftingState';
import { describeCraftingTechniqueEffects } from './describeCraftingTechniqueEffects';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { insertNumericPlaceholders, t } from '../../util/translation';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine, extractNumericPlaceholders, finalizeTooltip } from './tooltipUtils';
import type { CraftingReagentTooltipProps } from '../../types/components';
import { getToxicityMultiplier } from '../../util/getResistance';

export const CraftingReagentTooltip: React.FC<CraftingReagentTooltipProps> = ({
  item,
  craftingEntity,
  isAux,
  alreadyCreated = new Set<string>(),
}) => {
  const theme = useTheme();
  const aux: ReactNode[] = [];

  const addCraftingBuff = (buff: CraftingBuff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      aux.push(
        <CraftingBuffTooltip
          buff={buff}
          entity={craftingEntity}
          recipe={defaultRecipeStats}
          progressState={defaultProgressState}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const effects: ReactNode[] = [];

  const toxMultiplier = getToxicityMultiplier(
    getCraftingVariables(craftingEntity, defaultRecipeStats, defaultProgressState).resistance,
  );
  const variables = getCraftingVariables(craftingEntity, defaultRecipeStats, defaultProgressState);

  // Get the substituted tooltip (not yet translated)
  const effectsTooltip = describeCraftingTechniqueEffects(
    item.tooltip ? t(item.tooltip) : undefined,
    item.effects,
    addCraftingBuff,
    variables,
  );
  // Apply proper translation pipeline: extract numbers â†’ translate â†’ reinsert â†’ finalize
  const { template: numberTemplate, values: numberValues } =
    extractNumericPlaceholders(effectsTooltip);
  const translated = t(numberTemplate);
  const reinserted = insertNumericPlaceholders(translated, numberValues);
  const finalized = finalizeTooltip(reinserted);

  effects.push(<TooltipLine>{parseTooltipLine(finalized)}</TooltipLine>);

  aux.push(
    <GameTooltipBox isAux>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          sx={{
            fontSize: '200%',
            fontWeight: 600,
          }}
        >
          {t('Reagent', undefined, 'itemKind')}
        </Typography>
        <TooltipLine>
          {parseTooltipLine(
            t(
              'A <name>Reagent</name> can only be used before the <name>first</name> action of a craft.',
            ),
          )}
        </TooltipLine>
      </Box>
    </GameTooltipBox>,
  );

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
          {item.maximumRecipeRealm ? (
            <TooltipLine>{t('Only improves recipes of this realm or lower.')}</TooltipLine>
          ) : null}
          {item.toxicity ? (
            <TooltipLine
              sx={{
                my: 1,
                mx: 2,
              }}
            >
              {t('Toxicity', {}, 'stat')}{' '}
              <span style={{ color: getAmountColor(theme) }}>
                {Math.max(
                  1,
                  Math.ceil(getEffectivePillToxicity(item, craftingEntity.realm, toxMultiplier)),
                )}
              </span>
            </TooltipLine>
          ) : null}
          {effects}
          <Box
            sx={{
              display: 'flex',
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
              {t('Reagent', undefined, 'itemKind')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
