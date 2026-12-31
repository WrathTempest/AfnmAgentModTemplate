import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useMemo } from 'react';
import { FlagOutlined, PlayArrow } from '@mui/icons-material';
import { GameDialog } from '../../components/game/GameDialog';
import PlayerComponent from '../../components/game/PlayerComponent';
import { HealthBar } from '../../components/game/HealthBar';
import { computeHealthBarPercent } from '../../components/game/healthBarPercent';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { GameButton } from '../../components/mui/GameButton';
import background from '../../assets/screens/trainingGround/bg.png';
import { sectDiscipleVisuals } from '../../data/sect/sectDiscipleVisuals';
import type { AppDispatch, RootState } from '../../store';
import { clearPendingGuidanceTrial, initCombat } from '../../store/slices/combatSlice';
import { updateBuildingState } from '../../store/slices/locationSlice';
import { removeQuest, saveGuidanceStyles } from '../../store/slices/questSlice';
import { navigate } from '../../store/slices/screenSlice';
import { saveDiscipleGuidance } from '../../store/slices/sectSlice';
import type { MissionBuildingState } from '../../types/location';
import { realmToName } from '../../types/realm';
import { elementToName } from '../../types/element';
import { t } from '../../util/translation';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { beastPuppetTypes } from '../trainingGround/beastPuppetData';
import {
  guidanceTechniquePoolVersion,
  guidanceProfileForRealm,
  makeGuidanceCombat,
  prepareDiscipleGuidance,
} from './guidanceData';
import { DiscipleGuidanceStore } from './DiscipleGuidanceStore';
import { DiscipleGuidanceStances } from './DiscipleGuidanceStances';

