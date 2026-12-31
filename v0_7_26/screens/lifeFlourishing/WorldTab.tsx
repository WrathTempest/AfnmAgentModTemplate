import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { useTutorialSurface } from '../../components/tutorial/tutorialContext';
import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Spa, Flare, NightsStay } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import {
  collectAllPendingEssences,
  toggleFirmamentLullAuto,
} from '../../store/slices/breakthroughSlice';
import { addItem } from '../../store/slices/inventorySlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { PlayerButton } from '../../components/mui/PlayerButton';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { t } from '../../util/translation';
import { worldAspectMap } from '../../data/life/worldAspects';
import { locationMap } from '../../data/locations/locations';
import { EssenceCluster } from './EssenceCluster';
import { IncursionClump } from './IncursionClump';
import { AspectSlotArc } from './AspectSlotArc';
import { KIND_VISUALS } from './incursionVisuals';
import type { PendingEssence, ActiveIncursion, IncursionKind } from '../../types/breakthrough';
import type { Translatable } from '../../types';
import MemoBackgroundImage from '../../components/mui/BackgroundImage';
import { getRealmQi } from '../../util/getMaxQi';
import { getBlockingGate } from '../../util/firmamentGates';
import { lifeformMap } from '../../data/life/forms/forms';
import { getFigmentCustomIdleUrl } from '../../util/getFigmentCustomImages';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { firmamentLull } from '../../data/items/tokens/firmamentLull';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { triggerIncursionButton, firmamentPressure } from '../../data/tutorial/tutorialIds';

const EMPTY_PENDING: PendingEssence[] = [];
const EMPTY_INCURSIONS: ActiveIncursion[] = [];

const MAX_ESSENCE_BUBBLES = 33;
// Order clumps render in along the arc, so kinds keep a stable position.
const INCURSION_KIND_ORDER: IncursionKind[] = ['normal', 'horde', 'boss'];

interface WorldTabProps {
  onChangeAspectRequested: () => void;
  onExpandRequested: () => void;
  onFightIncursion: (incursionId: string) => void;
  onFightIncursionGroup: (kind: IncursionKind) => void;
}

