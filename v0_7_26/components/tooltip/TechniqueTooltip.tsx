import { getNeutralTechniqueLabel } from '../../util/getNeutralTechniqueLabel';
import { Avatar, Box, Divider, Typography, useTheme } from '@mui/material';
import React, { ReactNode } from 'react';
import { Buff } from '../../types/buff';
import { elementToName } from '../../types/element';
import { rarityToColour, rarityToTier } from '../../types/rarity';
import {
  stanceRestrictionToName,
  techniquePriorities,
  type Technique,
} from '../../types/technique';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import {
  getRawTemplate,
  insertNumericPlaceholders,
  isTranslatable,
  t,
} from '../../util/translation';
import {
  getTechniqueCostLine,
  getTechniqueRequirementAtLeastLine,
  getTechniqueRequirementNoMoreThanLine,
  getTechniqueRequirementExactlyLine,
  getTechniqueRequirementNoneLine,
  getTechniqueItemCostLine,
} from '../../util/getTechniqueReqCostLines';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { getMasteryTooltipString } from '../../util/getMasteryTooltipString';
import {
  applyTechniqueDiff,
  asAmount,
  extractNumericPlaceholders,
  finalizeTooltip,
  findReferencedBuffOnTechnique,
  parseTooltipLine,
} from './tooltipUtils';
import { describeTechniqueCondition } from './describeTechniqueCondition';
import {
  describeTechniqueEffects,
  evaluateTechniqueEffectPolarities,
  evaluateTechniqueEffectValues,
} from './describeTechniqueEffects';
import { WaterDrop } from '@mui/icons-material';
import { PowerBuckets, calculatePower } from '../../util/calculatePower';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import { getTechniquePriority } from '../../util/getTechniquePriority';
import { getTechniqueMaxInstances } from '../../util/getTechniqueMaxInstances';
import { getIconStroke } from '../../util/getIconStroke';
import {
  getTechniqueTemplateString,
  getTechniqueTooltipString,
} from '../../util/getTechniqueTooltipString';
import { getFullItem } from '../../util/getFullItem';
import { getTypeValueFromVariables } from '../../util/getTypeValueFromVariables';
import { getTechniqueTypes, isOriginTechnique } from '../../util/techniqueTypes';
import type { TechniqueTooltipProps } from '../../types/components';
import { evalExpNoFloor } from '../../util/evalExpNoFloor';
import { getToxicityMultiplier } from '../../util/getResistance';
import { getTechniqueDropletCost } from '../../util/getTechniqueDropletCost';
import { applyTechniqueAttunements } from '../../util/techniqueFromKnown';
import { getAttunementMastery } from '../../util/attunements';
import { shouldHideEffectAuxTooltip } from './renderCombatStats';

