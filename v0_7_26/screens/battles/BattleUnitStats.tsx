import { useMemo, type ReactNode } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import { HourglassDisabled } from '@mui/icons-material';
import { GameCloseButton } from '../../components/mui/GameCloseButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import type { BattleUnit } from '../../types/battle';
import type { BattleStat } from '../../types/battleArt';
import type { BattleCatalogue, BattleSnapshot } from '../../types/battleSimulation';
import { BattleSimulation } from '../../battle/simulation';
import { getBattleEffectTarget } from '../../battle/targetting';
import { battleSlots } from '../../battle/content';
import { characterMap } from '../../data/characters/characters';
import { getCharacterVisuals } from '../../util/getCharacterVisuals';
import { resolveImagePack } from '../../util/resolveImagePack';
import { CATEGORY_OUTLINE_COLOUR } from '../../util/buffCategory';
import { formatNumber } from '../../util/formatNumber';
import { t, tr } from '../../util/translation';
import { BattlePanel } from './BattlePanel';
import { BattleArtIcon } from './BattleArtIcon';
import { BattleArtTooltip } from './BattleArtTooltip';
import { getBattlePortraitImage } from './battlePortraitImages';

const modifierLabels: { stat: BattleStat; label: string }[] = [
  { stat: 'damageBoost', label: 'Damage bonus' },
  { stat: 'healingBoost', label: 'Healing bonus' },
  { stat: 'damageReduction', label: 'Damage reduction' },
  { stat: 'actionSpeed', label: 'Action speed bonus' },
  { stat: 'movementSpeed', label: 'Movement speed bonus' },
];

