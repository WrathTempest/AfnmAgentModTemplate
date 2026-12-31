import React from 'react';
import { Box, Typography } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import { BuffIcon } from '../../components/game/BuffIcon';
import { CombatEntity, EnemyEntity } from '../../types/entity';
import { combatStatToName, physicalStatToName, physicalStatistics } from '../../types/stat';
import type { CombatStatistic } from '../../types/stat';
import { ServerRosterEntry } from '../../data/patreon/patreonSupporters';
import { getChallengerPhysicalStats } from './challengerPhysicalStats';
import { getEffectivePhysicalStats } from '../../util/getEffectivePhysicalStats';
import { formatNumber } from '../../util/formatNumber';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getPillarCreationStats } from '../../util/getPillarCreationStats';
import { evaluateScaling } from '../../util/evaluateScaling';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { t } from '../../util/translation';
import { realms } from '../../types/realm';

interface ChallengerStatsDialogProps {
  enemy: EnemyEntity;
  entry?: ServerRosterEntry;
  combatEntity: CombatEntity;
  onClose: () => void;
}

const StatCell: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'space-between',
      gap: 1,
      px: 1.25,
      py: 0.75,
      background: 'rgba(255,255,255,0.035)',
      borderBottom: '1px solid rgba(180,130,40,0.2)',
    }}
  >
    <Typography sx={{ opacity: 0.7 }}>{label}</Typography>
    <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
  </Box>
);

const DISPLAYED_COMBAT_STATS = [
  'maxhp',
  'maxbarrier',
  'power',
  'artefactpower',
  'defense',
  'protection',
  'dr',
  'resistance',
  'critchance',
  'critmultiplier',
  'barrierDR',
  'pillsPerRound',
  'qiDroplets',
] satisfies readonly CombatStatistic[];

const percentStats = new Set<CombatStatistic>(['critchance', 'critmultiplier', 'barrierDR']);

export const ChallengerStatsDialog: React.FC<ChallengerStatsDialogProps> = ({
  enemy,
  entry,
  combatEntity,
  onClose,
}) => {
  const physicalStats = getEffectivePhysicalStats(
    getChallengerPhysicalStats(enemy.realm, enemy.realmProgress, entry?.physicalStatRelativeRatios),
    entry?.breakthrough ?? { previous: {} },
  );
  const variables = getVariablesFromEntity(combatEntity).asRecord();
  const pillarBuffs =
    entry?.breakthrough && realms.indexOf(enemy.realm) > realms.indexOf('pillarCreation')
      ? getPillarCreationStats(entry.breakthrough).combatBuffs.map(({ buff, buffStacks }) => ({
          ...buff,
          stacks: evaluateScaling(buffStacks, variables, getTechniqueSlots(enemy.realm)),
        }))
      : [];

  return (
    <GameDialog
      id="challenger-stats"
      title={t("{name}'s Stats", { name: t(enemy.displayName ?? enemy.name) })}
      onClose={onClose}
      showBackdrop
      width="md"
      height="52vh"
      removePad
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          height: '100%',
          overflowY: 'auto',
          px: 3,
          py: 2,
        }}
      >
        <Box>
          <Typography sx={{ fontFamily: 'fancyFont', color: 'goldenrod', mb: 1 }}>
            {t('Physical Stats')}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 1,
            }}
          >
            {physicalStatistics.map((stat) => (
              <StatCell
                key={stat}
                label={t(physicalStatToName[stat], {}, 'physicalStat')}
                value={formatNumber(physicalStats[stat])}
              />
            ))}
          </Box>
        </Box>
        <Box>
          <Typography sx={{ fontFamily: 'fancyFont', color: 'goldenrod', mb: 1 }}>
            {t('Combat Stats')}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 1,
            }}
          >
            {DISPLAYED_COMBAT_STATS.map((stat) => {
              const value = stat === 'power' ? variables.base_power : variables[stat];
              return (
                <StatCell
                  key={stat}
                  label={t(combatStatToName[stat], {}, 'combatStat')}
                  value={`${formatNumber(value)}${percentStats.has(stat) ? '%' : ''}`}
                />
              );
            })}
          </Box>
          {pillarBuffs.length > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 1.5 }}>
              <Typography sx={{ fontFamily: 'fancyFont', color: 'goldenrod' }}>
                {t('Buffs')}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {pillarBuffs.map((buff, index) => (
                  <BuffIcon
                    key={`${buff.name}-${index}`}
                    buff={buff}
                    entity={combatEntity}
                    size={36}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </GameDialog>
  );
};
