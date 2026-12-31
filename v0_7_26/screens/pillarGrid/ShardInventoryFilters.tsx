import { inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import { Search, Tune } from '@mui/icons-material';
import {
  Box,
  Checkbox,
  MenuItem,
  Select,
  TextField,
  Typography,
  InputAdornment,
} from '@mui/material';
import { PopoverButton } from '../../components/mui/PopoverButton';
import { GameButton } from '../../components/mui/GameButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import type { Translatable } from '../../types/translatable';
import { Realm, realmToName } from '../../types/realm';
import {
  EncounterCategory,
  RewardCategory,
  encounterCategoryLabels,
  rewardCategoryLabels,
} from './shardFilterCategories';

export interface ShardInventoryFiltersProps {
  connectionControls?: React.ReactNode;
  detailed: boolean;
  setDetailed: (value: boolean) => void;
  nameFilter: string;
  setNameFilter: (value: string) => void;

  /** Realm dropdown is only meaningful for delve grids (mixed-realm shards). */
  showRealmFilter: boolean;
  realmFilter: Realm | 'all';
  setRealmFilter: (value: Realm | 'all') => void;
  realmOptions: Realm[];

  /** Stability is only meaningful for pillar grids. */
  showStabilityFilter: boolean;
  onlyStability: boolean;
  setOnlyStability: (value: boolean) => void;
  sortBy: 'default' | 'qitherAbsorption' | 'stability';
  setSortBy: (value: 'default' | 'qitherAbsorption' | 'stability') => void;

  /** Distinct bottom-input values present amongst absorber shards. */
  inputQitherOptions: number[];
  inputQitherFilter: number | 'all';
  setInputQitherFilter: (value: number | 'all') => void;

  hideAtLimit: boolean;
  setHideAtLimit: (value: boolean) => void;

  /** Pillar effect categories or delve encounter categories for the current realm. */
  encounterOptions: EncounterCategory[];
  encounterFilters: EncounterCategory[];
  setEncounterFilters: (value: EncounterCategory[]) => void;

  /** Distinct reward pool categories present in any shard's reward steps
   *  (essence, material, shard, technique). The technique category is its own
   *  entry because the techniqueShard pool drops technique items, not grid shards. */
  rewardOptions: RewardCategory[];
  rewardFilters: RewardCategory[];
  setRewardFilters: (value: RewardCategory[]) => void;

  /** True when any filter is set to a non-default value. */
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export const ShardInventoryFilters: React.FC<ShardInventoryFiltersProps> = ({
  connectionControls,
  detailed,
  setDetailed,
  nameFilter,
  setNameFilter,
  showRealmFilter,
  realmFilter,
  setRealmFilter,
  realmOptions,
  showStabilityFilter,
  onlyStability,
  setOnlyStability,
  sortBy,
  setSortBy,
  inputQitherOptions,
  inputQitherFilter,
  setInputQitherFilter,
  hideAtLimit,
  setHideAtLimit,
  encounterOptions,
  encounterFilters,
  setEncounterFilters,
  rewardOptions,
  rewardFilters,
  setRewardFilters,
  hasActiveFilters,
  onClearFilters,
}) => {
  const playSfx = usePlaySfx();

  const renderMultiSelectValue = (selected: string[], labels: Record<string, Translatable>) => {
    if (selected.length === 0) return t('Any');
    return selected.map((v) => t(labels[v] ?? v)).join(', ');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        position: 'sticky',
        top: 0,
        zIndex: 5,
        mb: 1.5,
        py: 0.5,
        background: 'rgba(0, 0, 0, 0.85)',
      }}
      style={{
        width: inlineCssLength(inlineDimension(75 * 3 + 3 * 3)),
      }}
    >
      <TextField
        size="small"
        color="secondary"
        fullWidth
        placeholder={t('Filter shards by name')}
        value={nameFilter}
        onChange={(e) => setNameFilter(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      <PopoverButton
        buttonStyle="icon"
        size="small"
        buttonContent={
          <Tune
            style={{
              color: hasActiveFilters ? '#ffd54a' : 'inherit',
            }}
          />
        }
        tooltip={t('Shard filters')}
      >
        <Box
          sx={{
            m: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            minWidth: 240,
          }}
        >
          <Typography
            sx={{
              fontSize: '150%',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            {t('Shard Filters')}
          </Typography>

          <Box component="label" sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <Checkbox
              color="secondary"
              checked={detailed}
              onChange={(e) => {
                setDetailed(e.target.checked);
                playSfx('ChangeTab');
              }}
            />
            <Typography>{t('Detailed')}</Typography>
          </Box>

          {showRealmFilter && realmOptions.length > 0 && (
            <Select
              value={realmFilter}
              size="small"
              fullWidth
              color="secondary"
              onChange={(e) => {
                setRealmFilter(e.target.value as Realm | 'all');
                playSfx('ChangeTab');
              }}
              aria-label={t('Filter shards by realm')}
            >
              <MenuItem value="all">{t('All Realms')}</MenuItem>
              {realmOptions.map((realm) => (
                <MenuItem key={realm} value={realm}>
                  {t(realmToName[realm], {}, 'realm')}
                </MenuItem>
              ))}
            </Select>
          )}

          {inputQitherOptions.length > 0 && (
            <Select
              value={inputQitherFilter}
              size="small"
              fullWidth
              color="secondary"
              onChange={(e) => {
                const value = e.target.value;
                setInputQitherFilter(value === 'all' ? 'all' : Number(value));
                playSfx('ChangeTab');
              }}
              aria-label={t('Filter absorbers by input qither')}
            >
              <MenuItem value="all">{t('Any input qither')}</MenuItem>
              {inputQitherOptions.map((value) => (
                <MenuItem key={value} value={value}>
                  {t('Input qither: {value}', { value })}
                </MenuItem>
              ))}
            </Select>
          )}

          {encounterOptions.length > 0 && (
            <Select<string[]>
              multiple
              displayEmpty
              size="small"
              fullWidth
              color="secondary"
              value={encounterFilters.length === 0 ? ['all'] : encounterFilters}
              onChange={(e) => {
                const value = e.target.value;
                const selected = typeof value === 'string' ? value.split(',') : value;
                setEncounterFilters(
                  selected[selected.length - 1] === 'all'
                    ? []
                    : encounterOptions.filter((option) => selected.includes(option)),
                );
                playSfx('ChangeTab');
              }}
              renderValue={(selected) =>
                selected.length === 0 || selected.includes('all')
                  ? t('All')
                  : renderMultiSelectValue(selected, encounterCategoryLabels)
              }
              aria-label={t('Filter shards by category')}
            >
              <MenuItem value="all">{t('All')}</MenuItem>
              {encounterOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {t(encounterCategoryLabels[option])}
                </MenuItem>
              ))}
            </Select>
          )}

          {rewardOptions.length > 0 && (
            <Select
              multiple
              size="small"
              fullWidth
              color="secondary"
              value={rewardFilters}
              onChange={(e) => {
                const value = e.target.value;
                setRewardFilters(
                  typeof value === 'string' ? (value.split(',') as RewardCategory[]) : value,
                );
                playSfx('ChangeTab');
              }}
              renderValue={(selected) =>
                renderMultiSelectValue(selected as string[], rewardCategoryLabels)
              }
              aria-label={t('Filter shards by reward type')}
            >
              {rewardOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {t(rewardCategoryLabels[option])}
                </MenuItem>
              ))}
            </Select>
          )}

          {showStabilityFilter && (
            <>
              <Select
                value={sortBy}
                size="small"
                fullWidth
                color="secondary"
                onChange={(e) => {
                  setSortBy(e.target.value as 'default' | 'qitherAbsorption' | 'stability');
                  playSfx('ChangeTab');
                }}
                aria-label={t('Sort shards')}
              >
                <MenuItem value="default">{t('Default shard order')}</MenuItem>
                <MenuItem value="qitherAbsorption">
                  {t('Qither absorption (lowest first)')}
                </MenuItem>
                <MenuItem value="stability">{t('Stability (highest first)')}</MenuItem>
              </Select>
              <Box
                sx={{
                  display: 'flex',
                }}
              >
                <Checkbox
                  color="secondary"
                  checked={onlyStability}
                  onChange={(e) => {
                    setOnlyStability(e.target.checked);
                    playSfx('ChangeTab');
                  }}
                />
                <Typography
                  sx={{
                    alignSelf: 'center',
                  }}
                >
                  {t('Only show stability shards')}
                </Typography>
              </Box>
            </>
          )}

          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Checkbox
              color="secondary"
              checked={hideAtLimit}
              onChange={(e) => {
                setHideAtLimit(e.target.checked);
                playSfx('ChangeTab');
              }}
            />
            <Typography
              sx={{
                alignSelf: 'center',
              }}
            >
              {t('Hide shards at their limit')}
            </Typography>
          </Box>

          {connectionControls && (
            <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.2)', pt: 1 }}>
              <Typography sx={{ fontWeight: 600, mb: 1 }}>{t('Connections')}</Typography>
              {connectionControls}
            </Box>
          )}

          <GameButton
            onClick={() => {
              onClearFilters();
              playSfx('ChangeTab');
            }}
          >
            {t('Clear Filters')}
          </GameButton>
        </Box>
      </PopoverButton>
    </Box>
  );
};
