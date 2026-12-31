import { DoubleArrow } from '@mui/icons-material';
import { Box, Divider, Typography } from '@mui/material';
import { useState } from 'react';
import { CombatEntity } from '../../../types/entity';
import { KnownTechnique, Technique } from '../../../types/technique';
import { PowerBuckets } from '../../../util/calculatePower';
import { getTechniqueTooltipString } from '../../../util/getTechniqueTooltipString';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { EnhanceTechniqueDialog } from './EnhanceTechniqueDialog';
import { TechniqueAvatar } from './TechniqueAvatar';
import { GameIconButton } from '../../mui/GameIconButton';
import { TechniqueStanceUsage } from './TechniqueStanceUsage';

interface TechniqueMasteryHeaderProps {
  technique: KnownTechnique;
  actual: Technique;
  entity: CombatEntity;
  variables: Record<string, number>;
  powerBuckets: PowerBuckets;
}

export const TechniqueMasteryHeader: React.FC<TechniqueMasteryHeaderProps> = ({
  technique,
  actual,
  entity,
  variables,
  powerBuckets,
}) => {
  const playSfx = usePlaySfx();
  const [showEnhanceDialog, setShowEnhanceDialog] = useState<boolean>(false);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          mx: 2,
        }}
      >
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
            <GameTooltip
              provider={() => (
                <TechniqueTooltip
                  technique={{ ...actual, enhancement: technique.enhancement }}
                  entity={entity}
                  opponent={undefined}
                />
              )}
            >
              <TechniqueAvatar technique={actual} entity={entity} size="large" />
            </GameTooltip>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                ml: 3,
              }}
            >
              <Typography
                sx={{
                  fontSize: '250%',
                  fontWeight: 600,
                }}
              >
                {t(actual.displayName ?? actual.name)}
                {technique.enhancement ? ' +' + technique.enhancement : ''}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              ml: '90px',
            }}
          >
            {parseTooltipLine(getTechniqueTooltipString(actual, { entity, variables }))}
            <TechniqueStanceUsage techniqueName={technique.name} />
          </Box>
        </Box>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignSelf: 'center',
            mr: 2,
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
            }}
          >
            {t('Enhance')}
          </Typography>
          <GameIconButton
            onClick={() => {
              setShowEnhanceDialog(true);
              playSfx('Confirm');
            }}
            sx={{
              alignSelf: 'center',
            }}
          >
            <DoubleArrow sx={{ transform: 'rotate(-90deg)' }} />
          </GameIconButton>
        </Box>
      </Box>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
        }}
      >
        <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            mx: 3,
          }}
        >
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {t('Technique Mastery')}
          </Typography>
        </Box>
        <Divider sx={{ flexGrow: 1, alignSelf: 'center' }} />
      </Box>
      {showEnhanceDialog && (
        <EnhanceTechniqueDialog
          technique={technique}
          actual={actual}
          entity={entity}
          variables={variables}
          powerBuckets={powerBuckets}
          onClose={() => setShowEnhanceDialog(false)}
        />
      )}
    </>
  );
};
