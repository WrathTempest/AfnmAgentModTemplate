import { ReactNode } from 'react';
import { Buff, rarityToName, realmToName, realmToTier } from '../../types';
import type { Translatable } from '../../types/translatable';
import { insertNumericPlaceholders, t, isTranslatable } from '../../util/translation';
import { BuffTooltip } from './BuffTooltip';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { TooltipLine } from './TooltipLine';
import { describeTechniqueEffects } from './describeTechniqueEffects';
import { GameTooltipBox } from './GameTooltipBox';
import { Box, Typography } from '@mui/material';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import {
  parseTooltipLine,
  extractNumericPlaceholders,
  finalizeTooltip,
} from './tooltipUtils';
import type { CombatConsumableTooltipProps } from '../../types/components';

export const CombatConsumableTooltip: React.FC<CombatConsumableTooltipProps> = ({
  consumable,
  entity,
  isAux,
  alreadyCreated = new Set<string>(),
}) => {
  const aux: ReactNode[] = [];

  const addBuff = (buff: Buff, onTarget: boolean) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      aux.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={{
            ...buff,
            applicationEntity: onTarget ? entity : undefined,
          }}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const effects: ReactNode[] = [];

  const variables = getVariablesFromEntity(entity, undefined).asRecord();

  // Preserve variables from TranslatableString for later substitution
  let tooltipVariables: Record<string, Translatable | number> | undefined;
  if (consumable.tooltip && isTranslatable(consumable.tooltip)) {
    tooltipVariables = consumable.tooltip.variables;
  }

  // Get the substituted tooltip (not yet translated)
  // Pass raw template WITHOUT translation - translation happens after substitution
  const effectsTooltip = describeTechniqueEffects(
    consumable.tooltip,
    consumable.effects,
    [],
    entity,
    addBuff,
    variables,
    aux,
    alreadyCreated,
  );
  // Apply proper translation pipeline: extract numbers → translate → reinsert → finalize
  const { template: numberTemplate, values: numberValues } =
    extractNumericPlaceholders(effectsTooltip);
  const translated = t(numberTemplate, tooltipVariables);
  const reinserted = insertNumericPlaceholders(translated, numberValues);
  const finalized = finalizeTooltip(reinserted);

  effects.push(<TooltipLine>{parseTooltipLine(finalized)}</TooltipLine>);

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column"
          }}>
          <Box sx={{
            display: "flex"
          }}>
            <Typography>
              {t(`${realmToName[consumable.realm]} (${realmToTier[consumable.realm]})`)}
            </Typography>
          </Box>
          <ItemHeaderComponent item={consumable} />
          {effects}
          <Box sx={{
            display: "flex"
          }}>
            <Typography>{t(rarityToName[consumable.rarity], {}, 'rarity')}</Typography>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography sx={{
              ml: 1
            }}>{t('Combat Item')}</Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
