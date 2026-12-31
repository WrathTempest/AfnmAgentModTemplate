import {
  activityMasteries,
  masteredIntimateTechnique,
} from '../../util/activityMastery';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import PlayerComponent from '../../components/game/PlayerComponent';
import BackgroundImage from '../../components/mui/BackgroundImage';
import { locationMap } from '../../data/locations/locations';
import type { AppDispatch, RootState } from '../../store';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { characterMap } from '../../data/characters/characters';
import PlayerAvatarComponent from './PlayerAvatarComponent';
import PartnerAvatarComponent from './PartnerAvatarComponent';
import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useActivePlayerPosePack } from '../../components/hooks/useActivePlayerPosePack';
import { DualCultivationMessage } from '../../types/dualCultivation';
import { BindPoint } from './bindPoint';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import {
  cleanupDualCultivation,
  clearMessages,
  executeTechnique,
  failDualCultivation,
} from '../../store/slices/dualCultivationSlice';
import { FloatingMessage } from './FloatingMessage';
import statusFrame from '../../assets/ui/hpPainBar.png';
import { PhaseBarFill } from '../combat/phaseBar';
import { frameSlotPosition } from '../combat/statusFrameLayout';
import { computeHealthBarPercent } from '../../components/game/healthBarPercent';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { MemoTitledBar } from '../crafting/TitledBar';
import { dualCultivationTechniques } from '../../data/dualCultivation/dualCultivationTechniques';
import { IntimateTechniqueComponent } from '../../components/game/IntimateTechniqueComponent';
import DualCultivationVisualEffect from './DualCultivationVisualEffect';
import { DualCultivationResources } from './DualCultivationResources';
import { Settings } from '@mui/icons-material';
import { GameDialog } from '../../components/game/GameDialog';
import { SettingsComponent } from '../../components/game/SettingsComponent';
import { PlayerButton } from '../../components/mui/PlayerButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { evalExp } from '../../util/evalExpNoFloor';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { dualCultivationCompletionStateToName } from '../../types/dualCultivation';
import { GameButton } from '../../components/mui/GameButton';
import { completeDualCultivation } from '../../store/slices/event/eventSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { doneDualCultivation, dualCultivationSuccess } from '../../data/flags/dualCultivationFlags';
import {
  dualCultivationEnergy,
  dualCultivationPain,
  dualCultivationSatisfaction,
  dualCultivationTechniqueList,
} from '../../data/tutorial/tutorialIds';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { getDualCultivationPartnerVisuals, selectDualCultivationArtOverride } from '../../util/getCharacterVisuals';

// Transparent openings in the 1711 × 232 partner frame, as percentages of the artwork.
const SATISFACTION_SLOT = { left: 4.62, top: 29.31, width: 90.77, height: 29.31 };
const PAIN_SLOT = { left: 12.92, top: 62.93, width: 74.17, height: 31.03 };