export const DiscipleGuidanceScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { flags } = useGameFlags();
  const questName = useSelector((state: RootState) => state.screen.selectedGuidanceQuest);
  const quest = useSelector((state: RootState) =>
    state.quests.quests.find((entry) => entry.name === questName),
  );
  const disciple = useSelector((state: RootState) =>
    state.sect.disciples.find((entry) => entry.id === quest?.guidance?.discipleId),
  );
  const trial = useSelector((state: RootState) => state.combat.pendingGuidanceTrial);
  const location = useSelector((state: RootState) => state.location);
  const puppet = beastPuppetTypes.find((entry) => entry.id === quest?.guidance?.puppetId);
  const profile = useMemo(() => disciple && guidanceProfileForRealm(disciple), [disciple]);
  const result = trial?.questName === quest?.name ? trial?.won : undefined;
  const performance = trial?.questName === quest?.name ? trial?.performance : undefined;

  useEffect(() => {
    if (!disciple || !profile) return;
    if (
      profile.techniquePoolVersion === guidanceTechniquePoolVersion &&
      profile === disciple.guidance
    )
      return;
    dispatch(
      saveDiscipleGuidance({
        discipleId: disciple.id,
        guidance: prepareDiscipleGuidance(disciple, { newRequest: false }),
      }),
    );
  }, [disciple, profile, dispatch]);

  const leave = () => {
    dispatch(clearPendingGuidanceTrial());
    dispatch(navigate('location'));
  };

  const giveUp = () => {
    if (!quest) return;
    const missionLocation = Object.entries(location.locations).find(([, entry]) => {
      const building = entry.buildingState?.mission;
      return (
        building?.kind === 'mission' &&
        building.accepted.some((mission) => mission.quest === quest.name)
      );
    });
    const building = missionLocation?.[1].buildingState?.mission;
    if (missionLocation && building?.kind === 'mission') {
      const state: MissionBuildingState = {
        ...building,
        accepted: building.accepted.filter((mission) => mission.quest !== quest.name),
      };
      dispatch(updateBuildingState({ location: missionLocation[0], building: 'mission', state }));
    }
    dispatch(removeQuest(quest.name));
    leave();
  };

  const startTrial = () => {
    if (!disciple || !profile || !puppet || !quest || !quest.guidance) return;
    if (quest.guidance.completed) return;
    if (!profile.style.stances.some((stance) => stance.techniques.some(Boolean))) return;
    dispatch(clearPendingGuidanceTrial());
    dispatch(
      initCombat({
        ...makeGuidanceCombat(
          disciple,
          profile,
          puppet,
          quest.guidance.targetTier,
          flags,
          quest.guidance.weakeningFactor,
        ),
        background,
        pendingGuidanceTrial: { questName: quest.name },
        combatTitle: t('{name} Trials a Beast Puppet', {
          name: `${disciple.forename} ${disciple.surname}`,
        }),
      }),
    );
  };

  return (
    <Box sx={{ position: 'relative', flexGrow: 1 }}>
      <BackgroundImage image={background} screenEffect="dust" />
      <GameDialog
        id="disciple-guidance"
        title={t('Disciple Guidance', undefined, 'screenLabel')}
        onClose={leave}
        width="lg"
      >
        {!quest || !quest.guidance || !disciple || !profile || !puppet ? (
          <Box sx={{ textAlign: 'center' }}>
            <Typography>{t('This guidance request is no longer available.')}</Typography>
            <GameButton onClick={quest ? giveUp : leave}>{t('Return to Location')}</GameButton>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              minHeight: 0,
              gap: 2,
              mb: 1,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 3,
                pb: 2,
                borderBottom: '1px solid rgba(128,128,128,0.3)',
                flexShrink: 0,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 240 }}>
                <Box
                  component="img"
                  src={sectDiscipleVisuals[disciple.visualId].portrait}
                  alt={`${disciple.forename} ${disciple.surname}`}
                  sx={{ width: 80, height: 100, objectFit: 'contain' }}
                />
                <Box>
                  <Typography sx={{ fontSize: '170%', fontWeight: 600 }}>
                    {disciple.forename} {disciple.surname}
                  </Typography>
                  <Typography>
                    {t('{realm} Late', { realm: realmToName[disciple.realm] })} ·{' '}
                    {t(elementToName[disciple.school], {}, 'element')}
                  </Typography>
                  {result !== true && !quest.guidance.completed && (
                    <DiscipleGuidanceStore
                      disciple={disciple}
                      profile={profile}
                      styles={quest.guidance.storedStyles ?? []}
                      onChange={(guidance) =>
                        dispatch(saveDiscipleGuidance({ discipleId: disciple.id, guidance }))
                      }
                    />
                  )}
                </Box>
              </Box>
              {performance && (
                <Box
                  role="region"
                  aria-label={t('Last Trial')}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    flex: 1,
                    minWidth: 240,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                    }}
                  >
                    <Typography sx={{ color: '#cbb989' }}>{t('Rounds Survived')}</Typography>
                    <Typography sx={{ fontSize: '150%', color: '#edcd7b' }}>
                      {performance.rounds}
                    </Typography>
                  </Box>
                  <Box sx={{ width: '100%' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 0.5 }}>
                      <Typography sx={{ color: '#cbb989' }}>
                        {t('Boss Health Remaining')}
                      </Typography>
                      <Typography sx={{ color: '#edcd7b' }}>
                        {t('{percent}%', {
                          percent:
                            Math.round(
                              computeHealthBarPercent(performance.bossHp, performance.bossMaxHp) *
                                10,
                            ) / 10,
                        })}
                      </Typography>
                    </Box>
                    <HealthBar
                      currentHp={performance.bossHp}
                      maxHp={performance.bossMaxHp}
                      width="100%"
                    />
                  </Box>
                </Box>
              )}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 240 }}>
                <Box
                  component="img"
                  src={puppet.image}
                  alt={puppet.name}
                  sx={{
                    width: 80,
                    height: 100,
                    objectFit: 'contain',
                    filter: puppet.isBeast
                      ? 'grayscale(1) sepia(0.8) saturate(0.7) contrast(1.35) brightness(0.9)'
                      : undefined,
                  }}
                />
                <Box>
                  <Typography sx={{ fontSize: '120%', fontWeight: 600 }}>
                    {t(puppet.name)}
                  </Typography>
                  <Typography>
                    {t('Beast puppet trial · Tier {tier}', { tier: quest.guidance.targetTier })}
                  </Typography>
                  {quest.guidance.weakeningFactor !== undefined &&
                    quest.guidance.weakeningFactor < 1 && (
                      <Typography>
                        {t('Puppet health and power {percent}%', {
                          percent: Math.round(quest.guidance.weakeningFactor * 10000) / 100,
                        })}
                      </Typography>
                    )}
                </Box>
              </Box>
            </Box>
            {result === true || quest.guidance.completed ? (
              <Box
                sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', flexGrow: 1 }}
              >
                <Typography sx={{ fontSize: '150%', my: 'auto', py: 2 }}>
                  {t('Trial complete. Return to the Mission Hall to claim your reward.')}
                </Typography>
                <GameButton onClick={leave} fancyBorder sx={{ alignSelf: 'center' }}>
                  {t('Return')}
                </GameButton>
              </Box>
            ) : (
              <>
                <Typography>
                  {result === false
                    ? t('The disciple lost the trial. Revise their stances and try again.')
                    : t(
                        'Edit the disciple’s stances, then start the trial. You can revise their style and retry after a defeat.',
                      )}
                </Typography>
                <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0 }}>
                  <DiscipleGuidanceStances
                    disciple={disciple}
                    guidance={profile}
                    storedStyles={quest.guidance.storedStyles}
                    onChangeStoredStyles={(styles) =>
                      dispatch(saveGuidanceStyles({ questName: quest.name, styles }))
                    }
                    footerLeft={
                      <GameButton
                        onClick={giveUp}
                        startIcon={<FlagOutlined />}
                        sx={{
                          color: '#cbb989',
                          borderColor: '#78613c',
                          fontSize: '100%',
                          py: 0.75,
                        }}
                      >
                        {t('Give Up')}
                      </GameButton>
                    }
                    footerCenter={
                      <GameButton
                        onClick={startTrial}
                        keybinding="Enter"
                        startIcon={<PlayArrow />}
                        fancyBorder
                        sx={{ minWidth: 180, px: 3, py: 1, fontFamily: 'fancyFont' }}
                        disabled={
                          !profile.style.stances.some((stance) => stance.techniques.some(Boolean))
                        }
                      >
                        {result === false ? t('Try Again') : t('Start Trial')}
                      </GameButton>
                    }
                    onChange={(guidance) =>
                      dispatch(saveDiscipleGuidance({ discipleId: disciple.id, guidance }))
                    }
                  />
                </Box>
              </>
            )}
          </Box>
        )}
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'none',
        }}
      >
        <Box sx={{ flexGrow: 1 }} />
        <Box sx={{ display: 'flex' }}>
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
