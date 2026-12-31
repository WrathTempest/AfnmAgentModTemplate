import React from 'react';
import { Avatar, Box, Tab, Typography } from '@mui/material';
import type { EnemyEntity, CombatEntity, AutoUseItem } from '../../types/entity';
import type { ItemDesc } from '../../types/item';
import type { ServerRosterEntry } from '../../data/patreon/patreonSupporters';
import { GameDialog } from '../../components/game/GameDialog';
import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import ItemComponent from '../../components/game/ItemComponent';
import { getFullItem } from '../../util/getFullItem';
import { lifeformMap } from '../../data/life/forms/forms';
import { essenceMap } from '../../data/life/essence/essences';
import {
  getRuleBlocks,
  formatRuleBlocksText,
  getRulePreviewText,
} from '../../util/storedRuleUtils';
import { t } from '../../util/translation';
import { getStanceConditionPreviewText } from '../combat/stanceConditionPreview';
import { ChallengerStatsDialog } from './ChallengerStatsDialog';

interface ChallengerStancesDialogProps {
  enemy: EnemyEntity;
  combatEntity: CombatEntity;
  entry?: ServerRosterEntry;
  onClose: () => void;
}

const BuildSection: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, flexShrink: 0 }}>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 1,
        borderBottom: '1px solid rgba(180,130,40,0.25)',
        pb: 0.5,
      }}
    >
      <Typography sx={{ fontFamily: 'fancyFont', color: 'goldenrod', fontSize: '110%' }}>
        {title}
      </Typography>
      {subtitle && <Typography sx={{ fontSize: '88%', opacity: 0.5 }}>{subtitle}</Typography>}
    </Box>
    {children}
  </Box>
);

