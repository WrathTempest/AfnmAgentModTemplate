import React, { useRef, useState } from 'react';
import { CurrentCombatState } from '../../types/combat';
import { Avatar, Box, Typography, Divider, Badge } from '@mui/material';
import { WaterDrop } from '@mui/icons-material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { CombatCompleteStatsDialog } from './CombatCompleteStatsDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { unknownTechnique } from '../../data/techniques/none/unknownTechnique';
import { techniqueElements, elementToName, CombatEntity } from '../../types';
import {
  combatStatToName,
  combatStatistics,
  multiplicativePercentStats,
  uncommonStatTooltips,
} from '../../types/stat';
import type { CombatStatistic } from '../../types/stat';
import { techniquePriorities } from '../../types/technique';
import { calculateMitigation } from '../../util/calculateDamage';
import { calculatePower, getEnhancementMultiplier } from '../../util/calculatePower';
import { critMultiplierPerExcessChance, critMultiplierPerExcessOvercrit } from '../../util/crit';
import { formatNumber } from '../../util/formatNumber';
import { signedPercent } from '../../util/getStatIncrements';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { techniqueFromKnown } from '../../util/techniqueFromKnown';
import { BuffIcon } from '../../components/game/BuffIcon';
import { getTypeValueFromVariables } from '../../util/getTypeValueFromVariables';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { getBuffCategory } from '../../util/buffCategory';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import { calculateEffectiveBarrierDR, calculateProtectionDR } from '../../combat/utils';
import { t } from '../../util/translation';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import { renderUncommonStatTooltips } from '../../components/tooltip/renderCombatStats';

interface CurrentStatsDialog {
  combatState: CurrentCombatState;
  onClose: () => void;
}

function powerInputLabel(name: string): string {
  if (name.startsWith('target.')) return `${t('Opponent')} · ${powerInputLabel(name.slice(7))}`;
  if (name === 'stacks') return t('Stacks');
  if (name === 'stanceLength') return t('Stance Length');
  const stat = combatStatistics.find((entry) => entry === name);
  return stat ? t(combatStatToName[stat], {}, 'combatStat') : t(name.replaceAll('_', ' '));
}

