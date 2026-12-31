import { Box, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { Buff } from '../../types/buff';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import type { Translatable } from '../../types/translatable';
import {
  t,
  isTranslatable,
  getRawTemplate,
  insertNumericPlaceholders,
} from '../../util/translation';

import { BuffTooltip } from './BuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { describeTechniqueEffects } from './describeTechniqueEffects';
import { parseTooltipLine, extractNumericPlaceholders, finalizeTooltip } from './tooltipUtils';
import type { ConcoctionTooltipProps } from '../../types/components';

export const ConcoctionTooltip: React.FC<ConcoctionTooltipProps> = ({
  concoction,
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
  if (concoction.tooltip && isTranslatable(concoction.tooltip)) {
    tooltipVariables = concoction.tooltip.variables;
  }

  // Get the substituted tooltip (not yet translated)
  const effectsTooltip = describeTechniqueEffects(
    concoction.tooltip ? getRawTemplate(concoction.tooltip) : undefined,
    concoction.effects,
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
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>
              {t(`${realmToName[concoction.realm]} (${realmToTier[concoction.realm]})`)}
            </Typography>
          </Box>
          <ItemHeaderComponent item={concoction} />
          {effects}
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(rarityToName[concoction.rarity], {}, 'rarity')}</Typography>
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
              {t('Concoction', undefined, 'itemKind')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
