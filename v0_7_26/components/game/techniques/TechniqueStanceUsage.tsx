import { Box, Chip, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { t } from '../../../util/translation';

interface TechniqueStanceUsageProps {
  techniqueName: string;
}

export const TechniqueStanceUsage: React.FC<TechniqueStanceUsageProps> = ({ techniqueName }) => {
  const stances = useSelector((state: RootState) => state.player.player.stances);
  const matchingStances = stances.filter((stance) => stance.techniques.includes(techniqueName));

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
      <Typography variant="body2" sx={{ opacity: 0.75 }}>
        {matchingStances.length === 0
          ? t('Not used in any stances')
          : matchingStances.length === 1
            ? t('Used in {count} stance', { count: matchingStances.length })
            : t('Used in {count} stances', { count: matchingStances.length })}
      </Typography>
      {matchingStances.map((stance) => (
        <Chip key={stance.name} label={stance.name} size="small" variant="outlined" />
      ))}
    </Box>
  );
};
