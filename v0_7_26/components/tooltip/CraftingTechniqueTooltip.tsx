import { Avatar, Box, Divider, Typography, useTheme } from '@mui/material';
import { WaterDrop } from '@mui/icons-material';
import React, { ReactNode, useContext } from 'react';
import { getIconStroke } from '../../util/getIconStroke';
import { getCraftingVariables } from '../../util/craftingUtils';
import { CraftingBuff } from '../../types/craftingBuff';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { asAmount, parseTooltipLine } from './tooltipUtils';
import { t } from '../../util/translation';
import {
  getCraftingTechniqueCostLine,
  getTechniqueRequirementAtLeastLine,
} from '../../util/getTechniqueReqCostLines';
import { getActionCost } from '../../util/getActionCost';
import { rarityToColour, rarityToTier } from '../../types/rarity';
import { getCraftingMasteryTooltipString } from '../../util/getCraftingMasteryTooltipString';
import {
  craftingConditionToName,
  craftingTechniqueTypeToBg,
  craftingTechniqueTypeToName,
} from '../../types/crafting';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { getCraftingTechniqueTooltipString } from '../../util/getCraftingTechniqueTooltipString';
import { getFullItem } from '../../util/getFullItem';
import type { CraftingTechniqueTooltipProps } from '../../types/components';

