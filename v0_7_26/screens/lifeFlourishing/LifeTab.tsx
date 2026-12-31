import { choiceFlow } from '../../mcp/choiceFlow';
import { tutorialContexts } from '../../data/tutorial/tutorialContexts';
import { useTutorialSurface } from '../../components/tutorial/tutorialContext';
import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import {
  AddPhotoAlternate,
  AutoAwesome,
  LocalLibrary,
  Lock,
  Star,
  StarBorder,
  SwapHoriz,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import {
  createNewFigment,
  addImportedFigment,
  deleteStoredFigment,
  evokeFigment,
  renameFigment,
  reorderStoredFigment,
  unevokeFigment,
  updateFigmentCustomImages,
  updateFigmentSpecies,
  setAssignedTier,
} from '../../store/slices/breakthroughSlice';
import { manifestCurrentFigment } from '../../store/slices/manifestation/manifestThunk';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { t } from '../../util/translation';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { figmentFlow } from '../../mcp/figmentFlow';
import { lifeformMap, lifeforms } from '../../data/life/forms/forms';
import { tier2 } from '../../data/life/forms/tier2/tier2';
import { tier3 } from '../../data/life/forms/tier3/tier3';
import { StoredFigment } from '../../types/breakthrough';
import { FigmentEvolutionSlot } from './FigmentEvolutionSlot';
import { FinalEvolutionPickerDialog } from './FinalEvolutionPickerDialog';
import { EssenceSlotGrid } from './EssenceSlotGrid';
import { EssenceManagerDialog } from './EssenceManagerDialog';
import { FigmentStancesManager } from '../../components/game/techniques/FigmentStancesManager';
import { GameDialog } from '../../components/game/GameDialog';
import { CustomImageUploadDialog } from '../../components/game/CustomImageUploadDialog';
import type { EntityImage } from '../../types/entityImage';
import { getFigmentCustomIdleUrl } from '../../util/getFigmentCustomImages';
import { FigmentNameEditor } from './FigmentNameEditor';
import { FigmentUpgradesDisplay } from './FigmentUpgradesDisplay';
import { FigmentSidepanel } from './FigmentSidepanel';
import { FigmentRolePanel } from './FigmentRolePanel';
import { LifeProgressArc } from './LifeProgressArc';
import MemoBackgroundImage from '../../components/mui/BackgroundImage';
import { worldAspectMap } from '../../data/life/worldAspects';
import { locationMap } from '../../data/locations/locations';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import {
  lifeSpeciesSlots,
  lifeEvokeButton,
  lifeStanceButton,
  lifeManifestButton,
} from '../../data/tutorial/tutorialIds';

const EMPTY_FIGMENTS: StoredFigment[] = [];
const TIER_2_NAMES = new Set(tier2.map((f) => f.species));
const TIER_3_NAMES = new Set(tier3.map((f) => f.species));

/** Parent species -> children species. Static; built once. */
const EVOLUTION_CHILDREN_MAP = (() => {
  const map = new Map<string, string[]>();
  lifeforms.forEach((form) => {
    if (!form.parentSpecies) return;
    if (!map.has(form.parentSpecies)) map.set(form.parentSpecies, []);
    map.get(form.parentSpecies)!.push(form.species);
  });
  return map;
})();

// Geometry of the central life-circle (sketch-driven).
//   Outer ring:    diameter 540, thick gold border.
//   Inner ring:    thin decorative circle at the SAME radius as the
//                  essence slots so each slot straddles the ring line.
//   Outer band:    wide gap of ~70 px between inner ring and outer ring
//                  where the progress arc wraps on the left.
//   Primary slot:  LARGE (180 px) above centre, filling the upper inside.
//   Name text:     centred, overlapping the bottom of the primary image.
//   Secondary:     70 px slot STRADDLING the inner ring at the bottom,
//                  like an essence slot.
//   Progress arc:  wraps the LEFT half outside the outer ring.
const CIRCLE_DIAMETER = 540;
const CIRCLE_RADIUS = CIRCLE_DIAMETER / 2;
const INNER_RING_RADIUS = 200;
const ESSENCE_RING_RADIUS = 200;
const PRIMARY_OFFSET_Y = 0;
// Empty primary stays compact so it doesn't crowd the essence ring;
// once filled, the lifeform image is the focal point of the figment so
// it scales up.
const PRIMARY_SIZE_EMPTY = 240;
const PRIMARY_SIZE_FILLED = 300;
const NAME_OFFSET_Y = 50;
const SECONDARY_OFFSET_Y = 200;
const SECONDARY_SIZE = 70;
const ESSENCE_BOTTOM_GAP_DEG = 90;
const PROGRESS_ARC_RADIUS = CIRCLE_RADIUS + 18;
const CONTAINER_PAD = 50;
const CONTAINER_SIZE = CIRCLE_DIAMETER + CONTAINER_PAD * 2;

export const LifeTab: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const lifeFlourishing = useSelector((state: RootState) => state.breakthrough.lifeFlourishing);
  const storedFigments = lifeFlourishing?.storedFigments ?? EMPTY_FIGMENTS;
  const evokedFigmentId = lifeFlourishing?.evokedFigmentId;
  const unlockedSpecies = lifeFlourishing?.unlockedSpecies ?? [];
  const manifestation = lifeFlourishing?.manifestation;
  const player = useSelector((state: RootState) => state.player.player);

  const [activeFigmentId, setActiveFigmentId] = useState<string | null>(null);

  const currentFigment = useMemo(() => {
    if (activeFigmentId) {
      const found = storedFigments.find((f) => f.id === activeFigmentId);
      if (found) return found;
    }
    if (evokedFigmentId) {
      return storedFigments.find((f) => f.id === evokedFigmentId) ?? storedFigments[0] ?? null;
    }
    return storedFigments[0] ?? null;
  }, [activeFigmentId, evokedFigmentId, storedFigments]);

  const isEvoked = !!currentFigment && currentFigment.id === evokedFigmentId;

  const [picker, setPicker] = useState<'primary' | 'secondary' | null>(null);

  const primaryForm = currentFigment?.primarySpecies
    ? lifeformMap[currentFigment.primarySpecies]
    : null;
  const displayName =
    currentFigment?.customName ??
    currentFigment?.autoName ??
    primaryForm?.species ??
    t('New Figment');
  const isAutoName = !!currentFigment && !currentFigment.customName && !!currentFigment.autoName;

  const handleCreate = useCallback(() => {
    playSfx('ChangeTab');
    dispatch(createNewFigment());
  }, [dispatch, playSfx]);

  const handleImported = useCallback(
    (figment: StoredFigment) => {
      dispatch(addImportedFigment(figment));
      setActiveFigmentId(figment.id);
    },
    [dispatch],
  );

  const handleSwitch = useCallback((figmentId: string) => {
    setActiveFigmentId(figmentId);
  }, []);

  const handleDelete = useCallback(
    (figmentId: string) => {
      dispatch(deleteStoredFigment(figmentId));
      if (figmentId === activeFigmentId) setActiveFigmentId(null);
    },
    [activeFigmentId, dispatch],
  );

  const handleReorder = useCallback(
    (fromIndex: number, toIndex: number) => {
      dispatch(reorderStoredFigment({ fromIndex, toIndex }));
    },
    [dispatch],
  );

  const handleRename = useCallback(
    (newName: string) => {
      if (!currentFigment) return;
      dispatch(renameFigment({ figmentId: currentFigment.id, name: newName }));
    },
    [currentFigment, dispatch],
  );

  const handleEvokeToggle = useCallback(() => {
    if (!currentFigment) return;
    if (isEvoked) {
      dispatch(unevokeFigment());
    } else {
      dispatch(evokeFigment(currentFigment.id));
    }
  }, [currentFigment, isEvoked, dispatch]);

  const handleSwapSpecies = useCallback(() => {
    if (!currentFigment) return;
    if (!currentFigment.primarySpecies || !currentFigment.secondarySpecies) return;
    playSfx('Confirm');
    dispatch(
      updateFigmentSpecies({
        figmentId: currentFigment.id,
        primary: currentFigment.secondarySpecies,
        secondary: currentFigment.primarySpecies,
      }),
    );
  }, [currentFigment, dispatch, playSfx]);

  const handlePickFinal = useCallback(
    (speciesName: string) => {
      if (!currentFigment || !picker) return;
      const payload =
        picker === 'primary'
          ? { figmentId: currentFigment.id, primary: speciesName }
          : { figmentId: currentFigment.id, secondary: speciesName };
      dispatch(updateFigmentSpecies(payload));
    },
    [currentFigment, picker, dispatch],
  );

  const assignedTiers = currentFigment?.assignedTiers ?? {};

  // Essence editor dialog state. Clicking ANY essence slot opens the
  // shared editor; the editor shows every essence inline so there's no
  // pre-selection needed.
  const [essenceEditorOpen, setEssenceEditorOpen] = useState(false);
  const [stanceEditorOpen, setStanceEditorOpen] = useState(false);
  const [imageEditorOpen, setImageEditorOpen] = useState(false);
  const handleSlotClick = useCallback(() => {
    // The ring is visible from the moment a figment exists, but essences can
    // only be assigned once both species are chosen.
    if (!currentFigment?.primarySpecies || !currentFigment?.secondarySpecies) return;
    setEssenceEditorOpen(true);
  }, [currentFigment]);

  const handleSaveCustomImages = useCallback(
    (customImages: EntityImage | undefined) => {
      if (!currentFigment) return;
      dispatch(
        updateFigmentCustomImages({
          figmentId: currentFigment.id,
          customImages,
        }),
      );
    },
    [currentFigment, dispatch],
  );

  const customIdleUrl = getFigmentCustomIdleUrl(currentFigment?.customImages);

  // Terminal lifeforms = unlocked species with no unlocked children.
  // These are the only species the picker dialog actually offers, so we
  // mirror the same logic here to grey out slot buttons that would lead
  // to an empty / no-real-choice picker.
  const terminals = useMemo(() => {
    const unlockedSet = new Set(unlockedSpecies);
    return unlockedSpecies.filter((species) => {
      const children = EVOLUTION_CHILDREN_MAP.get(species) ?? [];
      return children.every((child) => !unlockedSet.has(child));
    });
  }, [unlockedSpecies]);

  const primarySlotDisabled = !currentFigment || terminals.length === 0;
  const validSecondaryCount = terminals.filter((s) => s !== currentFigment?.primarySpecies).length;
  // Unlocks once there is at least one terminal different from the primary,
  // which is exactly what the picker would offer and what the slot tooltip
  // promises ("one different from the primary").
  const secondarySlotDisabled = !currentFigment || validSecondaryCount < 1;

  // Eligibility for Evoke and Manifest
  const primaryIsTier3 =
    !!currentFigment?.primarySpecies && TIER_3_NAMES.has(currentFigment.primarySpecies);
  const secondaryIsTier3 =
    !!currentFigment?.secondarySpecies && TIER_3_NAMES.has(currentFigment.secondarySpecies);
  const pointsUsed = Object.values(assignedTiers).reduce((sum, t) => sum + t, 0);
  const canEvoke = !!currentFigment?.primarySpecies;
  const manifestReady =
    !!currentFigment?.primarySpecies &&
    (TIER_2_NAMES.has(currentFigment.primarySpecies) ||
      TIER_3_NAMES.has(currentFigment.primarySpecies));
  const manifestQiCost = getBreakthroughQi(player.realm, player.realmProgress);
  const isFirstManifest = !manifestation;
  const canAffordManifest = isFirstManifest ? player.qi >= manifestQiCost : true;
  const isAlreadyManifested =
    !!manifestation && !!currentFigment && manifestation.figmentId === currentFigment.id;
  const manifestEnabled =
    !!currentFigment && manifestReady && canAffordManifest && !isAlreadyManifested;

  const handleManifest = useCallback(() => {
    if (!currentFigment || !manifestEnabled) return;
    playSfx('Confirm');
    dispatch(manifestCurrentFigment(currentFigment.id));
  }, [currentFigment, manifestEnabled, dispatch, playSfx]);

  // The first time the player reaches the Life tab with a life unlocked but no
  // figments yet, seed one from their first unlocked species so they land on a
  // ready-to-edit figment instead of an empty "create a figment" prompt.
  useTutorialSurface(currentFigment ? tutorialContexts.lifeLife : undefined, 0);
  const autoSeededRef = useRef(false);
  useEffect(() => {
    if (autoSeededRef.current) return;
    if (storedFigments.length > 0) return;
    const firstSpecies = unlockedSpecies[0];
    if (!firstSpecies) return;
    autoSeededRef.current = true;
    dispatch(createNewFigment({ primary: firstSpecies }));
  }, [storedFigments.length, unlockedSpecies, dispatch]);

  // Life progress (cosmetic)
  const progress =
    (primaryIsTier3 ? 0.25 : currentFigment?.primarySpecies ? 0.1 : 0) +
    (secondaryIsTier3 ? 0.25 : currentFigment?.secondarySpecies ? 0.1 : 0) +
    (pointsUsed / 9) * 0.5;

  const worldAspectId = lifeFlourishing?.worldAspectId;
  const aspect = worldAspectId ? worldAspectMap[worldAspectId] : undefined;
  const location = aspect ? locationMap[aspect.location] : undefined;

  if (!location) {
    return null;
  }

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <GameFlowBinding flow={() => choiceFlow('figment_editors', currentFigment?.id ?? '', currentFigment?.primarySpecies && currentFigment.secondarySpecies ? [{ id: 'essences', label: 'Unlock essence tiers and allocate points', select: handleSlotClick }] : [])} />
      <GameFlowBinding flow={() => figmentFlow({
        figments: storedFigments, terminals, unlockedTiers: lifeFlourishing?.essenceTiersUnlocked ?? {},
        commit: (input) => {
          const previous = storedFigments.find((entry) => entry.id === input.figment);
          if (!previous) return;
          dispatch(updateFigmentSpecies({ figmentId: input.figment, primary: input.primary, secondary: input.secondary ?? '' }));
          dispatch(renameFigment({ figmentId: input.figment, name: input.name }));
          for (const essence of Object.keys(previous.assignedTiers ?? {})) dispatch(setAssignedTier({ figmentId: input.figment, essence, tier: 0 }));
          for (const { name: essence, tier } of input.essences) dispatch(setAssignedTier({ figmentId: input.figment, essence, tier }));
          setActiveFigmentId(input.figment);
          playSfx('Confirm');
        },
      })} />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.1,
          maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 20%, rgba(0,0,0,0.2) 70%)',
        }}
      >
        {/* Aspect background */}
        <MemoBackgroundImage image={location.image} screenEffect={location.screenEffect} />
      </Box>
      {/* Centred life-circle container. Holds the decorative ring, the
          progress arc, the essence slots, primary + secondary lifeform
          slots and the figment name. */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
        style={{
          width: inlineCssLength(inlineDimension(CONTAINER_SIZE)),
          height: inlineCssLength(inlineDimension(CONTAINER_SIZE)),
        }}
      >
        {/* Decorative ornate ring border (the "big circle") */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: '2px solid rgba(220, 180, 100, 0.55)',
            boxShadow:
              '0 0 38px rgba(220, 180, 100, 0.18), inset 0 0 60px rgba(220, 180, 100, 0.06), inset 0 0 12px rgba(0, 0, 0, 0.55)',
            background:
              'radial-gradient(circle at 50% 35%, rgba(30, 24, 16, 0.55) 0%, rgba(12, 10, 8, 0.85) 80%)',
            pointerEvents: 'none',
          }}
          style={{
            width: inlineCssLength(inlineDimension(CIRCLE_DIAMETER)),
            height: inlineCssLength(inlineDimension(CIRCLE_DIAMETER)),
          }}
        />
        {/* Inner thin decoration ring. Sits at exactly the essence-slot
            radius so each slot straddles the ring line. */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: '1px solid rgba(220, 180, 100, 0.4)',
            pointerEvents: 'none',
          }}
          style={{
            width: inlineCssLength(inlineDimension(INNER_RING_RADIUS * 2)),
            height: inlineCssLength(inlineDimension(INNER_RING_RADIUS * 2)),
          }}
        />

        {/* Curved life-progress arc, wrapping the left half outside the
            decorative border. Sparkly fill driven by `progress`. */}
        <LifeProgressArc
          progress={progress}
          size={CONTAINER_SIZE}
          arcRadius={PROGRESS_ARC_RADIUS}
        />

        {/* Primary lifeform slot - large, near the top, inside the ring */}
        <TutorialWrapper elementId={lifeSpeciesSlots}>
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
            style={{
              top: `calc(50% + ${PRIMARY_OFFSET_Y}px)`,
            }}
          >
            <FigmentEvolutionSlot
              role="primary"
              speciesName={currentFigment?.primarySpecies}
              onClick={() => setPicker('primary')}
              disabled={primarySlotDisabled}
              size={currentFigment?.primarySpecies ? PRIMARY_SIZE_FILLED : PRIMARY_SIZE_EMPTY}
              showLabel={false}
              overrideImage={customIdleUrl}
            />
          </Box>
        </TutorialWrapper>

        {/* Essence ring inside the circle. Shown once a figment exists so the
            ring is always part of the figment layout; assigning essences still
            requires both species to be picked. */}
        {currentFigment && (
          <EssenceSlotGrid
            assignedTiers={assignedTiers}
            onSlotClick={handleSlotClick}
            radius={ESSENCE_RING_RADIUS}
            bottomGapDeg={ESSENCE_BOTTOM_GAP_DEG}
          />
        )}

        {/* Swap primary/secondary species. Sits at the bottom-right of the
            small secondary portrait. Only when both species are set. */}
        {currentFigment?.primarySpecies && currentFigment?.secondarySpecies && (
          <Box
            sx={{
              position: 'absolute',
              transform: 'translate(-50%, -50%)',
              zIndex: 4,
            }}
            style={{
              top: `calc(50% + ${SECONDARY_OFFSET_Y + Math.round((SECONDARY_SIZE / 2) * 0.707)}px)`,
              left: `calc(50% + ${Math.round((SECONDARY_SIZE / 2) * 0.707)}px)`,
            }}
          >
            <GameIconButton
              onClick={handleSwapSpecies}
              tooltip={t('Swap primary and secondary species')}
            >
              <SwapHoriz />
            </GameIconButton>
          </Box>
        )}

        {/* Figment name. Only rendered when a primary species is set
            (the name is painted over the primary's image). A dark pill
            background keeps it readable across any lifeform art. */}
        {currentFigment?.primarySpecies && (
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              minWidth: 220,
              maxWidth: 280,
              textAlign: 'center',
              zIndex: 3,
              px: 2,
              py: 0.4,
              borderRadius: '999px',
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0.6) 75%, rgba(0,0,0,0) 100%)',
            }}
            style={{
              top: `calc(50% + ${NAME_OFFSET_Y}px)`,
            }}
          >
            <FigmentNameEditor
              displayName={displayName}
              isAutoName={isAutoName}
              isEvoked={isEvoked}
              onRename={handleRename}
            />
            <FigmentUpgradesDisplay />
          </Box>
        )}

        {/* Secondary lifeform slot. Only shown once a primary is set;
            picking a secondary before a primary makes no sense. */}
        {currentFigment?.primarySpecies && (
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
            style={{
              top: `calc(50% + ${SECONDARY_OFFSET_Y}px)`,
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  {secondarySlotDisabled ? (
                    <>
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontFamily: 'fancyFont',
                        }}
                      >
                        {t('Secondary unavailable')}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '100%',
                        }}
                      >
                        {t(
                          'Reach another terminal evolution (one different from the primary) to unlock the secondary slot.',
                        )}
                      </Typography>
                    </>
                  ) : currentFigment?.secondarySpecies ? (
                    <>
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontFamily: 'fancyFont',
                        }}
                      >
                        {t(currentFigment.secondarySpecies)}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '95%',
                          opacity: 0.8,
                        }}
                      >
                        {t('Click to change the secondary species.')}
                      </Typography>
                    </>
                  ) : (
                    <>
                      <Typography
                        sx={{
                          fontSize: '120%',
                          fontFamily: 'fancyFont',
                        }}
                      >
                        {t('Select Secondary Species')}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: '95%',
                          opacity: 0.8,
                        }}
                      >
                        {t('Pick a second terminal lifeform to round out this figment.')}
                      </Typography>
                    </>
                  )}
                </GameTooltipBox>
              )}
            >
              <Box>
                <FigmentEvolutionSlot
                  role="secondary"
                  speciesName={currentFigment?.secondarySpecies}
                  onClick={() => setPicker('secondary')}
                  disabled={secondarySlotDisabled}
                  size={SECONDARY_SIZE}
                  showLabel={false}
                />
              </Box>
            </GameTooltip>
          </Box>
        )}
      </Box>

      {/* Evoke + Stances + Manifest buttons, centred horizontally beneath the
          circle. Always rendered so they read as part of the tab even before a
          figment is built; individual buttons disable themselves as needed. */}
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          zIndex: 5,
        }}
        style={{
          top: `calc(50% + ${CIRCLE_RADIUS + 60}px)`,
        }}
      >
        <Box sx={{ position: 'absolute', right: '100%', mr: 6 }}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                    fontFamily: 'fancyFont',
                  }}
                >
                  {isEvoked ? t('Evoked') : t('Evoke')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '100%',
                  }}
                >
                  {isEvoked
                    ? t('This figment fights alongside you in combat. Click to dismiss it.')
                    : t('Call this figment to fight beside you in combat.')}
                </Typography>
                {!canEvoke && (
                  <Typography
                    sx={{
                      fontSize: '95%',
                      opacity: 0.85,
                      mt: 0.5,
                    }}
                  >
                    {t('A primary species must be chosen before this figment can be evoked.')}
                  </Typography>
                )}
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={lifeEvokeButton}>
              <Box>
                <GameButton
                  disabled={!canEvoke}
                  onClick={() => {
                    playSfx('Select');
                    handleEvokeToggle();
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    px: 3,
                    py: 1,
                    border: 'var(--afnm-lifetab-37-0)',
                    opacity: 'var(--afnm-lifetab-37-1)',
                    whiteSpace: 'nowrap',
                  }}
                  style={cssVariableStyle({
                    '--afnm-lifetab-37-0': isEvoked
                      ? '2px solid rgba(125, 200, 255, 0.9)'
                      : undefined,
                    '--afnm-lifetab-37-1': canEvoke ? 1 : 0.5,
                  })}
                >
                  {isEvoked ? (
                    <Star fontSize="small" sx={{ color: '#9bd6ff', mr: 1 }} />
                  ) : (
                    <StarBorder fontSize="small" sx={{ mr: 1 }} />
                  )}
                  <Typography
                    style={{
                      color: isEvoked ? '#bfe6ff' : undefined,
                    }}
                  >
                    {isEvoked ? t('Evoked') : t('Evoke')}
                  </Typography>
                </GameButton>
              </Box>
            </TutorialWrapper>
          </GameTooltip>
        </Box>

        <TutorialWrapper elementId={lifeStanceButton}>
          <Box>
            <GameIconButton
              disabled={!currentFigment?.primarySpecies}
              onClick={() => {
                playSfx('Select');
                setStanceEditorOpen(true);
              }}
              tooltip={
                currentFigment?.primarySpecies
                  ? t('Edit stances')
                  : t('Configure a primary species to edit stances')
              }
            >
              <LocalLibrary />
            </GameIconButton>
          </Box>
        </TutorialWrapper>

        <GameIconButton
          sx={{ ml: 1 }}
          disabled={!currentFigment?.primarySpecies}
          onClick={() => {
            playSfx('Select');
            setImageEditorOpen(true);
          }}
          tooltip={
            currentFigment?.primarySpecies
              ? t('Upload custom images')
              : t('Select a primary species to upload custom images')
          }
        >
          <AddPhotoAlternate />
        </GameIconButton>

        <Box sx={{ position: 'absolute', left: '100%', ml: 6 }}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontFamily: 'fancyFont',
                  }}
                >
                  {t('Manifest')}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {isAlreadyManifested
                    ? t('This figment is already manifested in the world.')
                    : isFirstManifest
                      ? t('Press the figment outward and let it walk the world as its own being.')
                      : t(
                          'Swap your manifestation to this figment. Aspects, focus, location, and diary persist.',
                        )}
                </Typography>
                {!manifestReady && (
                  <Typography
                    sx={{
                      fontSize: '95%',
                      opacity: 0.85,
                      mt: 0.5,
                    }}
                  >
                    {t(
                      'The primary species must be evolved to at least a tier 2 lifeform before this figment can be manifested.',
                    )}
                  </Typography>
                )}
                {isFirstManifest && (
                  <Typography
                    sx={{
                      fontSize: '95%',
                      opacity: 0.85,
                      mt: 0.5,
                    }}
                  >
                    {parseTooltipLine(
                      t('Costs <num>{cost}</num> qi (you have <num>{have}</num>).', {
                        cost: manifestQiCost,
                        have: Math.floor(player.qi),
                      }),
                    )}
                  </Typography>
                )}
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={lifeManifestButton}>
              <Box>
                <GameButton
                  disabled={!manifestEnabled}
                  onClick={handleManifest}
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    px: 3,
                    py: 1,
                    opacity: 'var(--afnm-lifetab-56-0)',
                    border: 'var(--afnm-lifetab-56-1)',
                  }}
                  style={cssVariableStyle({
                    '--afnm-lifetab-56-0': manifestEnabled ? 1 : 0.45,
                    '--afnm-lifetab-56-1': isAlreadyManifested ? '2px solid gold' : undefined,
                  })}
                >
                  {isAlreadyManifested ? (
                    <AutoAwesome fontSize="small" sx={{ color: 'gold', mr: 1 }} />
                  ) : manifestEnabled ? (
                    <AutoAwesome fontSize="small" sx={{ mr: 1 }} />
                  ) : (
                    <Lock fontSize="small" sx={{ mr: 1 }} />
                  )}
                  <Typography
                    style={{
                      color: isAlreadyManifested ? 'gold' : undefined,
                    }}
                  >
                    {isAlreadyManifested ? t('Manifested') : t('Manifest')}
                  </Typography>
                </GameButton>
              </Box>
            </TutorialWrapper>
          </GameTooltip>
        </Box>
      </Box>

      {/* Left panel: persistent Manifested / Evoked role slots */}
      <FigmentRolePanel
        evokedFigmentId={evokedFigmentId}
        manifestedFigmentId={manifestation?.figmentId}
        figments={storedFigments}
        onSelect={handleSwitch}
      />

      {/* Side panel: figment list + new + delete */}
      <FigmentSidepanel
        current={currentFigment}
        evokedFigmentId={evokedFigmentId}
        manifestedFigmentId={manifestation?.figmentId}
        figments={storedFigments}
        onCreate={handleCreate}
        onSwitch={handleSwitch}
        onDelete={handleDelete}
        onReorder={handleReorder}
        onImported={handleImported}
      />

      {picker && (
        <FinalEvolutionPickerDialog
          role={picker}
          unlockedSpecies={unlockedSpecies}
          currentSelection={
            picker === 'primary' ? currentFigment?.primarySpecies : currentFigment?.secondarySpecies
          }
          oppositeSelection={
            picker === 'primary' ? currentFigment?.secondarySpecies : currentFigment?.primarySpecies
          }
          onClose={() => setPicker(null)}
          onSelect={handlePickFinal}
        />
      )}

      {essenceEditorOpen && currentFigment && (
        <EssenceManagerDialog
          figmentId={currentFigment.id}
          assignedTiers={assignedTiers}
          onClose={() => setEssenceEditorOpen(false)}
        />
      )}

      {stanceEditorOpen && currentFigment && (
        <GameDialog
          id="figment-stances"
          onClose={() => setStanceEditorOpen(false)}
          width="lg"
          height="82vh"
          showBackdrop
          title={t('Stances: {name}', { name: displayName })}
        >
          <FigmentStancesManager figmentId={currentFigment.id} />
        </GameDialog>
      )}

      {currentFigment && (
        <CustomImageUploadDialog
          open={imageEditorOpen}
          onClose={() => setImageEditorOpen(false)}
          onSave={handleSaveCustomImages}
          initialImages={currentFigment.customImages}
          combatPosesOnly
          title={t('Custom Figment Images: {name}', { name: displayName })}
          description={t(
            'Upload custom images for this figment. They replace its art in combat, the world, and here. Only the Idle pose is required.',
          )}
        />
      )}
    </Box>
  );
};
