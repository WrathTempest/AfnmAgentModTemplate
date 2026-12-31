import { Avatar, Box, Typography } from '@mui/material';
import { RestartAlt } from '@mui/icons-material';
import type { BattleArt, BattleArtType, BattleTarget } from '../../types/battleArt';
import type { BattleUnit } from '../../types/battle';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { asAmount, parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import {
  battlePreviewScope,
  battleTriggerLabels,
  describeBattleEffects,
  type BattleEffectDetail,
} from '../../battle/describeArt';
import {
  getBattleArtTooltipString,
  getBattleArtTargettingString,
  getBattleBuffTooltipDetail,
} from '../../battle/tooltipTemplates';
import { battleSchoolLabels } from '../../battle/content';
import { getBattleTargetting, getBattleTargetRange } from '../../battle/targetting';
import {
  roleLabels,
  roleSymbols,
  roleIconOutline,
  schoolColours,
  schoolBackgrounds,
} from '../../battle/renderer';
import { battleBuffMap } from '../../data/battleArts/battleBuffs';
import { evaluateScaling } from '../../util/evaluateScaling';
import { formatNumber } from '../../util/formatNumber';
import {
  getTechniqueCostLine,
  getTechniqueRequirementAtLeastLine,
} from '../../util/getTechniqueReqCostLines';
import { t } from '../../util/translation';
import { getBattleArtImage } from './battleArtImages';
import { battleArtSlotColours } from './battleArtFrames';

const typeLabels: Record<BattleArtType, string> = {
  martial: 'Martial Art',
  special: 'Special Art',
  utility: 'Utility Art',
  finisher: 'Finisher Art',
  lifesaving: 'Lifesaving Art',
};

export function BattleArtTooltip({ art, unit }: { art: BattleArt; unit: BattleUnit }) {
  const scope = battlePreviewScope(art, unit);
  const targetting = getBattleTargetting(art);
  const details = new Map<string, BattleEffectDetail>();
  const addDetail = (detail: BattleEffectDetail) => {
    if (!details.has(detail.name)) details.set(detail.name, detail);
  };
  const resourceName = (name: string) => {
    const resource = battleBuffMap[name];
    if (resource) {
      const related: BattleEffectDetail[] = [];
      addDetail(
        getBattleBuffTooltipDetail(resource, scope, {
          addDetail: (detail) => related.push(detail),
        }),
      );
      related.forEach(addDetail);
    }
    return resource?.displayName ?? name;
  };
  const holderLine = (line: string, target?: BattleTarget) =>
    target && target !== 'self' ? t('{line} on the target', { line }) : line;
  const paidByCaster = (target?: BattleTarget) =>
    !target || target === 'self' || targetting.target === 'self';
  const uncoveredRequirements = (art.requirements ?? []).filter((requirement) => {
    // Affordability already enforces fixed payments. A variable payment, such as
    // spending all held stacks, does not imply a minimum activation threshold.
    const fixedPayment = (art.costs ?? [])
      .filter(
        (cost) =>
          cost.resource === requirement.resource &&
          paidByCaster(cost.target) === paidByCaster(requirement.target) &&
          Object.entries(cost.amount).every(
            ([key, value]) => key === 'value' || value === undefined,
          ),
      )
      .reduce((total, cost) => total + Math.max(0, evaluateScaling(cost.amount, scope, 1)), 0);
    return fixedPayment < requirement.amount;
  });

  const requirements = [
    ...(art.costs ?? []).map((cost) =>
      holderLine(
        paidByCaster(cost.target) &&
          cost.amount.value === 1 &&
          cost.amount.scaling === cost.resource &&
          Object.entries(cost.amount).every(
            ([key, value]) => key === 'value' || key === 'scaling' || value === undefined,
          )
          ? t('Cost: All stacks of <name>{resource}</name>', {
              resource: t(resourceName(cost.resource)),
            })
          : getTechniqueCostLine(
              evaluateScaling(cost.amount, scope, 1),
              resourceName(cost.resource),
            ),
        cost.target,
      ),
    ),
    ...uncoveredRequirements.map((requirement) =>
      holderLine(
        getTechniqueRequirementAtLeastLine(requirement.amount, resourceName(requirement.resource)),
        requirement.target,
      ),
    ),
  ];
  if (art.barrierCost)
    requirements.push(
      t('Barrier Cost: {amount}', {
        amount: asAmount(evaluateScaling(art.barrierCost, scope, 1)),
      }),
    );
  if (art.finisher)
    requirements.push(
      t('Finisher Qi Cost: {amount}', {
        amount: asAmount(art.finisher.requiredQi),
      }),
    );
  const healthThreshold =
    art.condition?.kind === 'condition'
      ? /\bhp\s*<\s*maxhp\s*\*\s*(\d+(?:\.\d+)?)/.exec(art.condition.condition)?.[1]
      : undefined;
  if (art.type === 'lifesaving' && healthThreshold !== undefined)
    requirements.push(
      t('Activates below <num>{amount}%</num> Health.', {
        amount: Number(healthThreshold) * 100,
      }),
    );
  if (art.oncePerBattle) requirements.push(t('Once per battle.'));
  if (art.trigger === 'battleStart')
    requirements.push(t('Opening art. Used after approaching a valid target.'));

  const descriptionOptions = {
    addDetail,
    art,
    target: targetting.target,
    range: getBattleTargetRange(targetting),
    targetInHeader: true,
  };
  const effects = getBattleArtTooltipString(art, scope, { addDetail })
    .split(/<br\s*\/?>/i)
    .filter(Boolean);
  for (const triggered of art.triggeredEffects ?? []) {
    const response = describeBattleEffects(triggered.effects, scope, {
      ...descriptionOptions,
      addDetail: undefined,
    });
    if (
      !response.length &&
      art.condition?.kind === 'condition' &&
      triggered.effects.some(
        (effect) =>
          effect.kind === 'setState' &&
          art.condition?.kind === 'condition' &&
          art.condition.condition.includes(effect.key),
      )
    )
      requirements.push(
        t('{trigger}.', {
          trigger: t(battleTriggerLabels[triggered.trigger] ?? triggered.trigger),
        }),
      );
  }

  if (art.finisher) {
    const lines = [
      t(
        'Gain Qi by dealing or taking enemy damage, healing or protecting allies, and applying buffs or debuffs.',
      ),
      t(
        'Protection and empowerment grant Qi for prevented hostile damage and actual additional allied damage.',
      ),
      t('Your Finisher and its effects do not generate Qi for you.'),
    ];
    addDetail({
      name: 'finisherQi',
      title: t('Finisher Qi'),
      icon: art.icon,
      lines,
    });
  }
  return (
    <>
      <GameTooltipBox>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', mb: 1 }}>
            <Avatar
              src={getBattleArtImage(art.icon)}
              sx={{
                width: 48,
                height: 48,
                mr: 1,
                alignSelf: 'center',
                border: '1px outset gold',
                background: schoolBackgrounds[art.school],
                '& img': { filter: 'drop-shadow(0 0 1px #000) drop-shadow(0 1px 2px #000)' },
              }}
            />
            <Typography sx={{ fontSize: '200%', fontWeight: 600 }}>
              {t(art.displayName ?? art.name)}
            </Typography>
          </Box>
          {art.cooldown > 0 && (
            <TooltipLine
              sx={{
                ml: 2,
                mb: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                component="span"
                role="img"
                aria-label={t('Cooldown: {time}s', {
                  time: formatNumber(art.cooldown),
                })}
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
              >
                <RestartAlt fontSize="small" />
                {parseTooltipLine(t('<num>{time}s</num>', { time: formatNumber(art.cooldown) }))}
              </Box>
            </TooltipLine>
          )}
          {requirements.map((line, index) => (
            <TooltipLine key={index} sx={{ ml: 2, mb: 1 }}>
              {parseTooltipLine(line)}
            </TooltipLine>
          ))}
          <TooltipLine sx={{ ml: 2, mb: 1 }}>
            {parseTooltipLine(getBattleArtTargettingString(art))}
          </TooltipLine>
          {effects.map((line, index) => (
            <TooltipLine key={index} sx={{ mb: index < effects.length - 1 ? 0.5 : 0 }}>
              {parseTooltipLine(line)}
            </TooltipLine>
          ))}
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
            <Typography style={{ color: schoolColours[art.school] }}>
              {t(battleSchoolLabels[art.school])}
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Box
              component="img"
              src={roleSymbols[art.role]}
              alt={t(roleLabels[art.role])}
              sx={{ width: 24, height: 24, objectFit: 'contain', mr: 1, ml: 5 }}
              style={{ filter: roleIconOutline }}
            />
            <Typography style={{ color: battleArtSlotColours[art.type] }}>
              {t(typeLabels[art.type])}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {[...details.values()].map((detail) => (
        <GameTooltipBox key={detail.name} isAux>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', mb: 1 }}>
              <Avatar
                src={detail.icon}
                sx={{
                  width: 48,
                  height: 48,
                  mr: 1,
                  alignSelf: 'center',
                  border: '1px outset gold',
                  background: 'rgb(50,50,50)',
                }}
              />
              <Typography sx={{ fontSize: '200%', fontWeight: 600 }}>{t(detail.title)}</Typography>
              <Box sx={{ flexGrow: 1 }} />
            </Box>
            {detail.lines.map((line, index) => (
              <TooltipLine key={index}>{parseTooltipLine(line)}</TooltipLine>
            ))}
            {detail.kind && (
              <Box sx={{ display: 'flex', mt: 1 }}>
                <Typography>
                  {detail.canStack ? (
                    <>
                      <b>{detail.stacks ?? 1}</b>{' '}
                      {t((detail.stacks ?? 1) === 1 ? 'stack' : 'stacks')}{' '}
                      {detail.maxStacks !== undefined &&
                        t('(Max {max})', { max: detail.maxStacks })}
                    </>
                  ) : (
                    t('Does not stack')
                  )}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Typography sx={{ ml: 2 }}>{t('Buff')}</Typography>
              </Box>
            )}
          </Box>
        </GameTooltipBox>
      ))}
    </>
  );
}