export const CraftingTechniqueTooltip: React.FC<CraftingTechniqueTooltipProps> = ({
  technique,
  entity,
  recipe,
  progressState,
  alreadyCreated = new Set(),
  isAux,
  minimal,
}) => {
  const keyState = useContext(KeyStateContext);
  const theme = useTheme();
  const variables = getCraftingVariables(entity, recipe, progressState);

  if (technique.mastery) {
    for (const mastery of technique.mastery) {
      if (mastery.kind === 'control' && !mastery.condition) {
        variables.control *= 1 + mastery.percentage / 100;
      } else if (mastery.kind === 'intensity' && !mastery.condition) {
        variables.intensity *= 1 + mastery.percentage / 100;
      }
    }
  }

  const attunement = entity.attunements?.find((entry) => entry.technique === technique.name);
  const attunementMastery = attunement
    ? technique.upgradeMasteries?.[attunement.mastery]?.incandescent
    : undefined;

  const buffs: ReactNode[] = [];

  const addBuff = (buff: CraftingBuff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      buffs.push(
        <CraftingBuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          entity={entity}
          recipe={recipe}
          progressState={progressState}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const requirement: ReactNode[] = [];
  if (technique.conditionRequirement) {
    requirement.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(
          t('Requires: Condition <name>{name}</name>', {
            name: t(
              craftingConditionToName[technique.conditionRequirement],
              {},
              'craftingCondition',
            ),
          }),
        )}
      </TooltipLine>,
    );
  }

  if (technique.buffRequirement) {
    addBuff(technique.buffRequirement.buff);

    requirement.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(
          getTechniqueRequirementAtLeastLine(
            technique.buffRequirement.amount,
            technique.buffRequirement.buff.name,
          ),
        )}
      </TooltipLine>,
    );
  }

  if (technique.firstActionOnly) {
    requirement.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(t('Requires: The first action of the craft'))}
      </TooltipLine>,
    );
  }

  if (technique.minStability !== undefined) {
    requirement.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(
          t('Requires: Stability above <num>{value}</num>', {
            value: technique.minStability,
          }),
        )}
      </TooltipLine>,
    );
  }

  const cost: ReactNode[] = [];

  if (technique.dropletCost) {
    cost.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(
          t('Droplet Cost: <num>{value}</num>', {
            value: technique.dropletCost,
          }),
        )}
        <WaterDrop
          sx={{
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
      </TooltipLine>,
    );
  }

  if (technique.toxicityCost) {
    cost.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(
          t('Toxicity Cost: {value}', {
            value: asAmount(technique.toxicityCost),
          }),
        )}
      </TooltipLine>,
    );
  }

  const conditionEffects = recipe.conditionType.conditionEffects[progressState.condition].effects;

  // Priced through getActionCost, the same helper the action button and the
  // engine use, so the tooltip always states what will actually be spent.
  const { poolCost, stabilityCost } = getActionCost(technique, entity, recipe, progressState);

  if (poolCost > 0) {
    cost.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(t('Qi Pool Cost: {value}', { value: asAmount(poolCost) }))}
      </TooltipLine>,
    );
  }

  if (stabilityCost > 0) {
    cost.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(t('Stability Cost: {value}', { value: asAmount(stabilityCost) }))}
      </TooltipLine>,
    );
  }

  if (technique.buffCost) {
    addBuff(technique.buffCost.buff);

    cost.push(
      <TooltipLine
        sx={{
          mx: 2,
        }}
      >
        {parseTooltipLine(
          getCraftingTechniqueCostLine(technique.buffCost.amount, technique.buffCost.buff.name),
        )}
      </TooltipLine>,
    );
  }

  const effects: ReactNode[] = [];

  const effectsTooltip = getCraftingTechniqueTooltipString(technique, {
    variables,
    addBuff,
  });

  effects.push(<TooltipLine>{parseTooltipLine(effectsTooltip)}</TooltipLine>);

  if (technique.noMaxStabilityLoss) {
    let check = false;
    for (const effect of technique.effects) {
      if (effect.kind == 'maxStability' && effect.amount.value < 0) {
        check = true;
      }
    }

    if (technique.maxStabilityLossTooltip) {
      effects.push(
        <TooltipLine>{parseTooltipLine(t(technique.maxStabilityLossTooltip))}</TooltipLine>,
      );
    } else if (check) {
      effects.push(
        <TooltipLine>{t('This action does not otherwise reduce maximum stability.')}</TooltipLine>,
      );
    } else {
      effects.push(
        <TooltipLine>{t('This action does not reduce maximum stability.')}</TooltipLine>,
      );
    }
  }

  if (technique.mastery) {
    effects.push(
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          mt: 2,
        }}
      >
        <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
        <Typography
          sx={{
            mx: 2,
          }}
        >
          {t('Mastery')}
        </Typography>
        <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
      </Box>,
    );
    if (minimal && !keyState.keyDown.Control) {
      effects.push(
        <i>
          {t('Masteries{buffs} hidden. Hold Ctrl to view.', {
            buffs: buffs.length > 0 ? t(' and buffs') : '',
          })}
        </i>,
      );
    } else {
      for (const mastery of technique.mastery) {
        effects.push(
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography
              style={{
                color: rarityToColour[mastery.rarity!],
              }}
              sx={{
                fontWeight: 600,
                alignSelf: 'center',
                width: '20px',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {rarityToTier[mastery.rarity!]}
            </Typography>
            <TooltipLine>
              {parseTooltipLine(
                getCraftingMasteryTooltipString(mastery, {
                  addBuff,
                  variables,
                }),
              )}
            </TooltipLine>
          </Box>,
        );
      }
      effects.push(
        <Box
          sx={{
            mt: 2,
          }}
        />,
      );
    }
  } else if (minimal && buffs.length > 0 && !keyState.keyDown.Control) {
    effects.push(<i>{t('Buffs hidden. Hold Ctrl to view.')}</i>);
  }

  if (attunementMastery?.kind === 'upgrade') {
    const source = entity.attunementSources?.[technique.name];
    const sourceItem = source ? getFullItem(source) : undefined;
    effects.push(
      <Box key="attunement" sx={{ mt: 1 }}>
        <Divider sx={{ mb: 1 }} />
        {sourceItem && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Avatar
              src={sourceItem.icon}
              alt=""
              variant="square"
              sx={{ width: 28, height: 28, '& img': { objectFit: 'contain' } }}
            />
            <Typography
              sx={{ fontWeight: 600 }}
              style={{ color: rarityToColour[sourceItem.rarity] }}
            >
              {t(sourceItem.displayName ?? sourceItem.name)}
            </Typography>
          </Box>
        )}
        <TooltipLine>
          {parseTooltipLine(getCraftingMasteryTooltipString(attunementMastery, { variables }))}
        </TooltipLine>
      </Box>,
    );
  }

  let baseSuccess = technique.successChance + (variables.successChanceBonus || 0);
  conditionEffects.forEach((e) => {
    if (e.kind === 'chance') {
      baseSuccess += e.bonus;
    }
  });
  const success = Math.floor(baseSuccess * 100);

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
            <Avatar
              sx={{
                width: '48px',
                height: '48px',
                mr: 1,
                border: '1px outset gold',
              }}
              src={technique.icon}
              style={{
                background: craftingTechniqueTypeToBg[technique.type],
              }}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t(technique.displayName ?? technique.name)}
            </Typography>
          </Box>
          {success < 100 && (
            <TooltipLine
              sx={{
                mx: 2,
              }}
            >
              {parseTooltipLine(t('Success chance: <num>{value}%</num>', { value: success }))}
            </TooltipLine>
          )}
          {technique.cooldown > 0 &&
            (technique.cooldown >= 99 ? (
              <TooltipLine
                sx={{
                  mx: 2,
                }}
              >
                {t('Once per craft')}
              </TooltipLine>
            ) : (
              <TooltipLine
                sx={{
                  mx: 2,
                }}
              >
                {parseTooltipLine(
                  t('Cooldown: {value}', {
                    value: asAmount(technique.cooldown),
                  }),
                )}
              </TooltipLine>
            ))}
          {requirement}
          {cost}
          {effects}
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>
              {t(craftingTechniqueTypeToName[technique.type], {}, 'craftingTechniqueType')}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography>{t('Crafting Action')}</Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