export const WorldTab: React.FC<WorldTabProps> = ({
  onChangeAspectRequested,
  onExpandRequested,
  onFightIncursion,
  onFightIncursionGroup,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const lifeFlourishing = useSelector((state: RootState) => state.breakthrough.lifeFlourishing);
  const player = useSelector((state: RootState) => state.player.player);
  const lullCount = useSelector((state: RootState) => {
    const entry = state.inventory.items.find((i) => i.name === firmamentLull.name);
    return entry?.stacks ?? 0;
  });

  const incursionChance = Math.max(0, Math.min(100, lifeFlourishing?.incursionChance ?? 0));
  const reductionMonths = lifeFlourishing?.firmamentReductionMonths ?? 0;
  const lullAuto = !!lifeFlourishing?.firmamentLullAuto;
  const [confirmForce, setConfirmForce] = useState(false);
  // Which incursion clump the player tapped, awaiting a fight-one/fight-all choice.
  const [choiceKind, setChoiceKind] = useState<IncursionKind | null>(null);

  const worldAspectId = lifeFlourishing?.worldAspectId;
  useTutorialSurface(worldAspectId ? tutorialContexts.lifeWorld : undefined, 0);

  const aspect = worldAspectId ? worldAspectMap[worldAspectId] : undefined;
  const location = aspect ? locationMap[aspect.location] : undefined;
  const realPendingEssences = lifeFlourishing?.pendingEssences ?? EMPTY_PENDING;
  const realActiveIncursions = lifeFlourishing?.activeIncursions ?? EMPTY_INCURSIONS;

  const pendingEssences = realPendingEssences;
  const activeIncursions = realActiveIncursions;

  // The aspect picker fills this tab when no aspect is chosen; do not render
  // the world buttons or bubbles underneath it.
  if (!worldAspectId || !location) {
    return <Box sx={{ position: 'relative', width: '100%', height: '100%' }} />;
  }

  // Flatten pending stacks into bubble instances, but cap the visible mass so a
  // huge backlog (e.g. after skipping many years) never spawns thousands of DOM
  // nodes. Collection still gathers every pending essence via the totals below.
  const bubbles: { essenceItemName: string; index: number }[] = [];
  for (const pe of pendingEssences) {
    for (let i = 0; i < pe.count && bubbles.length < MAX_ESSENCE_BUBBLES; i++) {
      bubbles.push({ essenceItemName: pe.essenceItemName, index: i });
    }
    if (bubbles.length >= MAX_ESSENCE_BUBBLES) break;
  }
  const essenceTotals = pendingEssences.map((pe) => ({
    essenceItemName: pe.essenceItemName,
    count: pe.count,
  }));

  // Group active incursions by kind so each kind renders as one clumped mass
  // instead of a giant arc of individual bubbles.
  const incursionGroups = INCURSION_KIND_ORDER.map((kind) => ({
    kind,
    incursions: activeIncursions.filter((inc) => (inc.kind ?? 'normal') === kind),
  })).filter((g) => g.incursions.length > 0);
  const choiceGroup = choiceKind ? incursionGroups.find((g) => g.kind === choiceKind) : undefined;

  const progress = lifeFlourishing?.firmamentProgress ?? 0;
  const blockingGate = getBlockingGate(lifeFlourishing, progress);
  const gateBlocked = !!blockingGate && progress >= blockingGate.threshold;

  // The manifested figment leads incursion defence, so it is the one shown
  // standing on the world aspect and the one whose readiness gates expansion.
  const manifestation = lifeFlourishing?.manifestation;
  const manifestedFigment = manifestation
    ? lifeFlourishing?.storedFigments?.find((f) => f.id === manifestation.figmentId)
    : undefined;
  const figmentPrimaryForm = manifestedFigment?.primarySpecies
    ? lifeformMap[manifestedFigment.primarySpecies]
    : undefined;

  // Incursions are fought by the manifested figment: a manifestation must exist
  // and it must have at least one stance to fight with.
  const hasManifestation = !!manifestedFigment;
  const figmentHasStances = (manifestedFigment?.stances?.length ?? 0) > 0;
  const canFight = hasManifestation && figmentHasStances;

  // Shown on each greyed-out incursion bubble so the player knows what to fix
  // rather than just hearing a cancel chime when they click it.
  const fightDisabledReason: Translatable | undefined = !hasManifestation
    ? 'Manifest a figment before it can defend your world against incursions.'
    : !figmentHasStances
      ? 'Your manifested figment has no stances; give it one before it can fight incursions.'
      : undefined;

  // Incursions no longer block expansion or aspect changes; only firmament
  // gates, a missing manifestation, and an unequipped figment do.
  const expandDisabled = gateBlocked || !canFight;

  const expandTooltipText =
    gateBlocked && blockingGate
      ? t('{title} bottleneck: {reason}', {
          title: blockingGate.title,
          reason: blockingGate.reason,
        })
      : !hasManifestation
        ? t('Manifest a figment before it can defend your world against incursions.')
        : !figmentHasStances
          ? t('Your manifested figment has no stances; give it one before forcing an incursion.')
          : t(
              'Force an incursion now (resets the firmament pressure to 0). Takes <num>9</num> days.',
            );

  const canCalm = lullCount > 0;
  // Toggle is interactive only when armed (always) or when the player has a
  // lull in inventory to seed it. Disabling on empty inventory removes the
  // dead-click feedback.
  const toggleDisabled = !lullAuto && !canCalm;
  const collectEssences = () => {
    playSfx('Crystal');
    essenceTotals.forEach(total => { if (total.count > 0) dispatch(addItem({ name: total.essenceItemName, stacks: total.count })); });
    dispatch(collectAllPendingEssences());
  };
  const handleLullToggle = () => {
    if (toggleDisabled) {
      playSfx('Cancel');
      return;
    }
    playSfx('Select');
    dispatch(toggleFirmamentLullAuto());
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <GameFlowBinding flow={() => defineGameFlow(z.discriminatedUnion('action', [
        z.object({ action: z.literal('collect') }).strict(),
        z.object({ action: z.literal('fight'), incursion: z.string() }).strict(),
        z.object({ action: z.literal('fightGroup'), kind: z.enum(['normal', 'horde', 'boss']) }).strict(),
      ]), {
        name: 'inner_world_actions', description: 'Collect all accumulated essences or defend against a chosen active incursion or an entire kind. Uses the normal manifestation readiness checks and combat entry.', priority: 0,
        state: { canFight, fightDisabledReason: fightDisabledReason ? t(fightDisabledReason) : undefined, pendingEssences: essenceTotals },
        options: activeIncursions.map(incursion => ({ ...incursion })),
        plan(input) {
          if (input.action === 'collect') {
            if (!essenceTotals.some(total => total.count > 0)) throw new Error('No essence pending.');
            return { summary: { collect: essenceTotals }, commit: collectEssences };
          }
          if (!canFight) throw new Error('Manifest a figment with stances before fighting.');
          if (input.action === 'fightGroup') {
            if (!incursionGroups.some(group => group.kind === input.kind)) throw new Error('Incursion group unavailable.');
            return { summary: input, commit: () => onFightIncursionGroup(input.kind) };
          }
          if (!activeIncursions.some(incursion => incursion.id === input.incursion)) throw new Error('Incursion unavailable.');
          return { summary: input, commit: () => onFightIncursion(input.incursion) };
        },
      })} />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.3,
          maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 70%)',
        }}
      >
        {/* Aspect background */}
        <MemoBackgroundImage image={location.image} screenEffect={location.screenEffect} />
      </Box>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '512px',
          height: '512px',
          borderRadius: '50%',
          overflow: 'hidden',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transition: 'filter 0.3s ease, transform 0.3s ease',
          boxShadow: 'inset 0 0 24px rgba(0, 0, 0, 0.6)',
        }}
        style={{
          backgroundImage: `url(${location.icon})`,
        }}
      />
      {/* Accumulated incursion-chance bar, perched above the world aspect. */}
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: "150%",
                fontFamily: "fancyFont",
                color: "#f3e3b8"
              }}>
              {t('Firmament Pressure')}
            </Typography>
            <Typography sx={{
              fontSize: "110%"
            }}>
              {parseTooltipLine(
                t(
                  'Each month the firmament increases its pressure. When it reaches <num>100%</num>, an incursion occurs. Each active incursion reduces your physical statistics by <num>2</num>.',
                ),
              )}
            </Typography>
            {reductionMonths > 0 && (
              <Typography
                sx={{
                  fontSize: "100%",
                  color: "#a8c8ff",
                  mt: 0.5
                }}>
                {parseTooltipLine(
                  t('Lulled: pressure accrues at half speed for <num>{m}</num> more months.', {
                    m: reductionMonths,
                  }),
                )}
              </Typography>
            )}
          </GameTooltipBox>
        )}
      >
        <TutorialWrapper elementId={firmamentPressure}>
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              // Anchor the TOP of the pressure label at this Y so the text
              // never moves vertically regardless of whether the lull subline
              // below it is present.
              transform: 'translate(-50%, -260px)',
              width: 320,
              zIndex: 10,
              textAlign: 'center',
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '110%',
                color: '#c9a86a',
                letterSpacing: '2px',
                textShadow: '0 1px 2px #000',
              }}
            >
              {t('Firmament Pressure')} {Math.floor(incursionChance)}%
            </Typography>
            {reductionMonths > 0 && (
              <Typography
                sx={{
                  fontFamily: 'fancyFont',
                  fontSize: '85%',
                  color: '#a8c8ff',
                  letterSpacing: '1.5px',
                  textShadow: '0 1px 2px #000',
                  mt: 0.25,
                }}
              >
                {parseTooltipLine(
                  t('Lulled · <num>{m}</num> months remaining', {
                    m: reductionMonths,
                  }),
                )}
              </Typography>
            )}
          </Box>
        </TutorialWrapper>
      </GameTooltip>
      {/* Figment portrait standing on the world aspect icon */}
      {figmentPrimaryForm && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, calc(-50% + 28px))',
            width: 200,
            height: 200,
            pointerEvents: 'none',
            transformOrigin: 'center bottom',
            animation: 'figmentBreath 5s ease-in-out infinite',
            '@keyframes figmentBreath': {
              '0%, 100%': {
                transform: 'translate(-50%, calc(-50% + 28px)) scale(1)',
              },
              '50%': {
                transform: 'translate(-50%, calc(-50% + 28px)) scale(1.02)',
              },
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              left: '50%',
              bottom: '-9px',
              width: '45%',
              height: '22px',
              transform: 'translateX(-50%)',
              borderRadius: '50%',
              opacity: 0.5,
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 1) 40%, rgba(0, 0, 0, 0) 100%)',
              zIndex: -1,
            },
          }}
        >
          <Box
            component="img"
            src={
              getFigmentCustomIdleUrl(manifestedFigment?.customImages) ?? figmentPrimaryForm.image
            }
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center top',
              filter:
                'drop-shadow(0 0 8px rgba(0, 0, 0, 0.7)) drop-shadow(0 0 8px rgba(0, 0, 0, 0.7)) drop-shadow(0 0 16px rgba(0, 0, 0, 0.5))',
            }}
          />
        </Box>
      )}
      {/* Pending essence cluster: scattered in the centre, single click collects all */}
      <EssenceCluster
        bubbles={bubbles}
        totals={essenceTotals}
        onCollectAll={collectEssences}
      />
      {/* Minor aspect slots arc, sits below the main aspect icon */}
      <AspectSlotArc />
      {/* Incursion clumps: one clumped mass per kind, arced above the centre */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        {incursionGroups.map((group, i) => (
          <IncursionClump
            key={group.kind}
            kind={group.kind}
            count={group.incursions.length}
            placementIndex={i}
            placementTotal={incursionGroups.length}
            disabled={!canFight}
            disabledReason={fightDisabledReason}
            onClick={() => {
              if (!canFight) {
                playSfx('Cancel');
                return;
              }
              // A single incursion has no "all vs one" distinction; fight it
              // straight away. Otherwise open the choice dialog.
              if (group.incursions.length === 1) {
                onFightIncursion(group.incursions[0].id);
              } else {
                setChoiceKind(group.kind);
              }
            }}
          />
        ))}
      </Box>
      {/* Change Aspect button (bottom-left) */}
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography sx={{
              fontSize: "120%"
            }}>
              {parseTooltipLine(
                t(`Reshape this reality (costs <num>{num}</num> qi, held <num>{held}</num> qi)`, {
                  num: formatNumber(getRealmQi(player.realm, player.realmProgress)),
                  held: formatNumber(player.qi),
                }),
              )}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <PlayerButton
          aria-label={t('Reshape this reality')}
          clickSfx="ChangeTab"
          onClick={onChangeAspectRequested}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(calc(-50% - 210px), calc(-50% + 145px))',
            zIndex: 10,
            width: '44px',
            height: '44px',
            color: 'rgba(220, 200, 150, 0.85)',
            transition: 'opacity 0.2s ease, transform 0.2s ease',
            '&:hover': {
              opacity: 1,
              color: 'gold',
              transform: 'translate(calc(-50% - 210px), calc(-50% + 145px)) scale(1.08)',
            },
          }}
        >
          <Spa sx={{ width: '20px', height: '20px' }} />
        </PlayerButton>
      </GameTooltip>
      {/* Calm Firmament toggle (mirror of Change Aspect on the opposite side).
          When armed the button glows blue and the monthly tick consumes a Firmament
          Lull automatically to keep the suppression timer alive. */}
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: "150%",
                fontFamily: "fancyFont",
                color: "#f3e3b8"
              }}>
              {lullAuto ? t('Calm the Firmament: On') : t('Calm the Firmament')}
            </Typography>
            <Typography sx={{
              fontSize: "110%"
            }}>
              {lullAuto
                ? parseTooltipLine(
                    t(
                      'Auto-consumes a <name>Firmament Lull</name> when the timer expires, keeping firmament pressure halved without further action.',
                    ),
                  )
                : parseTooltipLine(
                    t(
                      'Activate to have the firmament-suppression timer auto-rearm each time it expires by consuming a <name>Firmament Lull</name> from your inventory.',
                    ),
                  )}
            </Typography>
            <Typography
              sx={{
                fontSize: "100%",
                color: "#c9a86a",
                mt: 0.5
              }}>
              {parseTooltipLine(
                t(
                  'Held: <num>{count}</num>. Reduction remaining: <num>{months}</num> [[{months} | 1 : month | months]].',
                  {
                    count: lullCount,
                    months: reductionMonths,
                  },
                ),
              )}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <PlayerButton
          aria-label={t('Calm the Firmament')}
          clickSfx="Select"
          onClick={toggleDisabled ? undefined : handleLullToggle}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(calc(-50% + 210px), calc(-50% + 145px))',
            zIndex: 10,
            width: '44px',
            height: '44px',
            color: 'var(--afnm-worldtab-30-0)',
            transition: 'opacity 0.2s ease, transform 0.2s ease',
            '&:hover': {
              opacity: 1,
              color: 'var(--afnm-worldtab-30-1)',
              transform: 'var(--afnm-worldtab-30-2)',
            },
          }}
          style={cssVariableStyle({
            '--afnm-worldtab-30-0': lullAuto ? '#a8c8ff' : 'rgba(220, 200, 150, 0.85)',
            '--afnm-worldtab-30-1': toggleDisabled ? 'rgba(220, 200, 150, 0.85)' : '#a8c8ff',
            '--afnm-worldtab-30-2': toggleDisabled
              ? 'translate(calc(-50% + 210px), calc(-50% + 145px))'
              : 'translate(calc(-50% + 210px), calc(-50% + 145px)) scale(1.08)',
            filter: lullAuto
              ? 'drop-shadow(0 0 8px rgba(140, 180, 255, 0.85)) drop-shadow(0 0 18px rgba(140, 180, 255, 0.45))'
              : toggleDisabled
                ? 'grayscale(100%) brightness(60%)'
                : reductionMonths > 0
                  ? 'drop-shadow(0 0 6px rgba(140, 180, 255, 0.7))'
                  : 'none',
          })}
        >
          <NightsStay sx={{ width: '20px', height: '20px' }} />
        </PlayerButton>
      </GameTooltip>
      {/* Expand button (bottom-right) */}
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            {gateBlocked && blockingGate ? (
              <>
                <Typography
                  sx={{
                    fontSize: "150%",
                    fontFamily: "fancyFont",
                    color: "#f3e3b8"
                  }}>
                  {t(blockingGate.title)}
                </Typography>
                <Typography sx={{
                  fontSize: "120%"
                }}>{t(blockingGate.reason)}</Typography>
              </>
            ) : (
              <Typography sx={{
                fontSize: "120%"
              }}>{parseTooltipLine(expandTooltipText)}</Typography>
            )}
          </GameTooltipBox>
        )}
      >
        <TutorialWrapper elementId={triggerIncursionButton}>
          <PlayerButton
            aria-label={t('Expand', undefined, 'expandToggle')}
            clickSfx="Select"
            fancyBorder={!expandDisabled}
            onClick={
              expandDisabled
                ? undefined
                : () => {
                    playSfx('PlayerDialogOpen');
                    setConfirmForce(true);
                  }
            }
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, calc(-50% + 250px))',
              zIndex: 10,
              width: '100px',
              height: '100px',
              color: '#ffe9a8',
              '&:hover': {
                transform: 'var(--afnm-worldtab-38-0)',
              },
            }}
            style={cssVariableStyle({
              '--afnm-worldtab-38-0': expandDisabled
                ? 'translate(-50%, calc(-50% + 250px))'
                : 'translate(-50%, calc(-50% + 250px)) scale(1.1)',
              filter: expandDisabled
                ? 'grayscale(100%) brightness(60%)'
                : 'drop-shadow(0 0 8px rgba(255, 210, 120, 0.85)) drop-shadow(0 0 18px rgba(255, 180, 80, 0.55))',
            })}
          >
            <Flare sx={{ width: '36px', height: '36px' }} />
          </PlayerButton>
        </TutorialWrapper>
      </GameTooltip>
      {confirmForce && (
        <GameDialog
          id="firmament-force-confirm"
          width="sm"
          height="32vh"
          showBackdrop
          title={t('Force an Incursion')}
          onClose={() => setConfirmForce(false)}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "20px"
            }}>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography
              sx={{
                textAlign: "center",
                fontSize: "120%"
              }}>
              {parseTooltipLine(
                t(
                  'Tear the boundary open right now? You will face an incursion immediately, the accumulating pressure will reset to <num>0%</num>, and <num>9</num> days will pass.',
                ),
              )}
            </Typography>
            <Box sx={{
              flexGrow: 1
            }} />
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mb: 3
              }}>
              <GameButton
                fancyBorder
                onClick={() => {
                  setConfirmForce(false);
                  onExpandRequested();
                }}
              >
                {t('Force')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {choiceGroup && (
        <GameDialog
          id="incursion-fight-choice"
          width="sm"
          height="34vh"
          showBackdrop
          title={t(KIND_VISUALS[choiceGroup.kind].title)}
          onClose={() => setChoiceKind(null)}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "20px",
              minHeight: 0
            }}>
            <Box sx={{
              flexGrow: 1
            }} />
            <Typography
              sx={{
                textAlign: "center",
                fontSize: "120%"
              }}>
              {parseTooltipLine(
                t(
                  '<num>{n}</num> incursions of this kind press against your world. Fight one now, or face them all at once in a single battle for a reward from each.',
                  { n: choiceGroup.incursions.length },
                ),
              )}
            </Typography>
            <Box sx={{
              flexGrow: 1
            }} />
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                gap: 2,
                mb: 3
              }}>
              <GameButton
                sx={{ width: '30%' }}
                onClick={() => {
                  const first = choiceGroup.incursions[0];
                  setChoiceKind(null);
                  onFightIncursion(first.id);
                }}
              >
                {t('Fight One')}
              </GameButton>
              <GameButton
                sx={{ width: '30%' }}
                responsiveText
                fancyBorder
                onClick={() => {
                  const kind = choiceGroup.kind;
                  setChoiceKind(null);
                  onFightIncursionGroup(kind);
                }}
              >
                {parseTooltipLine(
                  t('Fight All (<num>{n}</num>)', {
                    n: choiceGroup.incursions.length,
                  }),
                )}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