export const DualCultivationScreen: React.FC = () => {
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const locationData = useSelector((state: RootState) => state.location);
  const eventLocation = useSelector((state: RootState) => state.gameEvent.locationOverride);
  const player = useSelector((state: RootState) => state.player);
  const dualCultivation = useSelector((state: RootState) => state.dualCultivation);
  const tutorialBlocksTooltip = useSelector((state: RootState) => {
    const step = state.tutorial.currentTutorial?.steps[state.tutorial.currentStep];
    return step?.kind === 'general' || step?.kind === 'describe';
  });
  const character = characterMap[dualCultivation.partner?.character ?? ''];
  const allReceivingImages = useMemo(
    () =>
      (character?.dualCultivationImageOverrides ?? []).flatMap(({ receivingImages }) =>
        Object.values(receivingImages ?? {}),
      ),
    [character],
  );
  const analytics = useAnalytics();

  const { flags } = useGameFlags();
  // Player pose variants and partner art conditions share the live session values.
  const dualCultivationLocalVariables = useMemo<Record<string, number>>(() => {
    const progress = dualCultivation.progressState;
    const resources = progress?.resources;
    return {
      energy: progress?.energy ?? 0,
      satisfaction: progress?.satisfaction ?? 0,
      maxEnergy: dualCultivation.partner?.stats.energy ?? 0,
      maxSatisfaction: dualCultivation.partner?.stats.satisfaction ?? 0,
      painThreshold: dualCultivation.partner?.stats.painThreshold ?? 0,
      excitement: resources?.excitement ?? 0,
      harmony: resources?.harmony ?? 0,
      pain: resources?.pain ?? 0,
      rhythm: resources?.rhythm ?? 0,
      turn: progress?.turn ?? 0,
      dualCultivationSucceeded: Number(progress?.completionState === 'success'),
      dualCultivationFailed: Number(progress?.completionState === 'failure'),
    };
  }, [dualCultivation.progressState, dualCultivation.partner]);
  const posePack = useActivePlayerPosePack(player.player, dualCultivationLocalVariables);
  const allGivingImages = useMemo(
    () => (posePack.dualCultivationImageOverrides ?? []).flatMap(override =>
      Object.values(override.givingImages ?? {}),
    ),
    [posePack.dualCultivationImageOverrides],
  );

  const [messages, setMessages] = useState<DualCultivationMessage[]>([]);
  const messagesRef = useRef<DualCultivationMessage[]>(messages);
  messagesRef.current = messages;

  const playerRef = useRef<HTMLElement | undefined>(undefined);
  const partnerRef = useRef<HTMLElement | undefined>(undefined);
  const resourceRef = useRef<HTMLElement | undefined>(undefined);
  const satisfactionRef = useRef<HTMLParagraphElement>(null);
  const energyRef = useRef<HTMLElement | undefined>(undefined);

  const location = locationMap[eventLocation ?? locationData.current];

  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [completionState, setCompletionState] = useState<string | undefined>(undefined);

  useKeybinding(0, {
    Escape: () => {
      if (!showSettings) {
        setShowSettings(true);
        playSfx('PlayerDialogOpen');
      }
    },
  });

  useDiscordPresence(
    character
      ? t('Dual Cultivating with {name}', {
          name: character.name,
        })
      : t('Dual Cultivating'),
  );

  useEffect(() => {
    dispatch(setFlag({ flag: doneDualCultivation, value: 1 }));
  }, []);

  const getPosition = useCallback((bindPoint: BindPoint): DOMRect | undefined => {
    switch (bindPoint) {
      case 'player':
        return playerRef.current?.getBoundingClientRect();
      case 'partner':
        return partnerRef.current?.getBoundingClientRect();
      case 'resource':
        return resourceRef.current?.getBoundingClientRect();
      case 'satisfaction':
        return satisfactionRef.current?.getBoundingClientRect();
      case 'energy':
        return energyRef.current?.getBoundingClientRect();
    }
  }, []);

  const setPosition = (message: DualCultivationMessage) => {
    const rect = getPosition(message.bindPoint);

    if (!rect) {
      return;
    }

    message.position = {
      x: rect.left + rect.width / 2,
      y: rect.top,
    };
  };

  useEffect(() => {
    if (!dualCultivation.progressState) {
      return;
    }

    let modified = false;
    const newMessages = [...messages];
    for (const m of dualCultivation.messages) {
      const message = { ...m };
      setPosition(message);
      if (message.position) {
        newMessages.push(message);
        modified = true;
      }
    }

    if (modified) {
      messagesRef.current = newMessages;
      setMessages(newMessages);
      dispatch(clearMessages());
    }
  }, [dualCultivation]);

  useEffect(() => {
    const delay = 200;

    const interval = setInterval(() => {
      let needsChange = false;
      for (const message of messagesRef.current) {
        message.elapsed = (message.elapsed ?? 0) + delay;
        if (message.elapsed >= message.lifetime) {
          needsChange = true;
        }
      }

      if (needsChange) {
        const newMessages = messagesRef.current.filter((e) => (e.elapsed ?? 0) <= e.lifetime);
        messagesRef.current = newMessages;
        setMessages(newMessages);
      }
    }, delay);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!dualCultivation.progressState || dualCultivation.progressState.completionState) {
      return;
    }

    const validTechniques = dualCultivationTechniques
      .filter((e) => evalExp(e.condition, flags))
      .find((base) => {
        const e=masteredIntimateTechnique(base,activityMasteries(player.player,base),undefined,dualCultivation.progressState?.masteryBuffs);
        const adjustedEnergyCost = Math.floor(
          e.energyCost * (1 - Math.min(0.5, dualCultivation.progressState!.resources.rhythm * 0.1)),
        );

        const canUse =
          e.name !== dualCultivation.progressState!.lastUsedTechnique &&
          dualCultivation.progressState!.energy >= adjustedEnergyCost &&
          (!e.resourceCosts ||
            e.resourceCosts.every(
              (cost) => dualCultivation.progressState!.resources[cost.resource] >= cost.amount,
            ));
        return canUse;
      });

    if (!validTechniques) {
      dispatch(failDualCultivation());
    }
  }, [dualCultivation.progressState]);

  useEffect(() => {
    if (dualCultivation.progressState?.completionState && !completionState) {
      setCompletionState(dualCultivation.progressState.completionState);

      // OPTIMIZED: Single event with success boolean (was: 2 separate events)
      const isSuccess = dualCultivation.progressState.completionState !== 'failure';
      analytics.addDesignEvent(['DualCultivation'], {
        character: dualCultivation.partner?.character,
        success: isSuccess,
        remainingSatisfaction: isSuccess ? undefined : dualCultivation.progressState.satisfaction,
        remainingEnergy: isSuccess ? dualCultivation.progressState.energy : undefined,
      });
      playSfx(isSuccess ? 'Confirm' : 'Cancel');
    }
  }, [dualCultivation.progressState?.completionState]);

  const getBindPointMessages = (bindPoint: string) => {
    return messages
      .filter((e) => e.bindPoint === bindPoint)
      .reverse()
      .map((e, i) => (
        <FloatingMessage
          key={e.id}
          style={cssVariableStyle({
            '--anim': e.lifetime + 'ms',
            left: e.position?.x,
            top: (e.position?.y ?? 0) - i * 25,
          })}
          sx={{
            color: e.color,
            fontWeight: 600,
            fontSize: '150%',
            position: 'fixed',
            transition: '250ms top',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            zIndex: 9999999,
          }}
        >
          {t(e.text)}
        </FloatingMessage>
      ));
  };

  const getMessages = () => {
    const bindPoints = new Set<string>();
    for (const message of messages) {
      bindPoints.add(message.bindPoint);
    }

    const output: ReactNode[] = [];
    for (const bindPoint of bindPoints) {
      output.push(getBindPointMessages(bindPoint));
    }

    return output;
  };

  if (!dualCultivation.progressState || !dualCultivation.partner || !character) {
    return null;
  }

  const playerVisuals = selectDualCultivationArtOverride(
    posePack.dualCultivationImageOverrides,
    flags,
    dualCultivationLocalVariables,
    dualCultivation.progressState.lastUsedTechnique,
  );
  const partnerVisuals = getDualCultivationPartnerVisuals(
    character,
    flags,
    dualCultivationLocalVariables,
    dualCultivation.progressState.lastUsedTechnique,
  );
  const { satisfaction } = dualCultivation.progressState;
  const pain = dualCultivation.progressState.resources.pain ?? 0;
  const { satisfaction: maxSatisfaction, painThreshold } = dualCultivation.partner.stats;
  const remainingPainTolerance = Math.max(0, painThreshold - pain);

  const renderPartnerMeter = (
    slot: typeof SATISFACTION_SLOT,
    elementId: string,
    title: string,
    current: number,
    maximum: number,
    tooltip: string,
    fill: ReactNode,
  ) => (
    <TutorialWrapper elementId={elementId}>
      <Box
        style={frameSlotPosition(false, slot)}
        sx={{ overflow: 'hidden', background: '#1a1a1a', containerType: 'size' }}
      >
        <GameTooltip
          disabled={tutorialBlocksTooltip}
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>{parseTooltipLine(tooltip)}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Box sx={{ position: 'relative', height: '100%' }}>
            {fill}
            <Typography
              ref={elementId === dualCultivationSatisfaction ? satisfactionRef : undefined}
              role="status"
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                color: 'white',
                fontWeight: 600,
                fontSize: 'min(1rem, 100cqh)',
                lineHeight: 1,
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t('{title} {contents}', { title, contents: `${current} / ${maximum}` })}
            </Typography>
          </Box>
        </GameTooltip>
      </Box>
    </TutorialWrapper>
  );

  const createCompletionDialog = () => {
    if (!completionState) {
      return null;
    }

    const nextFlags = { ...flags };

    if (completionState === 'success') {
      nextFlags[dualCultivationSuccess] = (nextFlags[dualCultivationSuccess] ?? 0) + 1;
    }

    const unlocked = dualCultivationTechniques.filter(
      (e) => !evalExp(e.condition, flags) && evalExp(e.condition, nextFlags),
    );

    return (
      <GameDialog id="dual-cultivation-result" showBackdrop width="sm" height="50vh">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: '300%',
              fontWeight: 600,
              textAlign: 'center',
              mt: 3,
            }}
          >
            {t(dualCultivationCompletionStateToName[completionState])}
          </Typography>
          <Typography
            sx={{
              fontSize: '150%',
              textAlign: 'center',
              mt: 3,
            }}
          >
            {completionState === 'success'
              ? t('Your partner is fully satisfied.')
              : t('Your partner is unsatisfied.')}
          </Typography>
          {unlocked.length > 0 && (
            <>
              <Typography
                sx={{
                  fontSize: '120%',
                  textAlign: 'center',
                  fontWeight: 600,
                  mt: 3,
                  mb: -1,
                }}
              >
                {t('Unlocked Techniques')}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                {unlocked.map((e) => (
                  <IntimateTechniqueComponent
                    technique={e}
                    energy={100}
                    resources={{
                      excitement: 0,
                      harmony: 0,
                      pain: 0,
                      rhythm: 0,
                    }}
                    typeMultiplier={0}
                  />
                ))}
              </Box>
            </>
          )}
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <GameButton
              keybinding="Enter"
              onClick={() => {
                dispatch(completeDualCultivation(completionState === 'success'));
                dispatch(cleanupDualCultivation());
                if (completionState === 'success') {
                  dispatch(
                    setFlag({
                      flag: dualCultivationSuccess,
                      value: (flags[dualCultivationSuccess] ?? 0) + 1,
                    }),
                  );
                }
                playSfx('Confirm');
              }}
            >
              {t('Leave')}
            </GameButton>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>
      </GameDialog>
    );
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />

      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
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
              flexGrow: 1,
            }}
          />
          <Box>
            <MemoTitledBar
              title={t('Energy')}
              tooltip={t(
                `Your remaining energy. If this reaches <num>0</num> before your partner is satisfied, you will fail.`,
              )}
              contents={`${dualCultivation.progressState.energy} / ${dualCultivation.partner.stats.energy}`}
              percentage={
                (dualCultivation.progressState.energy / dualCultivation.partner.stats.energy) * 100
              }
              elementId={dualCultivationEnergy}
              barRef={energyRef}
              colour="lime"
            />
          </Box>
          <PlayerAvatarComponent
            playerRef={playerRef}
            animations={dualCultivation.animations.join(',')}
            image={playerVisuals?.image ?? posePack.idle}
            flipX={posePack.flipX}
            allGivingImages={allGivingImages}
            giving={dualCultivation.progressState.receiving}
            givingImages={playerVisuals?.givingImages}
            getPosition={getPosition}
          />
        </Box>

        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <DualCultivationVisualEffect
            satisfaction={dualCultivation.progressState?.satisfaction ?? 0}
            animations={dualCultivation.animations.join(',')}
            maxSatisfaction={dualCultivation.partner?.stats.satisfaction ?? 100}
          />
          <DualCultivationResources
            masteryBuffs={dualCultivation.progressState.masteryBuffs}
            resourceRef={resourceRef}
            resources={dualCultivation.progressState?.resources ?? {}}
          />
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <TutorialWrapper elementId={dualCultivationTechniqueList}>
            <Box
              data-controller-grid
              data-controller-region="intimate-actions"
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              {dualCultivationTechniques
                .filter((e) => evalExp(e.condition, flags))
                .map((technique, index) => (
                  <IntimateTechniqueComponent
                    key={technique.name}
                    controllerDefault
                    technique={technique}
                    masteryBuffs={dualCultivation.progressState?.masteryBuffs}
                    keybinding={index < 9 ? `${index + 1}` : undefined}
                    energy={dualCultivation.progressState?.energy ?? 0}
                    resources={dualCultivation.progressState!.resources}
                    typeMultiplier={dualCultivation.partner!.typeMultiplier[technique.type] ?? 0}
                    satisfactionMultiplier={dualCultivation.satisfactionMultiplier ?? 1}
                    onClick={() => {
                      dispatch(
                        executeTechnique(
                          masteredIntimateTechnique(
                            technique,
                            activityMasteries(player.player, technique),
                            Math.random,
                            dualCultivation.progressState?.masteryBuffs,
                          ),
                        ),
                      );
                    }}
                    lastUsed={dualCultivation.progressState?.lastUsedTechnique === technique.name}
                  />
                ))}
            </Box>
          </TutorialWrapper>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Box
            sx={{ position: 'relative', mx: '5%', aspectRatio: '1711 / 232', flexShrink: 0 }}
          >
            <Box
              component="img"
              src={statusFrame}
              alt=""
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                transform: 'scaleX(-1)',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />
            {renderPartnerMeter(
              SATISFACTION_SLOT,
              dualCultivationSatisfaction,
              t('Satisfaction'),
              satisfaction,
              maxSatisfaction,
              t(
                'Your partners satisfaction. Fills this up completely before your energy runs out to succeed.',
              ),
              <PhaseBarFill
                fillPct={computeHealthBarPercent(satisfaction, maxSatisfaction)}
                hue={330}
                left
                showAfterimage
              />,
            )}
            {renderPartnerMeter(
              PAIN_SLOT,
              dualCultivationPain,
              t('Pain', {}, 'intimateResource'),
              remainingPainTolerance,
              painThreshold,
              t(
                'Your partner has <num>{pain}</num> pain. Each point above their threshold of <num>{painThreshold}</num> costs <num>5</num> satisfaction per turn.',
                { pain, painThreshold },
              ),
              <PhaseBarFill
                fillPct={computeHealthBarPercent(remainingPainTolerance, painThreshold)}
                hue={300}
                left
                showAfterimage
              />,
            )}
          </Box>
          <PartnerAvatarComponent
            image={partnerVisuals.image}
            allReceivingImages={allReceivingImages}
            animations={dualCultivation.animations.join(',')}
            receiving={dualCultivation.progressState.receiving}
            receivingImages={partnerVisuals.receivingImages}
            traits={dualCultivation.partner.traits}
          />
        </Box>
      </Box>
      {getMessages()}

      {createCompletionDialog()}

      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Settings')} <span style={{ opacity: 0.7 }}>(Esc)</span>
            </Typography>
          </GameTooltipBox>
        )}
      >
        <PlayerButton
          onClick={(e) => {
            if (e.detail === 0) {
              return;
            }

            setShowSettings(true);
            playSfx('PlayerDialogOpen');
          }}
          onMouseEnter={() => {
            playSfx('Hover');
          }}
          sx={{
            bottom: -17,
            left: 22,
          }}
        >
          <Settings />
        </PlayerButton>
      </GameTooltip>
      {showSettings && (
        <GameDialog
          id="dual-cultivation-settings"
          onClose={() => setShowSettings(false)}
          width="sm"
          height="80vh"
          showBackdrop
          removePad
        >
          <SettingsComponent playerComponent={PlayerComponent} />
        </GameDialog>
      )}
    </Box>
  );
};
