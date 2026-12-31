import React, { useId } from 'react';
import { Box, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { PillarShardItem } from '../../types';
import { t } from '../../util/translation';
import {
  ShardConnectionFilterState,
  directions,
  connectionCount,
  PortKind,
} from './shardConnectionMatching';

export const ShardConnectionFilters: React.FC<{
  shards: PillarShardItem[];
  filters: ShardConnectionFilterState;
  onChange: (filters: ShardConnectionFilterState) => void;
}> = ({ shards, filters, onChange }) => {
  const id = useId();
  const playSfx = usePlaySfx();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 0.5 }}>
      {(['inputs', 'output'] satisfies PortKind[]).map((kind) => {
        const countLabel = kind === 'inputs' ? t('Input count') : t('Output count');
        const sidesLabel = kind === 'inputs' ? t('Input sides') : t('Output sides');
        const directionKey = kind === 'inputs' ? 'inputDirections' : 'outputDirections';
        const counts = [...new Set(shards.map((shard) => connectionCount(shard, kind)))].sort(
          (a, b) => a - b,
        );
        return (
          <React.Fragment key={kind}>
            <FormControl size="small" fullWidth color="secondary">
              <InputLabel id={`${id}-${kind}-count`}>{countLabel}</InputLabel>
              <Select<number | 'all'>
                labelId={`${id}-${kind}-count`}
                label={countLabel}
                value={filters[kind] ?? 'all'}
                onChange={(event) => {
                  const value = event.target.value;
                  onChange({ ...filters, [kind]: value === 'all' ? null : Number(value) });
                  playSfx('ChangeTab');
                }}
              >
                <MenuItem value="all">{t('All')}</MenuItem>
                {counts.map((count) => (
                  <MenuItem key={count} value={count}>
                    {count}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" fullWidth color="secondary">
              <InputLabel id={`${id}-${kind}-sides`}>{sidesLabel}</InputLabel>
              <Select<string[]>
                multiple
                labelId={`${id}-${kind}-sides`}
                label={sidesLabel}
                value={filters[directionKey].length === 0 ? ['all'] : filters[directionKey]}
                onChange={(event) => {
                  const value = event.target.value;
                  const selected = typeof value === 'string' ? value.split(',') : value;
                  onChange({
                    ...filters,
                    [directionKey]:
                      selected[selected.length - 1] === 'all'
                        ? []
                        : directions
                            .filter(({ direction }) => selected.includes(direction))
                            .map(({ direction }) => direction),
                  });
                  playSfx('ChangeTab');
                }}
                renderValue={(selected) =>
                  selected.length === 0 || selected.includes('all')
                    ? t('All')
                    : directions
                        .filter(({ direction }) => selected.includes(direction))
                        .map(({ label }) => t(label))
                        .join(', ')
                }
              >
                <MenuItem value="all">{t('All')}</MenuItem>
                {directions.map(({ direction, label }) => (
                  <MenuItem key={direction} value={direction}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </React.Fragment>
        );
      })}
      <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
        {t('Match all selected sides as shown on the shard.')}
      </Typography>
    </Box>
  );
};
