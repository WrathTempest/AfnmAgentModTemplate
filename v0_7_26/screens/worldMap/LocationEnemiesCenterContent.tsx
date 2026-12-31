import { Typography, Box } from '@mui/material';
import React from 'react';
import {
  GameLocation,
  KillQuestStep,
  QuestProgressState,
  RaidQuestStep,
  realmToTier,
} from '../../types';
import { evalExp } from '../../util/evalExpNoFloor';
import { getCachedUnlockedLocations } from '../../util/unlockedLocations';
import { getQuestCurrentStepFromIndex } from '../../store/slices/questSlice';
import { getKillCount } from '../../util/killTally';
import { t } from '../../util/translation';
import { fallenStars } from '../../data/fallenStar/fallenStar';

interface LocationEnemiesCenterContentProps {
  location: GameLocation;
  cullEnemies: string[];
  questsWithSteps: { quest: QuestProgressState; step: number }[];
  currentStar: { remainingThreatPercentage: number; chosenStar: string } | undefined;
  currentStarData: { image: string; name: string } | undefined;
  starQuests: RaidQuestStep[];
  flags: Record<string, number>;
}

function getExplorationPercentage(
  location: GameLocation,
  flags: Record<string, number>,
): React.ReactNode {
  const { names: unlockedSet } = getCachedUnlockedLocations(flags);

  const explorationLinks = location.unlocks
    .filter((e) => e.exploration)
    .filter((e) => !e.condition || evalExp(e.condition, flags));

  const total = location.explorationStages?.length ?? explorationLinks.length;
  if (!total) return null;

  const linksUnlocked = location.explorationStages
    ? location.explorationStages.filter((condition) => evalExp(condition, flags)).length
    : explorationLinks.filter((e) => unlockedSet.has(e.location.name)).length;

  return (
    <Typography
      sx={{
        color: 'white',
        position: 'absolute',
        top: '75%',
        left: '50%',
        width: '500px',
        textAlign: 'center',
        fontSize: '300%',
        fontWeight: 600,
        fontFamily: 'fancyFont',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        textShadow: '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
      }}
    >
      {t('{percentage}% Explored', {
        percentage: Math.min(Math.floor((linksUnlocked / total) * 100), 100),
      })}
    </Typography>
  );
}

const mapOverlaySx = {
  zIndex: 1000,
  textShadow: '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
};

export const LocationEnemiesCenterContent: React.FC<LocationEnemiesCenterContentProps> = ({
  location,
  cullEnemies,
  questsWithSteps,
  currentStar,
  currentStarData,
  starQuests,
  flags,
}) => {
  const cullTargets = location
    .enemies!.filter((e) => cullEnemies.includes(e.enemy.name))
    .map((e) => e.enemy.name);

  return (
    <>
      {cullTargets.length > 0 && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '0',
            width: '500px',
            textAlign: 'center',
            zIndex: 1000,
          }}
        >
          {cullTargets.map((enemyName) => {
            const matchingStep = questsWithSteps.find(({ quest, step }) => {
              const currentStep = getQuestCurrentStepFromIndex(quest, step);
              return currentStep.kind === 'kill' && currentStep.enemy === enemyName;
            });
            if (!matchingStep) return null;
            const currentStep = getQuestCurrentStepFromIndex(
              matchingStep.quest,
              matchingStep.step,
            ) as KillQuestStep;
            const kills = getKillCount(matchingStep.quest.killTally, enemyName);
            return (
              <Typography
                key={enemyName}
                sx={[
                  {
                    color: '#ff6b6b',
                    fontSize: '160%',
                    fontWeight: 600,
                    fontFamily: 'fancyFont',
                    whiteSpace: 'nowrap',
                  },
                  ...(Array.isArray(mapOverlaySx) ? mapOverlaySx : [mapOverlaySx]),
                ]}
              >
                {t('{name}: {kills}/{required}', {
                  name: enemyName,
                  kills,
                  required: currentStep.amount,
                })}
              </Typography>
            );
          })}
        </Box>
      )}

      {currentStarData && starQuests.length > 0 && (
        <>
          <Box
            component="img"
            src={currentStarData.image}
            sx={{
              position: 'absolute',
              top: '0px',
              left: '50%',
              width: '200px',
              height: '200px',
              transform: 'translateX(-50%)',
              zIndex: 1000,
            }}
          />
          <Typography
            sx={{
              position: 'absolute',
              top: '40px',
              left: '50%',
              width: '500px',
              textAlign: 'center',
              color: '#ff9175',
              fontSize: '200%',
              fontWeight: 600,
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              transform: 'translateX(-50%)',
              ...mapOverlaySx,
            }}
          >
            {t('{percentage}% Threat', {
              percentage: currentStar!.remainingThreatPercentage,
            })}
          </Typography>
          <Typography
            sx={{
              color: 'pink',
              position: 'absolute',
              top: '65%',
              left: '50%',
              width: '500px',
              textAlign: 'center',
              fontSize: '200%',
              fontWeight: 600,
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              transform: 'translateX(-50%)',
              ...mapOverlaySx,
            }}
          >
            {t('Collectors in need')}
          </Typography>
          <Typography
            sx={{
              position: 'absolute',
              top: '140px',
              left: '50%',
              width: '500px',
              textAlign: 'center',
              fontSize: '300%',
              fontWeight: 600,
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              opacity: 0.6,
              transform: 'translateX(-50%)',
              ...mapOverlaySx,
            }}
          >
            {t(
              realmToTier[
                fallenStars.find((s) => s.name === currentStarData!.name)?.realm ?? 'pillarCreation'
              ],
            )}
          </Typography>
        </>
      )}

      {currentStarData && starQuests.length === 0 && (
        <>
          <Box
            component="img"
            src={currentStarData.image}
            sx={{
              position: 'absolute',
              top: '50px',
              left: '50%',
              width: '200px',
              height: '200px',
              transform: 'translateX(-50%)',
              zIndex: 1000,
            }}
          />
          <Typography
            sx={{
              position: 'absolute',
              top: '40px',
              left: '50%',
              width: '500px',
              textAlign: 'center',
              color: '#ff9175',
              fontSize: '200%',
              fontWeight: 600,
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              transform: 'translateX(-50%)',
              ...mapOverlaySx,
            }}
          >
            {t('{percentage}% Threat', {
              percentage: currentStar!.remainingThreatPercentage,
            })}
          </Typography>
          <Typography
            sx={{
              position: 'absolute',
              top: '140px',
              left: '50%',
              width: '500px',
              textAlign: 'center',
              fontSize: '300%',
              fontWeight: 600,
              fontFamily: 'fancyFont',
              whiteSpace: 'nowrap',
              opacity: 0.6,
              transform: 'translateX(-50%)',
              ...mapOverlaySx,
            }}
          >
            {t(
              realmToTier[
                fallenStars.find((s) => s.name === currentStarData!.name)?.realm ?? 'pillarCreation'
              ],
            )}
          </Typography>
        </>
      )}

      {getExplorationPercentage(location, flags)}
    </>
  );
};
