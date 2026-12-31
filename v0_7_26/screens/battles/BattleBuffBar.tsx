import { Box, Typography } from '@mui/material';
import type { BattleUnit } from '../../types/battle';
import type { BattleBuff, BattleArt } from '../../types/battleArt';
import type { BattleSnapshot } from '../../types/battleSimulation';
import { BuffIcon } from '../../components/game/BuffIcon';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { battleBuffMap } from '../../data/battleArts/battleBuffs';
import {
  battlePreviewScope,
  battleBuffSourceValues,
  type BattleEffectDetail,
} from '../../battle/describeArt';
import { getBattleBuffTooltipDetail } from '../../battle/tooltipTemplates';
import { evaluateScaling } from '../../util/evaluateScaling';
import { formatNumber } from '../../util/formatNumber';
import { t } from '../../util/translation';

function BattleBuffTooltip({
  definition,
  source,
  target,
  art,
  stacks,
  expires,
  time,
  variables,
  capturedValues,
}: {
  definition: BattleBuff;
  source: BattleUnit;
  target: BattleUnit;
  art: BattleArt;
  stacks: number;
  expires?: number;
  time: number;
  variables: Record<string, number>;
  capturedValues?: Record<string, number>;
}) {
  const base = battlePreviewScope(art, source);
  const targetValues = {
    ...target.variables,
    hp: target.hp,
    maxhp: target.maxhp,
    barrier: target.barrier,
    maxbarrier: target.maxbarrier,
    power: target.power,
    finisherQi: target.finisherQi,
    ...Object.fromEntries(
      Object.entries(target.resources).map(([name, state]) => [
        name,
        state.stacks,
      ]),
    ),
  };
  const scope = {
    get: (key: string) =>
      key === 'stacks' || key === definition.name ? stacks : capturedValues?.[key] ?? base.get(key),
    getObject: (key: string) =>
      key === 'status'
        ? variables
        : key === 'target'
          ? targetValues
          : base.getObject(key),
  };
  const details = new Map<string, BattleEffectDetail>();
  const description = getBattleBuffTooltipDetail({ ...definition, duration: undefined }, scope, {
    addDetail: (detail) => {
      if (detail.name !== definition.name && !details.has(detail.name)) details.set(detail.name, detail);
    },
  });
  return (
    <>
      <GameTooltipBox>
        <Typography sx={{ fontSize: '150%', fontWeight: 600 }}>
          {t(definition.displayName ?? definition.name)}
        </Typography>
        {description.lines.map((line, index) => (
          <Typography key={index}>{parseTooltipLine(line)}</Typography>
        ))}
        {expires !== undefined && Number.isFinite(expires) && (
          <Typography sx={{ mt: 1 }}>
            {parseTooltipLine(t('<num>{time}s</num> remaining', {
              time: Math.max(0, expires - time).toFixed(1),
            }))}
          </Typography>
        )}
        {variables.threshold !== undefined && (
          <Typography>
            {t('Progress: {progress} / {threshold}', {
              progress: formatNumber(variables.progress ?? 0),
              threshold: formatNumber(variables.threshold),
            })}
          </Typography>
        )}
      </GameTooltipBox>
      {[...details.values()].map((detail) => (
        <GameTooltipBox key={detail.name} isAux>
          <Typography sx={{ fontSize: '150%', fontWeight: 600 }}>{t(detail.title)}</Typography>
          {detail.lines.map((line, index) => (
            <Typography key={index}>{parseTooltipLine(line)}</Typography>
          ))}
        </GameTooltipBox>
      ))}
    </>
  );
}

export function BattleBuffBar({
  unit,
  snapshot,
  time,
}: {
  unit: BattleUnit;
  snapshot?: BattleSnapshot;
  time: number;
}) {
  const actor = snapshot?.actors.find((entry) => entry.id === unit.id);
  return (
    <Box
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        minHeight: '34px',
        marginLeft: '-8px',
        padding: '3px 5px 5px',
      }}
      role="group"
      aria-label={t('Active effects')}
    >
      {Object.entries(unit.resources)
        .filter(([, state]) => state.stacks > 0)
        .map(([name, state]) => {
          const resource = battleBuffMap[name];
          if (!resource) return null;
          return (
            <BuffIcon
              key={`resource-${name}`}
              size={26}
              category="dynamic"
              buff={{
                name: resource.name,
                displayName: resource.displayName,
                icon: resource.icon,
                stacks: state.stacks,
                canStack: true,
                maxStacks: resource.maxStacks
                  ? evaluateScaling(
                      resource.maxStacks,
                      battlePreviewScope(unit.definition.arts.martial, unit),
                      1,
                    )
                  : undefined,
                stats: undefined,
              }}
              tooltip={() => (
                <BattleBuffTooltip
                  definition={resource}
                  source={unit}
                  target={unit}
                  art={unit.definition.arts.martial}
                  stacks={state.stacks}
                  expires={state.expiresAt}
                  time={time}
                  variables={state.variables ?? {}}
                  capturedValues={battleBuffSourceValues(resource, state)}
                />
              )}
            />
          );
        })}
      {actor?.statuses
        .filter(
          (status) =>
            status.stacks > 0 &&
            (status.expires === undefined || status.expires > time),
        )
        .map((status) => {
          const source = snapshot?.actors.find(
            (entry) => entry.id === status.caster,
          );
          const variables = status.cohort
            ? (snapshot?.cohorts.find((cohort) => cohort.id === status.cohort)
                ?.variables ?? status.variables)
            : status.variables;
          return (
            <BuffIcon
              key={`status-${status.id}`}
              size={26}
              category={
                source && source.side !== unit.side ? 'affliction' : 'dynamic'
              }
              buff={{
                name: status.definition.name,
                displayName: status.definition.displayName,
                icon: status.definition.icon,
                stacks: status.stacks,
                canStack: false,
                stats: undefined,
              }}
              tooltip={() => (
                <BattleBuffTooltip
                  definition={{
                    ...status.definition,
                    stats: status.stats ?? status.definition.stats,
                  }}
                  source={source ?? unit}
                  target={unit}
                  art={status.art}
                  stacks={status.stacks}
                  expires={status.expires}
                  time={time}
                  variables={variables}
                />
              )}
            />
          );
        })}
    </Box>
  );
}