export const TechniqueTooltip: React.FC<TechniqueTooltipProps> = ({
  technique,
  compareTechnique,
  entity,
  opponent,
  isAux,
}) => {
  const theme = useTheme();
  technique = applyTechniqueAttunements(technique, entity.attunements);
  if (compareTechnique) {
    compareTechnique = applyTechniqueAttunements(compareTechnique, entity.attunements);
  }
  const alreadyCreated = new Set<string>();

  if (!opponent) {
    opponent = { ...entity, stats: { ...entity.stats, defense: 0 } };
  }

  const variables = getVariablesFromEntity(entity, opponent).asRecord();
  variables.converted = 1;
  variables.hp = variables.maxhp;
  const dropletCost = getTechniqueDropletCost(technique, variables.dropletCostReduction);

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

  const comparisonVariables = compareTechnique
    ? {
        ...variables,
        power: calculatePower({
          ...powerBuckets,
          enhancement: compareTechnique.enhancement ?? 0,
        }),
      }
    : undefined;

  const diffEffectTooltip = (
    tooltip: string,
    targetEffects: Technique['effects'],
    baselineEffects: Technique['effects'],
    targetTechnique: Technique,
    baselineTechnique: Technique,
    targetVariables: Record<string, number>,
    baselineVariables: Record<string, number>,
    rawTemplate: string,
  ): string => {
    const diffableTooltip = tooltip.replace(
      /<span class="tooltip-num">([^<]*)<\/span>/g,
      '<num>$1</num>',
    );
    const targetValues = evaluateTechniqueEffectValues(
      targetEffects,
      { ...targetVariables },
      entity,
      targetTechnique,
    );
    const baselineValues = evaluateTechniqueEffectValues(
      baselineEffects,
      { ...baselineVariables },
      entity,
      baselineTechnique,
    );
    return applyTechniqueDiff(
      diffableTooltip,
      targetValues,
      baselineValues,
      rawTemplate,
      evaluateTechniqueEffectPolarities(targetEffects),
    );
  };

  const aux: ReactNode[] = [];
  if (technique.stanceRestriction) {
    switch (technique.stanceRestriction) {
      case 'opener':
        aux.push(
          <GameTooltipBox key="stanceRestriction" isAux>
            <TooltipLine>
              {parseTooltipLine(
                t('<name>{name}</name> techniques must be the first technique in a stance.', {
                  name: t(stanceRestrictionToName[technique.stanceRestriction]),
                }),
              )}
            </TooltipLine>
          </GameTooltipBox>,
        );
        break;
      case 'finisher':
        aux.push(
          <GameTooltipBox key="stanceRestriction" isAux>
            <TooltipLine>
              {parseTooltipLine(
                t('<name>{name}</name> techniques must be the last technique in a stance.', {
                  name: t(stanceRestrictionToName[technique.stanceRestriction]),
                }),
              )}
            </TooltipLine>
          </GameTooltipBox>,
        );
        break;
      default:
        aux.push(
          <GameTooltipBox key="stanceRestriction" isAux>
            <TooltipLine>
              {parseTooltipLine(
                t('Only <num>1</num> <name>{name}</name> technique is allowed in a stance.', {
                  name: t(stanceRestrictionToName[technique.stanceRestriction]),
                }),
              )}
            </TooltipLine>
          </GameTooltipBox>,
        );
        break;
    }
  }

  if (dropletCost) {
    aux.push(
      <GameTooltipBox key="dropletCost" isAux>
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
            <WaterDrop
              sx={{
                color: 'gold',
                strokeWidth: '1px',
                alignSelf: 'center',
                width: '30px',
                height: '30px',
                mr: 1,
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: '200%',
              }}
            >
              {t('Qi Droplets', {}, 'stat')}
            </Typography>
          </Box>
          <TooltipLine>
            {parseTooltipLine(
              t(
                '<name>Qi Droplets</name> can be gained by condensing in a <name>Condensation Chamber</name> in your home.<br/><br/>Half the <name>Qi Droplets</name> spent during combat will be regenerated after combat (rounding up), in addition to droplets granted by your <name>Droplet Regeneration</name>.',
              ),
            )}
          </TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  }

  const comparisonTechniques: Technique[] = compareTechnique
    ? [
        compareTechnique,
        ...(compareTechnique.triggeredEffects ?? []).map((triggered) => ({
          ...compareTechnique,
          effects: triggered.effects,
        })),
        ...(compareTechnique.mastery ?? []).flatMap((mastery) =>
          mastery.kind === 'effect'
            ? [{ ...compareTechnique, effects: mastery.effects }]
            : [],
        ),
      ]
    : [];

  const addBuff = (buff: Buff, onTarget: boolean) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      const otherBuff =
        comparisonTechniques
          .map((source) => findReferencedBuffOnTechnique(source, buff.name))
          .find((candidate): candidate is Buff => candidate !== undefined) ??
        compareTechnique?.costs?.find((cost) => cost.buff.name === buff.name)?.buff ??
        compareTechnique?.requirements?.find((requirement) => requirement.buff.name === buff.name)
          ?.buff ??
        compareTechnique?.childBuffs?.find((child) => child.buff.name === buff.name)?.buff;
      aux.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={{
            ...buff,
            enhancement: technique.enhancement,
            applicationEntity: onTarget ? entity : undefined,
          }}
          entity={onTarget ? (opponent ?? entity) : entity}
          alreadyCreated={alreadyCreated}
          isAux
          otherBuff={
            otherBuff
              ? {
                  ...otherBuff,
                  enhancement: compareTechnique?.enhancement,
                  applicationEntity: onTarget ? entity : undefined,
                }
              : undefined
          }
        />,
      );
    }
  };

  const effects: ReactNode[] = [];

  if (technique.costs) {
    for (const cost of technique.costs) {
      addBuff(cost.buff, false);
    }
  }

  if (technique.requirements) {
    for (const requirement of technique.requirements) {
      if (!shouldHideEffectAuxTooltip(requirement, variables)) {
        addBuff(requirement.buff, false);
      }
    }
  }

  const effectsTooltip = getTechniqueTooltipString(technique, {
    entity,
    addBuff,
    aux,
    alreadyCreated,
    variables,
  });

  const baseEffects = technique.effects.filter((effect) => !effect.isAdditionalTooltip);
  const displayedEffectsTooltip =
    compareTechnique && comparisonVariables
      ? diffEffectTooltip(
          effectsTooltip,
          baseEffects,
          compareTechnique.effects.filter((effect) => !effect.isAdditionalTooltip),
          technique,
          compareTechnique,
          variables,
          comparisonVariables,
          describeTechniqueEffects(
            technique.tooltip ? getRawTemplate(technique.tooltip) : undefined,
            baseEffects,
            technique.triggeredEffects ?? [],
            entity,
            () => {},
            { ...variables },
            [],
            new Set<string>(),
            technique,
            true,
          ),
        )
      : effectsTooltip;

  effects.push(
    <TooltipLine key="effects">{parseTooltipLine(displayedEffectsTooltip)}</TooltipLine>,
  );

  technique.childBuffs?.forEach((child) => {
    if (evalExpNoFloor(child.condition, variables)) {
      addBuff(child.buff, false);
    }
  });

  technique.childTooltips?.forEach((child, index) => {
    if (!evalExpNoFloor(child.condition, variables)) return;
    const childOptions = {
      entity,
      addBuff,
      aux,
      alreadyCreated,
      variables,
    };
    aux.push(
      <GameTooltipBox key={`childTooltip-${index}`} isAux>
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
            {child.image && (
              <Avatar
                sx={{
                  width: '48px',
                  height: '48px',
                  mr: 1,
                  alignSelf: 'center',
                  border: '1px outset gold',
                  background: 'rgb(50,50,50)',
                }}
                src={child.image}
              />
            )}
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {parseTooltipLine(
                getTechniqueTemplateString(technique, child.title, {
                  ...childOptions,
                  finalize: false,
                }),
              )}
            </Typography>
          </Box>
          <TooltipLine>
            {parseTooltipLine(getTechniqueTemplateString(technique, child.body, childOptions))}
          </TooltipLine>
        </Box>
      </GameTooltipBox>,
    );
  });

  if (technique.mastery) {
    effects.push(
      <Box
        key="masteryDivider"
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
    for (const [index, mastery] of technique.mastery.entries()) {
      const masteryTooltip = getMasteryTooltipString(mastery, {
        entity,
        addBuff,
        variables,
        parentTechnique: technique,
      });
      const comparedMastery = compareTechnique?.mastery?.[index];
      const displayedMasteryTooltip =
        compareTechnique &&
        comparisonVariables &&
        mastery.kind === 'effect' &&
        comparedMastery?.kind === 'effect'
          ? (() => {
              const masteryEffectsTooltip = describeTechniqueEffects(
                mastery.tooltip ? getRawTemplate(mastery.tooltip) : undefined,
                mastery.effects,
                [],
                entity,
                addBuff,
                { ...variables },
                aux,
                alreadyCreated,
                technique,
              );
              const masteryTooltipTemplate = mastery.tooltip
                ? masteryEffectsTooltip
                : `${mastery.condition ? `${describeTechniqueCondition(mastery.condition, addBuff)} ` : ''}${masteryEffectsTooltip}`;
              const capitalizedMasteryTooltip =
                masteryTooltipTemplate.substring(0, 1).toUpperCase() +
                masteryTooltipTemplate.substring(1);
              const { template, values } = extractNumericPlaceholders(capitalizedMasteryTooltip);
              const tooltipVariables =
                mastery.tooltip && isTranslatable(mastery.tooltip)
                  ? mastery.tooltip.variables
                  : undefined;
              const translatedTooltip = insertNumericPlaceholders(
                t(template, tooltipVariables),
                values,
              );
              const rawTemplate = describeTechniqueEffects(
                mastery.tooltip ? getRawTemplate(mastery.tooltip) : undefined,
                mastery.effects,
                [],
                entity,
                () => {},
                { ...variables },
                [],
                new Set<string>(),
                technique,
                true,
              );
              return finalizeTooltip(
                diffEffectTooltip(
                  translatedTooltip,
                  mastery.effects,
                  comparedMastery.effects,
                  technique,
                  compareTechnique,
                  variables,
                  comparisonVariables,
                  rawTemplate,
                ),
              );
            })()
          : masteryTooltip;
      effects.push(
        <Box
          key={`mastery-${index}`}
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
            {parseTooltipLine(displayedMasteryTooltip)}
          </TooltipLine>
        </Box>,
      );
    }
    effects.push(
      <Box
        key="masterySpacer"
        sx={{
          mt: 2,
        }}
      />,
    );
  }

  if (technique.appliedAttunements?.length) {
    const source = entity.attunementSources?.[technique.name];
    const sourceItem = source ? getFullItem(source) : undefined;
    effects.push(
      <Box key="attunements" sx={{ mt: 1 }}>
        <Divider sx={{ mb: 1 }} />
        {sourceItem && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Avatar src={sourceItem.icon} alt="" variant="square"
              sx={{ width: 28, height: 28, '& img': { objectFit: 'contain' } }} />
            <Typography sx={{ fontWeight: 600 }} style={{ color: rarityToColour[sourceItem.rarity] }}>
              {t(sourceItem.displayName ?? sourceItem.name)}
            </Typography>
          </Box>
        )}
        {technique.appliedAttunements.map((key, index) => {
          const mastery = getAttunementMastery(technique, key);
          return mastery ? (
            <TooltipLine key={index}>
              {parseTooltipLine(getMasteryTooltipString(mastery, { entity }))}
            </TooltipLine>
          ) : null;
        })}
      </Box>,
    );
  }

  const toxMultiplier = getToxicityMultiplier(variables.resistance);
  const toxicityCost = technique.toxicityCost
    ? Math.max(1, Math.floor(technique.toxicityCost * toxMultiplier))
    : 0;

  const getTechniqueTypeName = () => {
    if (isOriginTechnique(technique)) {
      return t('Origin');
    }
    const types = techniqueTypes
      .filter((e) => e !== 'none')
      .map((e) => t(elementToName[e], {}, 'element'));
    if (technique.noneType) types.push(getNeutralTechniqueLabel(technique.noneType));
    if (types.length > 0) return types.sort().join(' / ');
    return getNeutralTechniqueLabel();
  };

  const priority = getTechniquePriority(technique);
  const priorityColors = ['', '#8e24aa', '#1e88e5', '#00acc1', '#e65100', '#d32f2f'];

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
              mb: 1,
            }}
          >
            <Avatar
              sx={{
                width: '48px',
                height: '48px',
                mr: 1,
                alignSelf: 'center',
                border: '1px outset gold',
              }}
              src={technique.icon}
              style={{
                background: getTechniqueBackgroundGradient(technique),
              }}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t(technique.displayName ?? technique.name)}{' '}
              {technique.enhancement ? ' +' + technique.enhancement : ''}
            </Typography>
          </Box>
          {dropletCost > 0 && (
            <TooltipLine
              sx={{
                ml: 2,
                mb: 1,
              }}
            >
              {parseTooltipLine(t('Droplet Cost: <num>{value}</num>', { value: dropletCost }))}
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
            </TooltipLine>
          )}
          {technique.toxicityCost && (
            <TooltipLine
              sx={{
                ml: 2,
                mb: 1,
              }}
            >
              {parseTooltipLine(
                t('Grants: +{value} Toxicity', {
                  value: asAmount(toxicityCost),
                }),
              )}
            </TooltipLine>
          )}
          {technique.costs &&
            technique.costs.map((e, index) => (
              <TooltipLine
                key={`cost-${index}`}
                sx={{
                  ml: 2,
                  mb: 1,
                }}
              >
                {parseTooltipLine(
                  getTechniqueCostLine(e.amount, e.buff.displayName ?? e.buff.name),
                )}
              </TooltipLine>
            ))}
          {technique.requirements &&
            technique.requirements.map((e, index) => {
              const buffName = e.buff.displayName ?? e.buff.name;
              let requirementLine: string;
              if (e.mode === 'less') {
                requirementLine = getTechniqueRequirementNoMoreThanLine(e.amount, buffName);
              } else if (e.mode === 'equal') {
                requirementLine =
                  e.amount === 0
                    ? getTechniqueRequirementNoneLine(buffName)
                    : getTechniqueRequirementExactlyLine(e.amount, buffName);
              } else {
                requirementLine = getTechniqueRequirementAtLeastLine(e.amount, buffName);
              }
              return (
                <TooltipLine
                  key={`requirement-${index}`}
                  sx={{
                    ml: 2,
                    mb: 1,
                  }}
                >
                  {parseTooltipLine(requirementLine)}
                </TooltipLine>
              );
            })}
          {technique.itemCosts &&
            technique.itemCosts.map((itemCost, index) => {
              const item = getFullItem({ name: itemCost.itemName, stacks: 1 });
              return (
                <TooltipLine
                  key={`itemCost-${index}`}
                  sx={{
                    ml: 2,
                    mb: 1,
                  }}
                >
                  {parseTooltipLine(
                    getTechniqueItemCostLine(itemCost.amount, item.displayName ?? item.name),
                  )}
                </TooltipLine>
              );
            })}
          {effects}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{getTechniqueTypeName()}</Typography>
            <Typography sx={{ ml: 1, color: 'text.secondary', fontSize: '90%' }}>
              {'· '}
              {parseTooltipLine(
                t('Max <num>{max}</num>', {
                  max: getTechniqueMaxInstances(technique),
                }),
              )}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                fontWeight: 600,
                mr: 1,
                ml: 5,
              }}
              style={{
                color: priorityColors[priority],
              }}
            >
              {t('{priority} · {techniquePriorities_priority}', {
                priority: priority,
                techniquePriorities_priority: t(
                  techniquePriorities[priority],
                  {},
                  'techniquePriorities',
                ),
              })}
            </Typography>
            <Typography>
              {t('{conditional_value} Technique', {
                conditional_value: technique.stanceRestriction
                  ? t(stanceRestrictionToName[technique.stanceRestriction])
                  : '',
              })}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {aux}
    </>
  );
};
