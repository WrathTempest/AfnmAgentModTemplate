import React from 'react';
import { Box, Typography } from '@mui/material';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { fallenStarThreat } from '../../data/tutorial/tutorialIds';
import { BuffDisplay } from './BuffDisplay';
import { Buff, realmToTier } from '../../types';
import { PlayerEntity } from '../../types';
import { FallenStarData } from '../../types/fallenStar';
import { fallenStarMap, fallenStars } from '../../data/fallenStar/fallenStar';
import { t } from '../../util/translation';
import { BreakthroughState } from '../../types/breakthrough';

interface StarContentProps {
  fallenStar: FallenStarData;
  slicedBuffs: Buff[];
  player: PlayerEntity;
  breakthrough: BreakthroughState;
}

export const StarContent: React.FC<StarContentProps> = ({
  fallenStar,
  slicedBuffs,
  player,
  breakthrough,
}) => {
  const currentStar = fallenStarMap[fallenStar.chosenStar ?? ''];

  return (
    <>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          component="img"
          src={currentStar.image}
          sx={{
            width: '600px',
            height: '600px',
          }}
        />
      </Box>

      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
        }}
      >
        <TutorialWrapper elementId={fallenStarThreat}>
          <Typography
            sx={{
              textAlign: 'center',
              color: '#ff9175',
              fontSize: '300%',
              pt: '250px',
              fontWeight: 600,
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              zIndex: 1000,

              textShadow:
                '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
            }}
          >
            {t('{percent}% Threat', { percent: fallenStar.remainingThreatPercentage })}
          </Typography>
        </TutorialWrapper>
        <Typography
          sx={{
            textAlign: 'center',
            color: '#ff9175',
            fontSize: '150%',
            fontWeight: 600,
            fontFamily: 'fancyFont',
            whiteSpace: 'nowrap',
            mt: '-10px',
            zIndex: 999,

            textShadow:
              '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
          }}
        >
          {t('Realm: {realm}', {
            realm:
              realmToTier[
                fallenStars.find((s) => s.name === fallenStar.chosenStar)?.realm ?? 'pillarCreation'
              ],
          })}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 2,
            gap: 1,
          }}
        >
          <BuffDisplay
            buffs={slicedBuffs}
            showCountered={false}
            player={player}
            breakthrough={breakthrough}
          />
        </Box>
      </Box>
    </>
  );
};