export const CurrentStatsDialog: React.FC<CurrentStatsDialog> = ({ combatState, onClose }) => {
  const playerStateRef = useRef<CombatEntity>(combatState.playerState!);
  playerStateRef.current = combatState.playerState!;

  const enemyStateRef = useRef<CombatEntity>(combatState.enemyState!);
  enemyStateRef.current = combatState.enemyState!;

  const [showCombatStats, setShowCombatStats] = useState(false);

  const createStatRow = (tooltip: string | React.ReactNode, name: string, value: string) => {
    return (
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            {typeof tooltip === 'string' ? (
              <TooltipLine>{parseTooltipLine(tooltip)}</TooltipLine>
            ) : (
              tooltip
            )}
          </GameTooltipBox>
        )}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
            pointerEvents: 'all',
          }}
        >
          <ResponsiveTypography
            fontSize="120%"
            noWrap
            sizeToContent
            sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0.5 }}
          >
            <Box component="span" sx={{ fontSize: '91.667%', textAlign: 'right' }}>
              {parseTooltipLine(name)}
            </Box>
            <Box component="span" sx={{ fontWeight: 600 }}>
              {parseTooltipLine(value)}
            </Box>
          </ResponsiveTypography>
        </Box>
      </GameTooltip>
    );
  };

  const playerVariables = getVariablesFromEntity(
    combatState.playerState!,
    combatState.enemyState,
  );
  const variables = playerVariables.asRecord();
  const barrierDR = calculateEffectiveBarrierDR(
    variables.barrierMitigation,
    variables.barrierDR,
  );

  const createBuffPowerRow = (stat: 'power' | 'artefactpower', name: string) => {
    const { buffs } = playerVariables.getStatBreakdown(stat);
    const total = buffs.reduce((sum, contribution) => sum + contribution.value, 0);
    return createStatRow(
      <>
        {buffs.map(({ buff, value, inputs }, index) => (
          <React.Fragment key={buff.uniqueId ?? index}>
            <TooltipLine>
              {parseTooltipLine(
                `${t(buff.displayName ?? buff.name)}: <num>${value > 0 ? '+' : ''}${formatNumber(value)}</num>`,
              )}
            </TooltipLine>
            {Object.entries(inputs ?? {}).map(([input, amount]) => {
              const scaling = buff.stats?.[stat];
              const rate = scaling?.stat === input ? ` × ${formatNumber(scaling.value * 100)}%` : '';
              const displayed = amount === undefined ? t('None') : formatNumber(amount, { notation: 'standard' });
              return (
                <TooltipLine key={input} sx={{ pl: 2 }}>
                  {parseTooltipLine(`${powerInputLabel(input)}: <num>${displayed}${rate}</num>`)}
                </TooltipLine>
              );
            })}
          </React.Fragment>
        ))}
        <TooltipLine>
          {parseTooltipLine(`${t('Total')}: <num>${formatNumber(total)}</num>`)}
        </TooltipLine>
      </>,
      name + ':',
      `<num>${formatNumber(total)}</num>`,
    );
  };
  const createBreakdownTooltip = (
    description: string,
    stats: CombatStatistic[],
    auxiliaryTooltips: React.ReactNode[] = [],
  ): React.ReactNode => (
    <>
      <TooltipLine>{parseTooltipLine(description)}</TooltipLine>
      {stats.map((stat) => {
        const breakdown = playerVariables.getStatBreakdown(stat);
        const statName = stats.length > 1 ? `${t(combatStatToName[stat], {}, 'combatStat')}: ` : '';
        const formatValue = (amount: number) =>
          multiplicativePercentStats.has(stat)
            ? `${formatNumber(amount, { maximumFractionDigits: 2 })}%`
            : formatNumber(amount);
        return (
          <React.Fragment key={stat}>
            <TooltipLine>
              {statName}
              {parseTooltipLine(`${t('Base')}: <num>${formatValue(breakdown.base)}</num>`)}
            </TooltipLine>
            {breakdown.buffs.map(({ buff, value }, index) =>
              value === 0 ? null : (
                <TooltipLine key={`${buff.uniqueId ?? buff.name}-${index}`}>
                  {statName}
                  {parseTooltipLine(
                    `${t(buff.displayName ?? buff.name)}: <num>${value > 0 ? '+' : ''}${formatValue(value)}</num>`,
                  )}
                </TooltipLine>
              ),
            )}
          </React.Fragment>
        );
      })}
      {auxiliaryTooltips}
    </>
  );
  const defenseMitigation = calculateMitigation(
    variables.defense,
    combatState.playerState!.realm,
    combatState.playerState!.realmProgress,
  );

  // Apply damage reduction and protection to the mitigation
  const protectionDR = calculateProtectionDR(variables.protection);
  const resistance = Math.min(variables.dr, 100);
  const totalMitigation =
    defenseMitigation * (1 - resistance / 100) * (1 - protectionDR / 100);

  const totalDR = Math.trunc((1 - totalMitigation) * 100);
  const damageTaken = signedPercent(Math.trunc(totalMitigation * 100 - 100));

  const getDefenseStatRow = () => {
    const armour = t(combatStatToName.defense, {}, 'combatStat');
    const lines = [
      `${t('Damage Taken')} (${t('Health', {}, 'stat')}): <num>${damageTaken}</num>`,
      `${armour}: <num>${signedPercent(Math.trunc(defenseMitigation * 100 - 100))}</num>`,
    ];
    if (resistance !== 0) {
      lines.push(
        `${t('Damage Resistance', {}, 'combatStat')}: <num>${signedPercent(Math.trunc(-resistance))}</num>`,
      );
    }
    if (variables.protection > 0) {
      lines.push(
        `${t('Protection', {}, 'combatStat')} (${t('diminishing returns')}): <num>${signedPercent(-Math.floor(protectionDR))}</num>`,
      );
    }
    const auxiliaryTooltips: React.ReactNode[] = [];
    if (resistance !== 0) {
      renderUncommonStatTooltips({ dr: resistance }, auxiliaryTooltips, new Set());
    }

    return createStatRow(
      createBreakdownTooltip(lines.join('<br/>'), [
        'defense',
        'dr',
        'protection',
      ], auxiliaryTooltips),
      `${t('Total')} ${t('DR')}:`,
      `<num>${formatNumber(totalDR)}%</num>`,
    );
  };

  const added = new Set<string>();
  return (
    <>
      <GameDialog
        id="combat-current-stats"
        showBackdrop
        onClose={() => onClose()}
        width="lg"
        height="80vh"
        title={t('Current Statistics')}
      >
        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
            mt: 3,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              position: 'absolute',
              width: '100%',
              height: '100%',
              overflowY: 'auto',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                width: '100%',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  flexBasis: '43%',
                  minWidth: 0,
                  flexShrink: 0,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                    alignSelf: 'center',
                  }}
                >
                  {t(techniquePriorities[2])}
                </Typography>
                {createStatRow(
                  createBreakdownTooltip(
                    t(
                      'Your current Health, your Max Health, and your percentage of Health remaining.',
                    ),
                    ['maxhp'],
                  ),
                  t('Health', {}, 'stat') + ':',
                  `${formatNumber(variables.hp)} / ${formatNumber(variables.maxhp)} (<num>${Math.floor((variables.hp / variables.maxhp) * 100)}%</num>)`,
                )}
                {createStatRow(
                  createBreakdownTooltip(
                    t(
                      'Your current Toxicity, your Max Toxicity, and your percentage of Toxicity remaining.',
                    ),
                    ['maxtoxicity'],
                  ),
                  t('Toxicity', {}, 'stat') + ':',
                  `${variables.toxicity} / ${variables.maxtoxicity} (<num>${Math.floor((variables.toxicity / variables.maxtoxicity) * 100)}%</num>)`,
                )}
                {createStatRow(
                  createBreakdownTooltip(
                    t('The effectiveness of your pills, concoctions, and formation parts.'),
                    ['itemEffectiveness'],
                  ),
                  t(combatStatToName['itemEffectiveness'], {}, 'combatStat') + ':',
                  `<num>${Math.floor(100 + variables.itemEffectiveness)}%</num>`,
                )}
                {getDefenseStatRow()}
                {createStatRow(
                  (() => {
                    let description = t(
                      'Your current barrier, your max barrier, and the effectiveness of your barrier.',
                    );
                    description += ` ${t(`Raw value: <num>{rawValue}</num>. Effective reduction: <num>{barrierDR}%</num>`, { rawValue: formatNumber(Math.floor(variables.barrierMitigation)), barrierDR })}`;

                    const auxiliaryTooltips: React.ReactNode[] = [];
                    if (variables.barrierDR) {
                      description += `<br/>${t(combatStatToName.barrierDR, {}, 'combatStat')}: <num>${formatNumber(variables.barrierDR, { maximumFractionDigits: 2 })}%</num>`;
                      renderUncommonStatTooltips(
                        { barrierDR: variables.barrierDR },
                        auxiliaryTooltips,
                        new Set(),
                      );
                    }
                    return createBreakdownTooltip(
                      description,
                      ['maxbarrier', 'barrierMitigation', 'barrierDR'],
                      auxiliaryTooltips,
                    );
                  })(),
                  t('Barrier', {}, 'stat') + ':',
                  (() => {
                    return `${formatNumber(variables.barrier)} / ${formatNumber(variables.maxbarrier)} (<num>${barrierDR}%</num> ${t('DR')})`;
                  })(),
                )}
                {createStatRow(
                  createBreakdownTooltip(
                    t(
                      'Your current vulnerability to damage. This is a flat multiplier to all damage you take to your health.',
                    ),
                    ['vulnerability'],
                  ),
                  t(combatStatToName['vulnerability']) + ':',
                  `<num>${formatNumber(variables.vulnerability)}%</num>`,
                )}
                {variables.barrierBleed > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t(
                        'Barrier Bleed causes a percentage of damage you take to bypass your barrier.',
                      ),
                      ['barrierBleed'],
                    ),
                    t(combatStatToName['barrierBleed']) + ':',
                    `<num>${formatNumber(variables.barrierBleed)}%</num>`,
                  )}
                {variables.healingBoost > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t('Healing Boost modifies all healing received by a percentage.'),
                      ['healingBoost'],
                    ),
                    t(combatStatToName['healingBoost']) + ':',
                    `<num>${formatNumber(variables.healingBoost ?? 0)}%</num>`,
                  )}
                {variables.barrierBoost > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t('Barrier Boost modifies all barrier gained by a percentage.'),
                      ['barrierBoost'],
                    ),
                    t(combatStatToName['barrierBoost']) + ':',
                    `<num>${formatNumber(variables.barrierBoost ?? 0)}%</num>`,
                  )}
                {variables.temphpBoost > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t(
                        'Temporary Health Boost modifies all temporary health gained by a percentage.',
                      ),
                      ['temphpBoost'],
                    ),
                    t(combatStatToName['temphpBoost']) + ':',
                    `<num>${formatNumber(variables.temphpBoost ?? 0)}%</num>`,
                  )}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  flexBasis: '27%',
                  minWidth: 0,
                  flexShrink: 0,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t(techniquePriorities[5])}
                </Typography>
                {createStatRow(
                  t('Your base power, calculated from your <b>Muscles</b> and your equipment.'),
                  t('Base Power') + ':',
                  `<num>${formatNumber(combatState.playerState!.stats.power)}</num>`,
                )}
                {createBuffPowerRow('power', t('Buff Power'))}
                {createStatRow(
                  t(
                    'Your base artefact power, calculated from your <b>Dantian</b> and your equipment.',
                  ),
                  t('Base Artefact Power') + ':',
                  `<num>${formatNumber(combatState.playerState!.stats.artefactpower)}</num>`,
                )}
                {createBuffPowerRow('artefactpower', t('Buff Artefact Power'))}
                {(() => {
                  const excessCrit = Math.max(0, variables.critchance - 100);
                  const effectiveCritMult = formatNumber(
                    variables.critmultiplier + excessCrit * critMultiplierPerExcessChance,
                  );
                  const isGuaranteed = variables.critchance >= 100;
                  // Round critmultiplier to 2 decimals so accumulated additions from
                  // buffs and Figment upgrades never surface as floating-point noise
                  // (issue #6368). Each Figment upgrade point is +0.01, so this is exact.
                  const displayCritMult = Math.round(variables.critmultiplier * 100) / 100;
                  // Floor critchance so accumulated additions from buffs never
                  // surface as floating-point noise in the panel (issue #8987).
                  // Mirrors the crafting dialog's rounding of the same stat.
                  const displayCritChance = Math.floor(variables.critchance);
                  const tooltipText = isGuaranteed
                    ? t(
                        'Your crit is guaranteed. Excess crit chance (<num>{excess}%</num>) converts to bonus crit damage at a <num>1:{rate}</num> ratio. Your effective multiplier is <num>{effectiveMult}%</num>.',
                        {
                          excess: formatNumber(excessCrit),
                          rate: critMultiplierPerExcessChance,
                          effectiveMult: effectiveCritMult,
                        },
                      )
                    : t(
                        'Your chance to gain a critical effect on Damage, Barrier, or Healing. Your current multiplier when a critical effect occurs is <num>{critmultiplier}%</num>.',
                        { critmultiplier: displayCritMult },
                      );
                  const displayValue = isGuaranteed
                    ? `<num>${displayCritChance}%</num> (${t('Effective Multiplier')} <num>${effectiveCritMult}%</num>)`
                    : `<num>${displayCritChance}%</num> (${t('Multiplier')} <num>${displayCritMult}%</num>)`;
                  return createStatRow(
                    createBreakdownTooltip(tooltipText, ['critchance', 'critmultiplier']),
                    t('Crit') + ':',
                    displayValue,
                  );
                })()}
                {variables.overcrit > 0 &&
                  (() => {
                    const effectiveOvercrit = Math.min(variables.overcrit, 90);
                    const excessOvercrit = Math.max(0, variables.overcrit - 90);
                    const bonus = formatNumber(excessOvercrit * critMultiplierPerExcessOvercrit);
                    const tooltipText = t(uncommonStatTooltips['overcrit'] ?? '');
                    const displayValue =
                      excessOvercrit > 0
                        ? `<num>${effectiveOvercrit}%</num> (+<num>${bonus}%</num> ${t('bonus crit multi')})`
                        : `<num>${effectiveOvercrit}%</num>`;
                    return createStatRow(
                      createBreakdownTooltip(tooltipText, ['overcrit']),
                      t(combatStatToName['overcrit']) + ':',
                      displayValue,
                    );
                  })()}
                {variables.weakness > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t(
                        'Weakness reduces your damage output. Multiple sources of weakness stack multiplicatively.',
                      ),
                      ['weakness'],
                    ),
                    t('Weakness', {}, 'combatStat') + ':',
                    `<num>${formatNumber(variables.weakness)}%</num> (${t('Damage')} <num>${Math.round(Math.max(0.1, 1 - variables.weakness / 100) * 100)}%</num>)`,
                  )}
                {variables.damageBoost > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t('Damage Boost modifies all non-true damage dealt by a percentage.'),
                      ['damageBoost'],
                    ),
                    t(combatStatToName['damageBoost']) + ':',
                    `<num>${formatNumber(variables.damageBoost ?? 0)}%</num>`,
                  )}
                {variables.overheal > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t(
                        'Bulwark Overheal converts a percentage of healing beyond max health into barrier.',
                      ),
                      ['overheal'],
                    ),
                    t(combatStatToName['overheal']) + ':',
                    `<num>${formatNumber(variables.overheal ?? 0)}%</num>`,
                  )}
                {variables.vitalOverheal > 0 &&
                  createStatRow(
                    createBreakdownTooltip(
                      t(
                        'Vital Overheal converts a percentage of healing beyond max health into temporary health.',
                      ),
                      ['vitalOverheal'],
                    ),
                    t(combatStatToName['vitalOverheal']) + ':',
                    `<num>${formatNumber(variables.vitalOverheal ?? 0)}%</num>`,
                  )}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  flexBasis: '15%',
                  minWidth: 0,
                  flexShrink: 0,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                    alignSelf: 'center',
                  }}
                >
                  {t('Root')}
                </Typography>
                {techniqueElements
                  .filter((e) => e !== 'none')
                  .map((e) => {
                    const stat = combatStatistics.find((candidate) => candidate === `${e}Affinity`);
                    const description = t(
                        `Calculated from your Spiritual Roots. It provides an additional multiplier to the effect of any <n>${elementToName[e]}</n> techniques you use.`,
                      );
                    return createStatRow(
                      createBreakdownTooltip(description, stat ? [stat] : []),
                      `${t(elementToName[e], {}, 'element')}:`,
                      `<num>${Math.floor(variables[`${e}Affinity`])}%</num>`,
                    );
                  })}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  flexBasis: '15%',
                  minWidth: 0,
                  flexShrink: 0,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t('Boost', {}, 'combatStat')}
                </Typography>
                {techniqueElements
                  .filter((e) => e !== 'none')
                  .map((e) => {
                    const stat = combatStatistics.find((candidate) => candidate === `${e}Boost`);
                    const description = t(
                        `Calculated from your equipment and buffs. It provides an additional multiplier to the effect of any <n>${elementToName[e]}</n> techniques you use.`,
                      );
                    return createStatRow(
                      createBreakdownTooltip(description, stat ? [stat] : []),
                      `${t(elementToName[e], {}, 'element')}:`,
                      `<num>${Math.floor(variables[`${e}Boost`])}%</num>`,
                    );
                  })}
              </Box>
            </Box>
            <Divider sx={{ my: 3 }} />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t('Buffs')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '3px',
                mb: 1,
              }}
            >
              {combatState.playerState!.stats.qiDroplets > 0 && (
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: '150%',
                            fontWeight: 600,
                          }}
                        >
                          {t('Qi Droplets', {}, 'stat')}
                        </Typography>
                        <TooltipLine
                          sx={{
                            mt: 1,
                          }}
                        >
                          {parseTooltipLine(t('Used to activate <name>Droplet Techniques</name>.'))}
                        </TooltipLine>
                      </Box>
                    </GameTooltipBox>
                  )}
                >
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
                          minWidth: '16px',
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
                          {combatState.playerState!.stats.qiDroplets}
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
                        background: 'rgb(50,50,50)',
                      }}
                    >
                      <WaterDrop sx={{ color: 'gold' }} />
                    </Avatar>
                  </Badge>
                </GameTooltip>
              )}
              {combatState
                .playerState!.buffs.filter((e) => e.stacks > 0)
                .map((e, i) => (
                  <BuffIcon
                    key={e.uniqueId ?? `${e.name}-${i}`}
                    buff={e}
                    entity={playerStateRef.current}
                    category={getBuffCategory(e)}
                  />
                ))}
            </Box>
            <Divider sx={{ my: 3 }} />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t('Technique Power')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: '25px',
                flexWrap: 'wrap',
              }}
            >
              {combatState.player?.stances
                .flatMap((e) =>
                  e.techniques.map((e) =>
                    techniqueFromKnown(
                      combatState.player!.knownTechniques.find((k) => k.name === e),
                    ),
                  ),
                )
                .filter((e) => e.name && e.name !== unknownTechnique.name)
                .map((e) => {
                  if (added.has(e.name)) {
                    return null;
                  }
                  added.add(e.name);

                  const powerBuckets = {
                    basePower: combatState.playerState!.stats.power,
                    enhancement: e.enhancement ?? 0,
                    buffPower: variables.power - combatState.playerState!.stats.power,
                    affinityMult: getTypeValueFromVariables(
                      variables,
                      'Affinity',
                      getTechniqueTypes(e),
                      e.noneType,
                    ),
                    boostMult: getTypeValueFromVariables(
                      variables,
                      'Boost',
                      getTechniqueTypes(e),
                      e.noneType,
                    ),
                    masteryMult: 0,
                  };
                  if (e.mastery) {
                    for (const mastery of e.mastery) {
                      if (!mastery.condition && mastery.kind === 'power') {
                        powerBuckets.masteryMult += mastery.percentage / 100;
                      }
                    }
                  }
                  const power = calculatePower(powerBuckets);

                  return (
                    <GameTooltip
                      provider={() => (
                        <>
                          <GameTooltipBox>
                            <TooltipLine>
                              {parseTooltipLine(
                                t(
                                  'Technique Power uses your current Power after Weakness. <num>(Current Power + Base Power × Enhancement) × Mastery Power × Root × Boost</num>.',
                                ),
                              )}
                            </TooltipLine>
                            <TooltipLine>
                              {parseTooltipLine(
                                `<num>(${formatNumber(variables.power)} + ${formatNumber(powerBuckets.basePower)} × ${formatNumber(getEnhancementMultiplier(powerBuckets.enhancement) * 100)}%) × ${formatNumber(1 + powerBuckets.masteryMult)} × ${formatNumber(1 + powerBuckets.affinityMult)} × ${formatNumber(1 + powerBuckets.boostMult)} = ${formatNumber(power)}</num>`,
                              )}
                            </TooltipLine>
                          </GameTooltipBox>
                          <TechniqueTooltip
                            technique={e}
                            entity={combatState.playerState!}
                            opponent={combatState.enemyState!}
                          />
                        </>
                      )}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                        }}
                      >
                        <TechniqueAvatar
                          technique={e}
                          entity={combatState.playerState}
                          size="medium"
                          sx={{ alignSelf: 'center' }}
                        />
                        <Typography
                          sx={{
                            fontSize: '120%',
                          }}
                        >
                          <b>{formatNumber(power)}</b>
                        </Typography>
                      </Box>
                    </GameTooltip>
                  );
                })}
            </Box>
            {!combatState.combatState && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 3,
                  mb: 1,
                }}
              >
                <GameButton onClick={() => setShowCombatStats(true)}>
                  {t('Combat Stats')}
                </GameButton>
              </Box>
            )}
          </Box>
        </Box>
      </GameDialog>
      {showCombatStats && (
        <CombatCompleteStatsDialog
          combatState={combatState}
          onClose={() => setShowCombatStats(false)}
        />
      )}
    </>
  );
};
