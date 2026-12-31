import { Box, Typography } from '@mui/material';
import React from 'react';
import { rarityToName, realmToName, realmToTier } from '../../types';
import { GameTooltip } from './GameTooltip';
import { TechniqueTooltip } from './TechniqueTooltip';
import { ReactElement, ReactNode } from 'react';
import { techniqueMap } from '../../data/techniques/techniques';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TechniqueAvatar } from '../game/techniques/TechniqueAvatar';
import type { ManualTooltipProps } from '../../types/components';

export const ManualTooltip: React.FC<ManualTooltipProps> = ({
  manual,
  player,
  entity: suppliedEntity,
  isAux,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const entity = suppliedEntity ?? getPlayerCombatEntity();
  const createTechniquePreview = (
    techniqueName: string,
    index: number,
    techniqueList: boolean,
  ): ReactElement => {
    const technique = techniqueMap[techniqueName];

    const techniqueKnown = player?.knownTechniques.find((e) => e.name === techniqueName);

    return (
      <GameTooltip
        key={index}
        provider={() => (
          <TechniqueTooltip
            technique={technique}
            entity={entity}
            opponent={undefined}
          />
        )}
      >
        <Box
          sx={{
            ml: 2,
            position: 'relative',
          }}
        >
          <TechniqueAvatar
            technique={technique}
            entity={entity}
            size="medium"
          />
          {techniqueKnown && techniqueList && (
            <>
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  top: 0,
                  left: 0,
                  background: 'rgba(0,0,0,0.3)',
                  borderRadius: '50%',
                  pointerEvents: 'none',
                }}
              />
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  fontSize: '120%',
                  pointerEvents: 'none',
                  transform: 'translate3d(-50%, -50%, 0) rotate3d(0,0,1,-0.1turn)',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t('Known')}
              </Typography>
            </>
          )}
        </Box>
      </GameTooltip>
    );
  };

  const preview: ReactNode[] = [];

  const styleStances = manual.style.stances;
  const techniques: string[] = [];
  for (const manualStance of styleStances) {
    for (const technique of manualStance.stance) {
      if (!techniques.includes(technique)) {
        techniques.push(technique);
      }
    }
  }

  preview.push(
    <>
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          sx={{
            fontSize: '150%',
            textAlign: 'center',
          }}
        >
          {t('Techniques', undefined, 'itemKindPlural')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          {techniques.map((e, i) => createTechniquePreview(e, i, true))}
        </Box>
      </Box>
    </>,
  );

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {manual.realm !== 'any' && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Typography>
                {t(`${realmToName[manual.realm]} (${realmToTier[manual.realm]})`)}
              </Typography>
            </Box>
          )}
          <ItemHeaderComponent item={manual} />
          {preview}
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(rarityToName[manual.rarity], {}, 'rarity')}</Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('Manual', {}, 'itemKind')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
    </>
  );
};
