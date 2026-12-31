import { Box } from '@mui/material';
import { parseTooltipLine } from './tooltipUtils';
import React, { ReactNode } from 'react';
import { Buff } from '../../types/buff';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { getMasteryTooltipString } from '../../util/getMasteryTooltipString';
import { PowerBuckets, calculatePower } from '../../util/calculatePower';
import { getTypeValueFromVariables } from '../../util/getTypeValueFromVariables';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import type { TechniqueMasteryTooltipProps } from '../../types/components';

export const TechniqueMasteryTooltip: React.FC<TechniqueMasteryTooltipProps> = ({
  mastery,
  technique,
  entity,
}) => {
  const alreadyCreated = new Set<string>();

  const variables = getVariablesFromEntity(entity).asRecord();
  variables.converted = 1;

  const techniqueTypes = getTechniqueTypes(technique);

  const powerBuckets: PowerBuckets = {
    basePower: entity.stats.power,
    enhancement: technique.enhancement ?? 0,
    buffPower: variables.power - entity.stats.power,
    affinityMult: getTypeValueFromVariables(variables, 'Affinity', techniqueTypes, technique.noneType),
    boostMult: getTypeValueFromVariables(variables, 'Boost', techniqueTypes, technique.noneType),
    masteryMult: 0,
  };

  if (technique.mastery) {
    for (const mastery of technique.mastery) {
      if (mastery.kind === 'power' && !mastery.condition) {
        powerBuckets.masteryMult += mastery.percentage / 100;
      }
    }
  }
  variables.power = calculatePower(powerBuckets);

  const buffs: ReactNode[] = [];
  const addBuff = (buff: Buff, onTarget: boolean) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      buffs.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={{
            ...buff,
            enhancement: technique.enhancement,
            applicationEntity: onTarget ? entity : undefined,
          }}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <TooltipLine>
            {parseTooltipLine(
              getMasteryTooltipString(mastery, {
                entity,
                addBuff,
                variables,
                parentTechnique: technique,
              }),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