const EquipmentItem: React.FC<{ slot: string; item: ItemDesc; entity: CombatEntity }> = ({
  slot,
  item: desc,
  entity,
}) => {
  const item = getFullItem(desc);
  return (
    <Box
      sx={{ width: 128, display: 'flex', alignItems: 'center', flexDirection: 'column', gap: 0.35 }}
    >
      <Typography sx={{ fontSize: '78%', opacity: 0.5, textAlign: 'center' }}>{slot}</Typography>
      <GameTooltip
        provider={() => (
          <ItemTooltip
            item={item}
            equipped={undefined}
            entity={entity}
            craftingEntity={undefined}
            player={undefined}
          />
        )}
      >
        <Box>
          <ItemComponent
            item={item}
            equipped={false}
            size="52px"
            hideKnown
            hideFavouriteOverlay
            removeOverlays
          />
        </Box>
      </GameTooltip>
      <Typography
        title={t(item.displayName ?? item.name)}
        sx={{
          width: '100%',
          fontSize: '78%',
          textAlign: 'center',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {t(item.displayName ?? item.name)}
      </Typography>
    </Box>
  );
};

export const ChallengerStancesDialog: React.FC<ChallengerStancesDialogProps> = ({
  enemy,
  combatEntity,
  entry,
  onClose,
}) => {
  const [showStats, setShowStats] = React.useState(false);
  const [showLifeform, setShowLifeform] = React.useState(false);
  const equipmentItems: { slot: string; item: ItemDesc }[] = [];
  if (enemy.clothing)
    equipmentItems.push({ slot: t('Clothing', {}, 'itemKind'), item: enemy.clothing });
  if (enemy.mount) equipmentItems.push({ slot: t('Mount', {}, 'itemKind'), item: enemy.mount });
  (enemy.talismans ?? []).forEach((item, index) => {
    equipmentItems.push({ slot: `${t('Talisman', {}, 'itemKind')} ${index + 1}`, item });
  });
  (enemy.artefacts ?? []).forEach((item, index) => {
    equipmentItems.push({ slot: `${t('Artefact', {}, 'itemKind')} ${index + 1}`, item });
  });
  const condensationArt = entry?.breakthrough?.qiCondensation?.art;
  if (condensationArt) {
    equipmentItems.push({ slot: t('Condensation Art', {}, 'itemKind'), item: condensationArt });
  }
  const autoUseItems = (entry?.currentAutoUseLoadout?.slots ?? []).filter(
    (slot): slot is AutoUseItem & { item: string } =>
      typeof slot.item === 'string' && slot.item.length > 0,
  );
  const storedStances = enemy.playerStyleStances ?? [];
  const conditionalCycles = enemy.playerStyleCycles ?? [];
  const lifeform = entry?.lifeform;
  const lifeformEntity = combatEntity.party?.[0];
  const lifeformCycles = lifeform?.currentStyle?.conditionalCycles ?? [];
  const assignedEssences = Object.entries(lifeform?.assignedTiers ?? {})
    .filter(([, tier]) => tier > 0)
    .sort(([first], [second]) => first.localeCompare(second));
  const primaryForm = lifeform ? lifeformMap[lifeform.primarySpecies] : undefined;
  const secondaryForm = lifeform ? lifeformMap[lifeform.secondarySpecies] : undefined;

  return (
    <>
      <GameDialog
        id="challenger-stances"
        title={t("{name}'s Build", { name: t(enemy.displayName ?? enemy.name) })}
        onClose={onClose}
        showBackdrop
        width="lg"
        height="84vh"
        removePad
      >
        {lifeform && (
          <ScrollableTabs
            value={showLifeform ? 'lifeform' : 'build'}
            onChange={(_event: React.SyntheticEvent, value: string) => {
              if (value === 'build' || value === 'lifeform') setShowLifeform(value === 'lifeform');
            }}
            variant="fullWidth"
            sx={{
              pt: 1,
              borderBottom: '1px solid rgba(180,130,40,0.25)',
              '& .MuiTab-root': { color: 'rgba(240,210,120,0.65)', fontFamily: 'fancyFont' },
              '& .Mui-selected': { color: 'goldenrod' },
              '& .MuiTabs-indicator': { backgroundColor: 'goldenrod' },
            }}
          >
            <Tab value="build" label={t('Show Build')} />
            <Tab value="lifeform" label={t('Show Lifeform')} />
          </ScrollableTabs>
        )}
        <Box
          sx={{
            display: showLifeform ? 'none' : 'flex',
            flexDirection: 'column',
            gap: 1.5,
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            px: 3,
            py: 2,
          }}
        >
          <BuildSection title={t('Equipment')}>
            {equipmentItems.length > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
                {equipmentItems.map(({ slot, item }) => (
                  <EquipmentItem
                    key={`${slot}-${item.name}`}
                    slot={slot}
                    item={item}
                    entity={combatEntity}
                  />
                ))}
              </Box>
            ) : (
              <Typography sx={{ opacity: 0.45 }}>{t('None equipped')}</Typography>
            )}
          </BuildSection>

          <BuildSection title={t('Auto-use items')}>
            {autoUseItems.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                {autoUseItems.map((slot, index) => {
                  const item = getFullItem({ name: slot.item });
                  const conditions = formatRuleBlocksText(getRuleBlocks(slot));
                  return (
                    <Box
                      key={`${slot.item}-${index}`}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.25,
                        p: 0.75,
                        background: 'rgba(255,255,255,0.035)',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      <GameTooltip
                        provider={() => (
                          <>
                            <ItemTooltip
                              item={item}
                              equipped={undefined}
                              entity={combatEntity}
                              craftingEntity={undefined}
                              player={undefined}
                            />
                            <GameTooltipBox>
                              <Typography>
                                {conditions
                                  ? t('Condition: {condition}', { condition: conditions })
                                  : t('Always use')}
                              </Typography>
                            </GameTooltipBox>
                          </>
                        )}
                      >
                        <Box sx={{ flexShrink: 0 }}>
                          <ItemComponent
                            item={item}
                            equipped={false}
                            size="44px"
                            hideKnown
                            hideFavouriteOverlay
                            removeOverlays
                          />
                        </Box>
                      </GameTooltip>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography>{t(item.displayName ?? item.name)}</Typography>
                        <Typography sx={{ fontSize: '85%', opacity: 0.6 }}>
                          {conditions
                            ? t('Condition: {condition}', { condition: conditions })
                            : t('Always use')}
                          {slot.maxCount !== undefined && slot.maxCount > 0
                            ? ` · ${t('Max per combat: {maxCount}', { maxCount: slot.maxCount })}`
                            : ''}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Typography sx={{ opacity: 0.45 }}>{t('None configured')}</Typography>
            )}
          </BuildSection>

          <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
            <GameButton onClick={() => setShowStats(true)}>{t('View Stats')}</GameButton>
          </Box>

          <BuildSection
            title={t('Style')}
            subtitle={entry?.currentStyle?.name ? t(entry.currentStyle.name) : undefined}
          >
            {enemy.stances.map((stance, stanceIndex) => {
              const storedStance = storedStances[stanceIndex];
              const ruleText = storedStance
                ? (getStanceConditionPreviewText(storedStance, conditionalCycles) ??
                  t('Unassigned'))
                : t('Unassigned');

              return (
                <Box
                  key={`${stance.name}-${stanceIndex}`}
                  sx={{
                    flexShrink: 0,
                    border: '1px solid rgba(180,130,40,0.25)',
                    background: 'rgba(0,0,0,0.2)',
                    px: 1.5,
                    py: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: 'fancyFont',
                      color: 'rgba(240,210,120,0.9)',
                      mb: 0.75,
                    }}
                  >
                    {t(stance.displayName ?? stance.name)}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                    {stance.techniques.map((technique, techniqueIndex) => (
                      <GameTooltip
                        key={`${technique.name}-${techniqueIndex}`}
                        placement="avoid"
                        provider={() => (
                          <TechniqueTooltip
                            technique={technique}
                            entity={combatEntity}
                            opponent={undefined}
                          />
                        )}
                      >
                        <Box component="span" aria-label={t(technique.name)}>
                          <TechniqueAvatar
                            technique={technique}
                            entity={combatEntity}
                            size="small"
                          />
                        </Box>
                      </GameTooltip>
                    ))}
                  </Box>
                  <Typography sx={{ mt: 0.75, fontSize: '88%', opacity: 0.65 }}>
                    {ruleText}
                  </Typography>
                </Box>
              );
            })}
            {conditionalCycles.length > 0 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 1 }}>
                <Typography sx={{ fontWeight: 600, opacity: 0.7 }}>
                  {t('Conditional Cycles')}
                </Typography>
                {conditionalCycles.map((cycle) => (
                  <Box
                    key={cycle.id}
                    sx={{ px: 1.25, py: 0.75, background: 'rgba(255,255,255,0.035)' }}
                  >
                    <Typography>{cycle.name}</Typography>
                    <Typography sx={{ fontSize: '88%', opacity: 0.65 }}>
                      {formatRuleBlocksText(getRuleBlocks(cycle)) || t('Always active')}
                      {cycle.maxCount !== undefined && cycle.maxCount > 0
                        ? ` · ${t('Max per combat: {maxCount}', { maxCount: cycle.maxCount })}`
                        : ''}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </BuildSection>
        </Box>
        {lifeform && (
          <Box
            sx={{
              display: showLifeform ? 'flex' : 'none',
              flexDirection: 'column',
              gap: 0.75,
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              px: 3,
              pt: 1,
              pb: 5,
            }}
          >
            <BuildSection title={t('Lifeform')}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {primaryForm && <Avatar src={primaryForm.image} sx={{ width: 56, height: 56 }} />}
                <Box>
                  <Typography sx={{ fontFamily: 'fancyFont', fontSize: '120%' }}>
                    {t(lifeform.name ?? primaryForm?.role ?? lifeform.primarySpecies)}
                  </Typography>
                  <Typography sx={{ opacity: 0.65 }}>
                    {t('Primary')}: {t(primaryForm?.species ?? lifeform.primarySpecies)}
                    {secondaryForm ? ` · ${t('Secondary')}: ${t(secondaryForm.species)}` : ''}
                  </Typography>
                </Box>
              </Box>
            </BuildSection>

            <BuildSection title={t('Essences')}>
              {assignedEssences.length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
                  {assignedEssences.map(([name, tier]) => {
                    const item = getFullItem({ name });
                    const essence = essenceMap[name];
                    return (
                      <Box key={name} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 150 }}>
                        <GameTooltip
                          provider={() => (
                            <ItemTooltip
                              item={item}
                              equipped={undefined}
                              entity={lifeformEntity ?? combatEntity}
                              craftingEntity={undefined}
                              player={undefined}
                            />
                          )}
                        >
                          <Box>
                            <ItemComponent
                              item={item}
                              equipped={false}
                              size="40px"
                              hideKnown
                              hideFavouriteOverlay
                              removeOverlays
                            />
                          </Box>
                        </GameTooltip>
                        <Box>
                          <Typography>{t(essence?.displayName ?? item.displayName ?? name)}</Typography>
                          <Typography sx={{ fontSize: '85%', opacity: 0.6 }}>
                            {t('Tier {tier}', { tier: String(tier) })}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              ) : (
                <Typography sx={{ opacity: 0.45 }}>{t('None assigned')}</Typography>
              )}
            </BuildSection>

            <BuildSection
              title={t('Style')}
              subtitle={lifeform.currentStyle?.name ? t(lifeform.currentStyle.name) : undefined}
            >
              {(lifeformEntity?.stances ?? []).length > 0 ? (
                (lifeformEntity?.stances ?? []).map((stance, stanceIndex) => {
                  const rule = lifeform.stances[stanceIndex]?.stanceRule;
                  const cycle = rule?.kind === 'conditionalRotation'
                    ? lifeformCycles.find((candidate) => candidate.id === rule.cycleId)
                    : undefined;
                  const ruleText = rule?.kind === 'conditionalRotation'
                    ? t('Conditional Cycle: {name}, Position {position}', {
                        name: cycle?.name ?? t('Unnamed Cycle'),
                        position: rule.position + 1,
                      })
                    : rule
                      ? getRulePreviewText(rule)
                      : t('Unassigned');

                  return (
                    <Box
                      key={`${stance.name}-${stanceIndex}`}
                      sx={{
                        flexShrink: 0,
                        border: '1px solid rgba(180,130,40,0.25)',
                        background: 'rgba(0,0,0,0.2)',
                        px: 1.5,
                        py: 0.5,
                      }}
                    >
                      <Typography sx={{ fontFamily: 'fancyFont', color: 'rgba(240,210,120,0.9)', mb: 0.75 }}>
                        {t(stance.displayName ?? stance.name)}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                        {stance.techniques.map((technique, techniqueIndex) => (
                          <GameTooltip
                            key={`${technique.name}-${techniqueIndex}`}
                            placement="avoid"
                            provider={() => (
                              <TechniqueTooltip technique={technique} entity={lifeformEntity ?? combatEntity} opponent={undefined} />
                            )}
                          >
                            <Box component="span" aria-label={t(technique.name)}>
                              <TechniqueAvatar technique={technique} entity={lifeformEntity ?? combatEntity} size="small" />
                            </Box>
                          </GameTooltip>
                        ))}
                      </Box>
                      <Typography sx={{ mt: 0.75, fontSize: '88%', opacity: 0.65 }}>{ruleText}</Typography>
                    </Box>
                  );
                })
              ) : (
                <Typography sx={{ opacity: 0.45 }}>{t('No style configured')}</Typography>
              )}
              {lifeformCycles.length > 0 && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 1 }}>
                  <Typography sx={{ fontWeight: 600, opacity: 0.7 }}>{t('Conditional Cycles')}</Typography>
                  {lifeformCycles.map((cycle) => (
                    <Box key={cycle.id} sx={{ px: 1.25, py: 0.75, background: 'rgba(255,255,255,0.035)' }}>
                      <Typography>{cycle.name}</Typography>
                      <Typography sx={{ fontSize: '88%', opacity: 0.65 }}>
                        {formatRuleBlocksText(getRuleBlocks(cycle)) || t('Always active')}
                        {cycle.maxCount !== undefined && cycle.maxCount > 0
                          ? ` · ${t('Max per combat: {maxCount}', { maxCount: cycle.maxCount })}`
                          : ''}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </BuildSection>

            <BuildSection title={t('Stat Buffs')}>
              {(lifeformEntity?.buffs ?? []).length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {(lifeformEntity?.buffs ?? []).map((buff, index) => (
                    <GameTooltip
                      key={`${buff.name}-${index}`}
                      provider={() => <BuffTooltip buff={buff} entity={lifeformEntity ?? combatEntity} />}
                    >
                      <Avatar
                        alt={t(buff.displayName ?? buff.name)}
                        src={buff.icon}
                        sx={{ width: 44, height: 44, border: '1px solid rgba(180,130,40,0.6)', cursor: 'pointer' }}
                      />
                    </GameTooltip>
                  ))}
                </Box>
              ) : (
                <Typography sx={{ opacity: 0.45 }}>{t('None')}</Typography>
              )}
            </BuildSection>
          </Box>
        )}
      </GameDialog>
      {showStats && (
        <ChallengerStatsDialog
          enemy={enemy}
          entry={entry}
          combatEntity={combatEntity}
          onClose={() => setShowStats(false)}
        />
      )}
    </>
  );
};