function StatsRow({ label, value, icon }: { label: string; value: ReactNode; icon?: ReactNode }) {
  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 1,
        px: 1,
        py: 0.75,
        borderBottom: `1px solid ${theme.palette.divider}`,
        '&:nth-of-type(odd)': {
          backgroundColor: alpha(theme.palette.secondary.main, 0.08),
        },
        '&:nth-of-type(even)': {
          backgroundColor: alpha(theme.palette.text.primary, 0.025),
        },
      })}
    >
      <Typography
        component="dt"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          minWidth: 0,
          color: 'text.secondary',
          fontSize: 'inherit',
        }}
      >
        {icon}
        {label}
      </Typography>
      <Typography
        component="dd"
        sx={{
          m: 0,
          color: 'secondary.light',
          fontSize: 'inherit',
          fontWeight: 600,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          flexShrink: 0,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export function BattleUnitStats({
  unit,
  snapshot,
  catalogue,
  time,
  onClose,
}: {
  unit: BattleUnit;
  snapshot?: BattleSnapshot;
  catalogue: BattleCatalogue;
  time: number;
  onClose: () => void;
}) {
  const { flags } = useGameFlags();
  const character = characterMap[unit.definition.name];
  const portrait = character ? getCharacterVisuals(character, flags).portrait : undefined;
  const frameAsCharacter = !portrait && (!!character || unit.rosterUnitId !== undefined);
  const fullArt = resolveImagePack(unit.definition.image, {
    ...unit.variables,
    hp: unit.hp,
    maxhp: unit.maxhp,
    barrier: unit.barrier,
  }).idle;
  const bonuses = useMemo(
    () =>
      snapshot ? new BattleSimulation(catalogue, snapshot).getStatBonuses(unit.id) : undefined,
    [catalogue, snapshot, unit.id],
  );
  const actor = snapshot?.actors.find((entry) => entry.id === unit.id);
  // Hostile resource builders include marks such as Marrow Fracture and Foretold Debt.
  const hostileResources = useMemo(
    () =>
      new Set(
        Object.values(catalogue.arts).flatMap((art) =>
          art.effects.flatMap((entry) => {
            const effect = entry;
            return effect.kind === 'createBuff' &&
              effect.buff.canStack &&
              getBattleEffectTarget(art, effect) === 'enemy'
              ? [effect.buff.name]
              : [];
          }),
        ),
      ),
    [catalogue.arts],
  );
  const effects: {
    key: string;
    name: string;
    icon: ReactNode;
    value: string;
    debuff: boolean;
  }[] = Object.entries(unit.resources)
    .filter(([, state]) => state.stacks > 0)
    .map(([name, state]) => {
      const resource = catalogue.buffs[name];
      const debuff = hostileResources.has(name);
      return {
        key: `resource-${name}`,
        name: t(resource?.displayName ?? name),
        icon: resource && (
          <Box
            component="img"
            src={resource.icon}
            alt=""
            sx={{
              width: 26,
              height: 26,
              flexShrink: 0,
              borderRadius: '50%',
              border: `2px solid ${CATEGORY_OUTLINE_COLOUR[debuff ? 'affliction' : 'dynamic']}`,
            }}
          />
        ),
        value: formatNumber(state.stacks),
        debuff,
      };
    });
  for (const status of actor?.statuses ?? []) {
    if (status.stacks <= 0 || (status.expires !== undefined && status.expires <= time)) continue;
    const source = snapshot?.actors.find((entry) => entry.id === status.caster);
    const debuff = !!source && source.side !== unit.side;
    effects.push({
      key: `status-${status.id}`,
      name: t(status.definition.displayName ?? status.definition.name),
      icon: (
        <Box
          component="img"
          src={status.definition.icon}
          alt=""
          sx={{
            width: 26,
            height: 26,
            flexShrink: 0,
            borderRadius: '50%',
            border: `2px solid ${CATEGORY_OUTLINE_COLOUR[debuff ? 'affliction' : 'dynamic']}`,
          }}
        />
      ),
      value:
        status.expires !== undefined && Number.isFinite(status.expires)
          ? t('{time}s', {
              time: formatNumber(Math.max(0, status.expires - time)),
            })
          : t('Active'),
      debuff,
    });
  }
  if (actor && actor.stunUntil > time) {
    effects.push({
      key: 'stun',
      name: t('Stunned', undefined, 'buff'),
      icon: <HourglassDisabled sx={{ color: 'error.light', width: 30, flexShrink: 0 }} />,
      value: t('{time}s', { time: formatNumber(actor.stunUntil - time) }),
      debuff: true,
    });
  }
  const stats = [
    {
      label: tr('Health', undefined, 'stat'),
      value: `${formatNumber(unit.hp)} / ${formatNumber(unit.maxhp)}`,
    },
    {
      label: tr('Barrier', undefined, 'stat'),
      value: `${formatNumber(unit.barrier)} / ${formatNumber(unit.maxbarrier)}`,
    },
    { label: tr('Power', undefined, 'combatStat'), value: formatNumber(unit.power) },
    { label: 'Movement speed', value: formatNumber(unit.speed) },
    {
      label: 'Finisher Qi',
      value: `${formatNumber(unit.finisherQi)} / ${formatNumber(unit.maxFinisherQi)}`,
    },
    ...modifierLabels.map(({ stat, label }) => ({
      label,
      value: `${formatNumber(bonuses?.[stat] ?? 0)}%`,
    })),
  ];
  return (
    <BattlePanel
      id="battle-unit-stats"
      role="complementary"
      data-controller-modal
      data-controller-scope="battle-unit-stats"
      aria-label={t('Detailed unit stats')}
      sx={{
        position: 'absolute',
        right: 16,
        top: 64,
        bottom: 104,
        width: 320,
        maxWidth: 'calc(100% - 40px)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'visible',
        p: 0,
        color: 'text.primary',
        fontSize: '93.33%',
        boxShadow: '0 8px 30px #0009',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          pr: 6,
          flexShrink: 0,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            width: 38,
            height: 38,
            flexShrink: 0,
            overflow: 'hidden',
            borderRadius: '50%',
            border: 1,
            borderColor: 'secondary.dark',
            bgcolor: 'background.paper',
          }}
        >
          <img
            src={portrait || getBattlePortraitImage(fullArt)}
            alt=""
            decoding="async"
            draggable={false}
            style={{
              display: 'block',
              position: frameAsCharacter ? 'absolute' : undefined,
              top: frameAsCharacter ? '-2.5%' : undefined,
              left: frameAsCharacter ? '-50%' : undefined,
              width: frameAsCharacter ? '200%' : '100%',
              height: frameAsCharacter ? '200%' : '100%',
              objectFit: portrait || frameAsCharacter ? 'cover' : 'contain',
              objectPosition: frameAsCharacter ? 'center' : 'center bottom',
              transform: portrait || frameAsCharacter ? undefined : 'scale(1.15)',
              transformOrigin: 'center bottom',
            }}
          />
        </Box>
        <Typography
          component="h2"
          sx={{
            fontSize: '125%',
            fontWeight: 600,
            color: 'secondary.main',
            m: 0,
          }}
        >
          {t(unit.definition.displayName ?? unit.definition.name)}
        </Typography>
      </Box>
      <GameCloseButton
        onClose={onClose}
        sx={{
          position: 'absolute',
          right: 10,
          top: 10,
          zIndex: 3,
          width: 34,
          height: 34,
        }}
      />
      <Box
        sx={{
          overflowY: 'auto',
          minHeight: 0,
          scrollbarGutter: 'stable',
          p: 2,
          pt: 1.5,
        }}
      >
        <dl style={{ margin: 0, fontSize: 'inherit' }}>
          {stats.map(({ label, value }) => (
            <StatsRow key={t(label)} label={t(label)} value={value} />
          ))}
        </dl>
        <Typography
          component="h3"
          sx={{
            fontSize: '110%',
            fontWeight: 600,
            color: 'secondary.main',
            mt: 2,
            mb: 1,
          }}
        >
          {t('Battle arts')}
        </Typography>
        <dl style={{ margin: 0, fontSize: 'inherit' }}>
          {battleSlots.map((slot) => {
            const art = unit.definition.arts[slot];
            if (!art) return null;
            const remaining = Math.max(0, (unit.cooldowns[art.name] ?? 0) - time);
            return (
              <StatsRow
                key={slot}
                label={t(art.displayName ?? art.name)}
                icon={
                  <GameTooltip
                    placement="avoid"
                    provider={() => <BattleArtTooltip art={art} unit={unit} />}
                  >
                    <BattleArtIcon type={slot} icon={art.icon} school={art.school} size={30} />
                  </GameTooltip>
                }
                value={
                  slot === 'lifesaving'
                    ? t(unit.lifesavingUsed ? 'Used this battle' : 'Available')
                    : remaining > 0
                      ? t('{time}s cooldown', { time: formatNumber(remaining) })
                      : t('Ready')
                }
              />
            );
          })}
        </dl>
        {actor?.cast && (
          <Typography component="p" sx={{ mt: 1 }}>
            {t('Preparing {art}: {time}s', {
              art: t(actor.cast.context.art.displayName ?? actor.cast.context.art.name),
              time: formatNumber(Math.max(0, actor.cast.ends - time)),
            })}
          </Typography>
        )}
        {[false, true].map((debuff) => {
          const entries = effects.filter((effect) => effect.debuff === debuff);
          return (
            <Box component="section" key={debuff ? 'debuffs' : 'buffs'}>
              <Typography
                component="h3"
                sx={{
                  fontSize: '110%',
                  fontWeight: 600,
                  color: debuff ? 'error.light' : 'success.light',
                  mt: 2,
                  mb: 1,
                }}
              >
                {t(debuff ? 'Debuffs' : 'Buffs')}
              </Typography>
              {entries.length > 0 ? (
                <dl style={{ margin: 0, fontSize: 'inherit' }}>
                  {entries.map((effect) => (
                    <StatsRow
                      key={effect.key}
                      label={effect.name}
                      icon={effect.icon}
                      value={effect.value}
                    />
                  ))}
                </dl>
              ) : (
                <Typography sx={{ color: 'text.secondary', fontSize: 'inherit', px: 1 }}>
                  {t('None')}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </BattlePanel>
  );
}
