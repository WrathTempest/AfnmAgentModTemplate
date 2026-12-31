import { cssVariableStyle } from '../../util/inlineStyles';
import { useControllerActions } from '../controller/useControllerActions';
import { Box, Typography, IconButton, TextField, Collapse } from '@mui/material';
import {
  Upload,
  Clear,
  Check,
  Add,
  Delete,
  DragIndicator,
  KeyboardArrowDown,
  KeyboardArrowUp,
  Calculate,
  CheckCircle,
  ErrorOutlined,
  Tune,
  Flip,
  RestartAlt,
} from '@mui/icons-material';
import { Slider } from '@mui/material';
import { useState, useEffect, useRef, useMemo } from 'react';
import type { Identifier, XYCoord } from 'dnd-core';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from '../../util/HTML5Backend';
import uuid from 'v4-uuid';
import { useSelector } from 'react-redux';
import { GameDialog } from './GameDialog';
import { GameButton } from '../mui/GameButton';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useGameFlags } from '../hooks/useGameFlags';
import { t } from '../../util/translation';
import { testVariantExpression, ExpressionTestResult } from '../../util/testVariantExpression';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { getAllTechniqueVariables } from '../../util/getAllTechniqueVariables';
import { getVariablesFromCraftingEntity } from '../../util/craftingUtils';
import type { RootState } from '../../store';
import type { AnimationType, EntityImage, ImagePack } from '../../types/entityImage';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { defaultProgressState, defaultRecipeStats } from '../../store/slices/crafting/statics';
import { characterMap } from '../../data/characters/characters';
import { flag } from '../../util/flag';

// Convert filename to customimg:// protocol URL for preview
const getPreviewURL = (filename: string): string => {
  return `customimg://${filename}`;
};

interface CustomImageUploadDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (images: EntityImage | undefined) => void;
  initialImages?: EntityImage;
  /** Override the dialog heading. Defaults to the player-character wording. */
  title?: string;
  /** Override the intro line below the heading. */
  description?: string;
  /** Show only combat poses when editing a figment. */
  combatPosesOnly?: boolean;
}

type AnimationTypeEntry = {
  type: AnimationType;
  label: string;
  description: string;
  required: boolean;
  priorityIndex?: number;
};

type FramableAnimationType =
  'idle' | 'hit' | 'support' | 'defensive' | 'utility' | 'offensive' | 'aggressive';

type FramableScaleKey =
  | 'idleScale'
  | 'hitScale'
  | 'supportScale'
  | 'defensiveScale'
  | 'utilityScale'
  | 'offensiveScale'
  | 'aggressiveScale';

type FramableOffsetKey =
  | 'idleOffset'
  | 'hitOffset'
  | 'supportOffset'
  | 'defensiveOffset'
  | 'utilityOffset'
  | 'offensiveOffset'
  | 'aggressiveOffset';

interface FrameFieldNames {
  scale: FramableScaleKey;
  offset: FramableOffsetKey;
}

const frameFieldNames: Record<FramableAnimationType, FrameFieldNames> = {
  idle: { scale: 'idleScale', offset: 'idleOffset' },
  hit: { scale: 'hitScale', offset: 'hitOffset' },
  support: { scale: 'supportScale', offset: 'supportOffset' },
  defensive: { scale: 'defensiveScale', offset: 'defensiveOffset' },
  utility: { scale: 'utilityScale', offset: 'utilityOffset' },
  offensive: { scale: 'offensiveScale', offset: 'offensiveOffset' },
  aggressive: { scale: 'aggressiveScale', offset: 'aggressiveOffset' },
};

const getFrameValues = (
  pack: ImagePack,
  type: FramableAnimationType,
  inheritedFlipX?: boolean,
) => {
  const fields = frameFieldNames[type];
  return {
    scale: pack[fields.scale] ?? 1,
    offset: pack[fields.offset] ?? { x: 0, y: 0 },
    flipX: pack.flipX ?? inheritedFlipX ?? false,
  };
};

interface ImageFrameEditorDialogProps {
  open: boolean;
  image?: string;
  pack: ImagePack;
  type: FramableAnimationType;
  label: string;
  inheritedFlipX?: boolean;
  onChange: (scale: number, offset: { x: number; y: number }, flipX: boolean) => void;
  onClose: () => void;
}

const ImageFrameEditorDialog: React.FC<ImageFrameEditorDialogProps> = ({
  open,
  image,
  pack,
  type,
  label,
  inheritedFlipX,
  onChange,
  onClose,
}) => {
  const values = getFrameValues(pack, type, inheritedFlipX);
  const update = (field: 'scale' | 'x' | 'y', value: number | number[]) => {
    const numericValue = Array.isArray(value) ? (value[0] ?? 0) : value;
    const offset = { ...values.offset };
    if (field === 'x') offset.x = numericValue;
    if (field === 'y') offset.y = numericValue;
    onChange(field === 'scale' ? numericValue : values.scale, offset, values.flipX);
  };

  if (!open) return null;

  return (
    <GameDialog
      id="custom-image-framing"
      onClose={onClose}
      title={`${t('Adjust Framing')} · ${label}`}
      width="sm"
      showBackdrop
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          p: 2,
        }}
      >
        <Typography
          sx={{
            color: 'text.secondary',
            textAlign: 'center',
          }}
        >
          {t('Adjust how this image appears in the player portrait.')}
        </Typography>
        <Box
          sx={{
            position: 'relative',
            width: '200px',
            height: '200px',
          }}
        >
          <Box
            sx={{
              width: '240px',
              height: '240px',
              position: 'absolute',
              top: '-20px',
              left: '-20px',
              pointerEvents: 'none',
              overflow: 'hidden',
              borderRadius: '100%',
              border: '2px solid gold',
            }}
          />
          <Box
            sx={{
              width: '100%',
              height: '100%',
              position: 'relative',
              pointerEvents: 'none',
              background: 'rgba(240,240,230,0.6)',
              overflow: 'hidden',
              borderRadius: '100%',
              border: '5px solid rgba(236, 177, 13, 1)',
              outline: '5px solid rgba(95, 62, 25, 1)',
            }}
          >
            {image ? (
              <Box
                component="img"
                src={getPreviewURL(image)}
                alt=""
                aria-hidden="true"
                style={{
                  transform: `translate(${values.offset.x}px, ${values.offset.y}px) scale(${values.scale}) scaleX(${values.flipX ? -1 : 1})`,
                }}
                sx={{
                  position: 'absolute',
                  top: '-5px',
                  left: '-100px',
                  width: '400px',
                  height: '400px',
                  imageRendering: 'smooth',
                  objectFit: 'contain',
                  transformOrigin: 'center center',
                }}
              />
            ) : (
              <Typography
                sx={{
                  position: 'absolute',
                  top: '50%',
                  width: '100%',
                  textAlign: 'center',
                  color: 'text.secondary',
                  transform: 'translateY(-50%)',
                }}
              >
                {t('Upload an image to adjust its framing.')}
              </Typography>
            )}
          </Box>
        </Box>
        <Box
          sx={{
            width: 'min(420px, 100%)',
            display: 'grid',
            gridTemplateColumns: 'auto 1fr auto',
            gap: 1,
            alignItems: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '85%',
            }}
          >
            {t('Scale')}
          </Typography>
          <Slider
            size="small"
            min={0.5}
            max={2}
            step={0.01}
            value={values.scale}
            onChange={(_, value) => update('scale', value)}
            disabled={!image}
          />
          <Typography
            sx={{
              fontSize: '80%',
              minWidth: '42px',
              textAlign: 'right',
            }}
          >
            {values.scale.toFixed(2)}
          </Typography>
          <Typography
            sx={{
              fontSize: '85%',
            }}
          >
            {t('Horizontal')}
          </Typography>
          <Slider
            size="small"
            min={-200}
            max={200}
            step={1}
            value={values.offset.x}
            onChange={(_, value) => update('x', value)}
            disabled={!image}
          />
          <Typography
            sx={{
              fontSize: '80%',
              minWidth: '42px',
              textAlign: 'right',
            }}
          >
            {values.offset.x}px
          </Typography>
          <Typography
            sx={{
              fontSize: '85%',
            }}
          >
            {t('Vertical')}
          </Typography>
          <Slider
            size="small"
            min={-200}
            max={200}
            step={1}
            value={values.offset.y}
            onChange={(_, value) => update('y', value)}
            disabled={!image}
          />
          <Typography
            sx={{
              fontSize: '80%',
              minWidth: '42px',
              textAlign: 'right',
            }}
          >
            {values.offset.y}px
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            gap: 1,
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Flip horizontally')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              aria-label={t('Flip horizontally')}
              aria-pressed={values.flipX}
              disabled={!image}
              onClick={() => onChange(values.scale, values.offset, !values.flipX)}
              sx={(theme) => ({
                color: values.flipX
                  ? theme.palette.mode === 'dark'
                    ? '#d4af37'
                    : 'darkgoldenrod'
                  : 'text.secondary',
              })}
            >
              <Flip fontSize="small" />
            </IconButton>
          </GameTooltip>
          <GameButton
            disabled={
              !image ||
              (values.scale === 1 &&
                values.offset.x === 0 &&
                values.offset.y === 0 &&
                !values.flipX)
            }
            onClick={() => onChange(1, { x: 0, y: 0 }, false)}
          >
            <RestartAlt fontSize="small" sx={{ mr: 0.5 }} />
            {t('Reset framing')}
          </GameButton>
          <GameButton onClick={onClose}>{t('Done')}</GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};

function getAnimationTypes(): AnimationTypeEntry[] {
  return [
    {
      type: 'idle',
      label: t('Idle'),
      description: t('Default standing pose'),
      required: true,
    },
    {
      type: 'hit',
      label: t('Hit'),
      description: t('When taking damage'),
      required: false,
    },
    {
      type: 'support',
      label: t('Support', {}, 'techPriority'),
      description: t('Priority 1'),
      required: false,
      priorityIndex: 0,
    },
    {
      type: 'defensive',
      label: t('Defensive', undefined, 'techniquePriorities'),
      description: t('Priority 2'),
      required: false,
      priorityIndex: 1,
    },
    {
      type: 'utility',
      label: t('Utility', undefined, 'techniquePriorities'),
      description: t('Priority 3'),
      required: false,
      priorityIndex: 2,
    },
    {
      type: 'offensive',
      label: t('Offensive', undefined, 'techniquePriorities'),
      description: t('Priority 4'),
      required: false,
      priorityIndex: 3,
    },
    {
      type: 'aggressive',
      label: t('Aggressive', undefined, 'techniquePriorities'),
      description: t('Priority 5'),
      required: false,
      priorityIndex: 4,
    },
    {
      type: 'craftingSupport',
      label: t('Craft: Support'),
      description: t('Crafting support actions (falls back to Support)'),
      required: false,
    },
    {
      type: 'craftingStabilize',
      label: t('Craft: Stabilize'),
      description: t('Crafting stabilize actions (falls back to Defensive)'),
      required: false,
    },
    {
      type: 'craftingRefine',
      label: t('Craft: Refine'),
      description: t('Crafting refine actions (falls back to Utility)'),
      required: false,
    },
    {
      type: 'craftingFusion',
      label: t('Craft: Fusion'),
      description: t('Crafting fusion actions (falls back to Aggressive)'),
      required: false,
    },
    {
      type: 'dualCultivationIdle',
      label: t('Dual Cultivation', undefined, 'screenLabel'),
      description: t('Idle pose during dual cultivation'),
      required: false,
    },
    {
      type: 'dualCultivationSatisfaction',
      label: t('Giving Satisfaction'),
      description: t('When your partner gains satisfaction'),
      required: false,
    },
    {
      type: 'dualCultivationPain',
      label: t('Giving Pain'),
      description: t('When your partner gains pain'),
      required: false,
    },
  ];
}

interface PosePackEditorProps {
  basePack?: ImagePack;
  images: ImagePack;
  onChange: (images: ImagePack) => void;
  combatPosesOnly?: boolean;
  onSelectFraming?: (type: FramableAnimationType) => void;
  /** Whether the Idle pose shows a required marker. Variants inherit idle from
   *  the base pack, so only the base pack marks it required. */
  idleRequired?: boolean;
}

/*
 * Build the merged variable context used to dry-run pose-variant conditions
 * in the test button. Combines the live flags with whatever surface locals
 * are currently available (combat, crafting, auction, dual cultivation, jade
 * cutting). Locals win on collision, matching `getActivePlayerPosePack`'s
 * merge order so test results mirror what runtime will see.
 */
const useTestVariables = (): Record<string, number> => {
  const { flags } = useGameFlags();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const combatState = useSelector((state: RootState) => state.combat);
  const crafting = useSelector((state: RootState) => state.crafting);
  const auction = useSelector((state: RootState) => state.auction);
  const dualCultivation = useSelector((state: RootState) => state.dualCultivation);
  const stoneCutting = useSelector((state: RootState) => state.stoneCutting);

  return useMemo(() => {
    // Seed with every buff variable any technique in the game could surface,
    // all defaulted to 0, so a condition can reference any in-game buff even
    // when it is not currently active. Live values below overwrite these.
    //
    // Also seed `currentEventCharacter_<FlagName>` for every character. The
    // live flags only set this to 1 when the corresponding character is on
    // screen during an event; pre-seeding every entry to 0 lets the variant
    // tester surface the correct names/spellings in its symbol set even when
    // no event is active, and stops them showing up as missing variables.
    const eventCharacterFlags: Record<string, number> = {};
    for (const character of Object.values(characterMap)) {
      eventCharacterFlags['currentEventCharacter_' + flag(character.name)] = 0;
    }
    const merged: Record<string, number> = {
      ...getAllTechniqueVariables(),
      ...eventCharacterFlags,
      ...flags,
    };

    // Combat: only fold in when a combat is loaded. Otherwise combat-only
    // expressions like `hp < maxhp * 0.3` would silently resolve against 0s.
    if (combatState.playerState) {
      Object.assign(merged, getVariablesFromEntity(combatState.playerState).asRecord());
      if (combatState.enemyState) {
        const enemyVars = getVariablesFromEntity(
          combatState.enemyState,
          combatState.playerState,
        ).asRecord();
        // Surface the enemy under `target.*` to mirror what stat equations see.
        (merged as Record<string, number | Record<string, number>>).target = enemyVars;
      }
    } else {
      Object.assign(
        merged,
        getVariablesFromEntity(createPlayerCombatEntity(player, breakthrough, flags)).asRecord(),
      );
    }

    // Crafting: fold in whenever a recipe is being crafted.
    if (crafting.player && crafting.recipeStats && crafting.progressState) {
      Object.assign(
        merged,
        getVariablesFromCraftingEntity(
          crafting.player,
          crafting.recipeStats,
          crafting.progressState,
        ),
      );
    } else {
      Object.assign(
        merged,
        getVariablesFromCraftingEntity(
          createPlayerCraftingEntity(player, breakthrough),
          defaultRecipeStats,
          defaultProgressState,
        ),
      );
    }

    // Auction surface locals.
    if (auction.auction !== undefined) {
      const funds = (inventory.money ?? 1) / (auction.startPlayerFunds ?? 1);
      merged.money = inventory.money ?? 0;
      merged.funds = funds;
      merged.inBidding = auction.playerIn ? 1 : 0;
      merged.startPlayerFunds = auction.startPlayerFunds ?? 0;
    } else {
      merged.funds = 0;
      merged.inBidding = 0;
      merged.startPlayerFunds = 0;
    }

    // Dual cultivation surface locals.
    if (dualCultivation.progressState) {
      const resources = dualCultivation.progressState.resources;
      merged.energy = dualCultivation.progressState.energy ?? 0;
      merged.satisfaction = dualCultivation.progressState.satisfaction ?? 0;
      merged.maxEnergy = dualCultivation.partner?.stats.energy ?? 0;
      merged.maxSatisfaction = dualCultivation.partner?.stats.satisfaction ?? 0;
      merged.painThreshold = dualCultivation.partner?.stats.painThreshold ?? 0;
      merged.excitement = resources?.excitement ?? 0;
      merged.harmony = resources?.harmony ?? 0;
      merged.pain = resources?.pain ?? 0;
      merged.rhythm = resources?.rhythm ?? 0;
    } else {
      merged.energy = 0;
      merged.satisfaction = 0;
      merged.maxEnergy = 0;
      merged.maxSatisfaction = 0;
      merged.painThreshold = 0;
      merged.excitement = 0;
      merged.harmony = 0;
      merged.pain = 0;
      merged.rhythm = 0;
    }

    // Jade / stone cutting surface locals.
    if (stoneCutting.abilityPower !== undefined) {
      merged.abilityPower = stoneCutting.abilityPower ?? 0;
      merged.turn = stoneCutting.turn ?? 0;
      merged.stonesCollected = stoneCutting.gainedItems?.length ?? 0;
      merged.stonesBoughtForFree = stoneCutting.stonesBoughtForFree ?? 0;
      merged.money = inventory.money ?? 0;
    } else {
      merged.abilityPower = 0;
      merged.turn = 0;
      merged.stonesCollected = 0;
      merged.stonesBoughtForFree = 0;
    }

    return merged;
  }, [
    flags,
    inventory.money,
    combatState,
    crafting.player,
    crafting.recipeStats,
    crafting.progressState,
    auction.auction,
    auction.playerIn,
    auction.startPlayerFunds,
    dualCultivation.progressState,
    dualCultivation.partner,
    stoneCutting.abilityPower,
    stoneCutting.turn,
    stoneCutting.gainedItems,
    stoneCutting.stonesBoughtForFree,
    player,
    breakthrough,
  ]);
};

interface ConditionTesterProps {
  condition: string;
  variables: Record<string, number>;
}

/**
 * "Test" button rendered to the right of each variant's condition TextField.
 * Shows a green check + true/false badge when the expression parses and
 * evaluates, or a red cross with a tooltip listing parse errors, unresolved
 * symbols, and "did you mean" suggestions for typos.
 */
const ConditionTester: React.FC<ConditionTesterProps> = ({ condition, variables }) => {
  // Re-run the test on every keystroke so the result badge updates live.
  const liveResult = useMemo<ExpressionTestResult>(
    () => testVariantExpression(condition, variables),
    [condition, variables],
  );

  const isValid = liveResult.parsed && liveResult.error === null && liveResult.truthy !== null;
  const isInvalid =
    !liveResult.parsed || liveResult.error !== null || liveResult.missing.length > 0;

  const tooltip = (
    <GameTooltipBox>
      <TooltipLine>
        {isValid
          ? t('Evaluates to {value} ({truthy})', {
              value: liveResult.value,
              truthy: liveResult.truthy ? 'true' : 'false',
            })
          : t('Expression has issues')}
      </TooltipLine>
      {!liveResult.parsed && (
        <Typography
          sx={{
            fontSize: '90%',
            color: 'error.main',
            mt: 0.5,
          }}
        >
          {t('Parse error: {error}', { error: liveResult.error ?? '' })}
        </Typography>
      )}
      {liveResult.parsed && liveResult.error && (
        <Typography
          sx={{
            fontSize: '90%',
            color: 'error.main',
            mt: 0.5,
          }}
        >
          {t('Eval error: {error}', { error: liveResult.error })}
        </Typography>
      )}
      {liveResult.missing.length > 0 && (
        <>
          <Typography
            sx={{
              fontSize: '90%',
              mt: 0.5,
            }}
          >
            {t('Missing variables:')}
          </Typography>
          {liveResult.missing.map((sym) => (
            <Typography
              key={sym}
              sx={{
                fontSize: '90%',
                pl: 1,
              }}
            >
              {'• '}
              {sym}
              {liveResult.suggestions[sym] && liveResult.suggestions[sym]!.length > 0 && (
                <>
                  {' - '}
                  {t('did you mean: {suggestions}?', {
                    suggestions: liveResult.suggestions[sym]!.join(', '),
                  })}
                </>
              )}
            </Typography>
          ))}
        </>
      )}
    </GameTooltipBox>
  );

  const iconColor = isInvalid
    ? 'error.main'
    : isValid
      ? liveResult.truthy
        ? 'success.main'
        : 'warning.main'
      : 'text.secondary';

  const Icon = isInvalid ? ErrorOutlined : isValid ? CheckCircle : Calculate;

  return (
    <GameTooltip provider={() => tooltip}>
      <IconButton
        sx={(theme) => ({
          color: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
          padding: '6px',
          '& .MuiSvgIcon-root': {
            color: 'var(--afnm-theme-customimageuploaddialog-30-0)',
          },
        })}
        style={cssVariableStyle({
          '--afnm-theme-customimageuploaddialog-30-0': iconColor,
        })}
      >
        <Icon fontSize="small" />
      </IconButton>
    </GameTooltip>
  );
};

interface VariantRowProps {
  basePack: ImagePack;
  variant: ImagePack;
  index: number;
  count: number;
  expanded: boolean;
  onToggleExpanded: () => void;
  onChangeTitle: (title: string) => void;
  onChangeCondition: (condition: string) => void;
  onChangePoses: (pack: ImagePack) => void;
  onRemove: () => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  combatPosesOnly?: boolean;
  onSelectFraming: (type: FramableAnimationType) => void;
  /** Stable fallback label used when the variant has no title. Travels with the
   *  variant across reorders so drag changes are visible. */
  defaultLabel: string;
}

/**
 * The 4-column grid of pose cards for a single pose pack. Used both for the base
 * pack and for each variant pack so the upload UI is never duplicated.
 */
const PosePackEditor: React.FC<PosePackEditorProps> = ({
  basePack,
  images,
  onChange,
  combatPosesOnly = false,
  onSelectFraming,
  idleRequired = true,
}) => {
  const playSfx = usePlaySfx();
  const animationTypes = getAnimationTypes().filter(
    (entry) =>
      !combatPosesOnly ||
      !(entry.type.startsWith('crafting') || entry.type.startsWith('dualCultivation')),
  );

  const previewPack = { ...basePack, ...images };
  // The effective preview for a pose, applying the same closest-priority
  // fallback logic the runtime uses so the user sees what will actually render.
  const getEffectiveImage = (type: AnimationType, priorityIndex?: number): string | undefined => {
    if (previewPack[type]) {
      return getPreviewURL(previewPack[type]!);
    }

    if (type === 'craftingSupport') {
      return getEffectiveImage('support', 0);
    }
    if (type === 'craftingStabilize') {
      return getEffectiveImage('defensive', 1);
    }
    if (type === 'craftingRefine') {
      return getEffectiveImage('utility', 2);
    }
    if (type === 'craftingFusion') {
      return getEffectiveImage('aggressive', 4);
    }

    if (type === 'dualCultivationSatisfaction' || type === 'dualCultivationPain') {
      return getEffectiveImage('dualCultivationIdle');
    }

    if (type === 'hit') {
      return previewPack.idle ? getPreviewURL(previewPack.idle) : undefined;
    }

    if (priorityIndex !== undefined) {
      const priorityKeys: AnimationType[] = [
        'support',
        'defensive',
        'utility',
        'offensive',
        'aggressive',
      ];

      let minDistance = Infinity;
      let closestFilename: string | undefined;

      for (let i = 0; i < priorityKeys.length; i++) {
        const key = priorityKeys[i];
        if (previewPack[key]) {
          const distance = Math.abs(i - priorityIndex);
          if (distance < minDistance) {
            minDistance = distance;
            closestFilename = previewPack[key];
          }
        }
      }

      const fallbackFilename = closestFilename ?? previewPack.idle;
      return fallbackFilename ? getPreviewURL(fallbackFilename) : undefined;
    }

    return previewPack.idle ? getPreviewURL(previewPack.idle) : undefined;
  };

  const handleSelectImage = async (animType: AnimationType) => {
    try {
      const imagePath = await window.myFS?.selectCustomImage();
      if (imagePath) {
        onChange({ ...images, [animType]: imagePath });
        playSfx('Confirm');
      }
    } catch (error) {
      console.error('Error selecting custom image:', error);
    }
  };

  const handleClearImage = (animType: AnimationType) => {
    const newImages = { ...images };
    delete newImages[animType];
    onChange(newImages);
    playSfx('Cancel');
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 2,
      }}
    >
      {animationTypes.map(({ type, label, description, required, priorityIndex }) => {
        const effectiveImage = getEffectiveImage(type, priorityIndex);
        const isUsingFallback = !images[type] && effectiveImage;
        const showRequired = required && idleRequired;
        const canAdjustFraming =
          type === 'idle' && Boolean(images[type]) && Boolean(onSelectFraming);

        return (
          <Box
            key={type}
            sx={[
              {
                gridColumnStart: type === 'dualCultivationIdle' ? 1 : undefined,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              },
              (theme) => ({
                p: 1.5,
                background:
                  theme.palette.mode === 'dark' ? 'rgba(62, 39, 35, 0.3)' : 'rgba(0,0,0,0.05)',
                borderRadius: '8px',
                border:
                  theme.palette.mode === 'dark'
                    ? '2px solid rgba(139, 90, 43, 0.5)'
                    : '2px solid darkgrey',
              }),
            ]}
          >
            {/* Preview */}
            <Box
              role={canAdjustFraming ? 'button' : undefined}
              tabIndex={canAdjustFraming ? 0 : undefined}
              onClick={canAdjustFraming ? () => onSelectFraming?.(type) : undefined}
              onKeyDown={
                canAdjustFraming
                  ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelectFraming?.(type);
                      }
                    }
                  : undefined
              }
              style={{
                cursor: canAdjustFraming ? 'pointer' : 'default',
              }}
              data-afnm-customimageuploaddialog-style-34-0={canAdjustFraming ? 'true' : 'false'}
              sx={[
                {
                  position: 'relative',
                  width: '100%',
                  height: '120px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                (theme) => ({
                  background:
                    theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.5)',
                  border:
                    theme.palette.mode === 'dark' ? '2px solid #8b5a2b' : '2px solid darkgrey',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  '&:where([data-afnm-customimageuploaddialog-style-34-0="true"]):hover': {
                    borderColor: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
                  },
                }),
              ]}
            >
              {effectiveImage ? (
                <>
                  <Box
                    component="img"
                    src={effectiveImage}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                    style={{
                      opacity: isUsingFallback ? 0.5 : 1,
                      transform: `scaleX(${images.flipX ?? basePack?.flipX ? -1 : 1})`,
                    }}
                  />
                  {isUsingFallback && (
                    <Box
                      sx={[
                        {
                          position: 'absolute',
                          bottom: 4,
                          right: 4,
                          px: 0.75,
                          py: 0.25,
                        },
                        (theme) => ({
                          background:
                            theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.7)',
                          borderRadius: '4px',
                        }),
                      ]}
                    >
                      <Typography
                        sx={{
                          fontSize: '70%',
                          color: 'warning.main',
                        }}
                      >
                        {t('Fallback')}
                      </Typography>
                    </Box>
                  )}
                </>
              ) : (
                <Typography
                  sx={{
                    fontSize: '80%',
                    color: 'text.secondary',
                  }}
                >
                  {t('No Image')}
                </Typography>
              )}
            </Box>
            {/* Info */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '110%',
                    fontWeight: 600,
                  }}
                >
                  {label}
                  {showRequired && (
                    <Typography
                      component="span"
                      sx={{
                        color: 'error.main',
                        ml: 0.5,
                      }}
                    >
                      *
                    </Typography>
                  )}
                </Typography>
                {images[type] && <Check sx={{ color: 'success.main', fontSize: '16px' }} />}
              </Box>
              <Typography
                sx={{
                  fontSize: '85%',
                  color: 'text.secondary',
                }}
              >
                {description}
              </Typography>
            </Box>
            {/* Actions */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 1,
                mt: 'auto',
              }}
            >
              {canAdjustFraming && (
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>{t('Adjust Framing')}</TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    onClick={() => onSelectFraming?.(type)}
                    onMouseEnter={() => playSfx('Hover')}
                    sx={(theme) => ({
                      color: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
                      padding: '6px',
                    })}
                  >
                    <Tune fontSize="small" />
                  </IconButton>
                </GameTooltip>
              )}
              {images[type] ? (
                <>
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <TooltipLine>{t('Replace Image')}</TooltipLine>
                      </GameTooltipBox>
                    )}
                  >
                    <IconButton
                      onClick={() => handleSelectImage(type)}
                      onMouseEnter={() => playSfx('Hover')}
                      sx={(theme) => ({
                        color: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
                        padding: '6px',
                      })}
                    >
                      <Upload fontSize="small" />
                    </IconButton>
                  </GameTooltip>
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <TooltipLine>{t('Clear Image')}</TooltipLine>
                      </GameTooltipBox>
                    )}
                  >
                    <IconButton
                      onClick={() => handleClearImage(type)}
                      onMouseEnter={() => playSfx('Hover')}
                      sx={(theme) => ({
                        color: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
                        padding: '6px',
                      })}
                    >
                      <Clear fontSize="small" />
                    </IconButton>
                  </GameTooltip>
                </>
              ) : (
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <TooltipLine>{t('Upload Image')}</TooltipLine>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    onClick={() => handleSelectImage(type)}
                    onMouseEnter={() => playSfx('Hover')}
                    sx={(theme) => ({
                      color: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
                      padding: '6px',
                    })}
                  >
                    <Upload fontSize="small" />
                  </IconButton>
                </GameTooltip>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

/**
 * One draggable, collapsible variant row. The header carries the drag handle,
 * expand toggle, and remove button; the body holds the title, condition and
 * pose pack editor, and collapses to just the header when collapsed.
 */
const VariantRow: React.FC<VariantRowProps> = ({
  basePack,
  variant,
  index,
  count,
  expanded,
  onToggleExpanded,
  onChangeTitle,
  onChangeCondition,
  onChangePoses,
  onRemove,
  onMove,
  combatPosesOnly = false,
  onSelectFraming,
  defaultLabel,
}) => {
  const playSfx = usePlaySfx();

  // Merged variable context for the variant-condition tester. Built from every
  // surface that supplies locals at runtime (combat, crafting, auction, dual
  // cultivation, jade cutting) plus the live game flags.
  const testVariables = useTestVariables();

  const [{ isDragging }, drag] = useDrag({
    type: 'PoseVariant',
    item: () => ({ index }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const ref = useRef<HTMLDivElement>(null);
  useControllerActions(ref, {
    leftTrigger:
      index > 0
        ? {
            label: t('Move earlier'),
            run: () => onMove(index, index - 1),
          }
        : undefined,
    rightTrigger:
      index < count - 1
        ? {
            label: t('Move later'),
            run: () => onMove(index, index + 1),
          }
        : undefined,
  });
  const [, drop] = useDrop<{ index: number }, void, { handlerId: Identifier | null }>({
    accept: 'PoseVariant',
    collect(monitor) {
      return { handlerId: monitor.getHandlerId() };
    },
    hover(item: { index: number }, monitor) {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) return;

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset) return;
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

      // Only reorder once the cursor has crossed the row's vertical midpoint,
      // so the dragged row doesn't shuffle on every pixel.
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;

      onMove(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  // The whole row is a drop target, but dragging only begins from the title
  // row so the user can interact with the body inputs without starting a drag.
  const dropRef = (node: HTMLDivElement | null) => {
    ref.current = node;
    drop(node);
  };
  const dragRef = (node: HTMLDivElement | null) => {
    drag(node);
  };

  const { condition: _condition, title: _title, ...poses } = variant;
  const displayLabel = variant.title?.trim() || defaultLabel;
  const handlerId = (drop as unknown as { handlerId?: Identifier | null }).handlerId;

  return (
    <Box
      ref={dropRef}
      data-handler-id={handlerId}
      data-controller-key={defaultLabel}
      style={{
        opacity: isDragging ? 0.4 : 1,
      }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      <Box
        ref={dragRef}
        sx={[
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          },
          (theme) => ({
            borderTop:
              theme.palette.mode === 'dark'
                ? '1px solid rgba(139, 90, 43, 0.5)'
                : '1px solid darkgrey',
            pt: 2,
            cursor: 'grab',
            '&:active': { cursor: 'grabbing' },
          }),
        ]}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          <DragIndicator sx={{ color: 'text.secondary' }} />
          <Typography
            noWrap
            sx={{
              fontSize: '115%',
              fontWeight: 700,
            }}
          >
            {displayLabel}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {expanded
                    ? t('Collapse', undefined, 'expandToggle')
                    : t('Expand', undefined, 'expandToggle')}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={onToggleExpanded}
              onMouseEnter={() => playSfx('Hover')}
              sx={(theme) => ({
                color: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
                padding: '6px',
              })}
            >
              {expanded ? (
                <KeyboardArrowUp fontSize="small" />
              ) : (
                <KeyboardArrowDown fontSize="small" />
              )}
            </IconButton>
          </GameTooltip>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('Remove Variant')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={onRemove}
              onMouseEnter={() => playSfx('Hover')}
              sx={(theme) => ({
                color: theme.palette.mode === 'dark' ? '#d4af37' : 'darkgoldenrod',
                padding: '6px',
              })}
            >
              <Delete fontSize="small" />
            </IconButton>
          </GameTooltip>
        </Box>
      </Box>
      <Collapse in={expanded} unmountOnExit>
        <TextField
          fullWidth
          size="small"
          label={t('Title')}
          placeholder={t('e.g. Wounded, Eclipse')}
          value={variant.title ?? ''}
          onChange={(e) => onChangeTitle(e.target.value)}
          slotProps={{
            input: { sx: { fontSize: '100%' } },
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <TextField
            fullWidth
            size="small"
            sx={{ mt: 1 }}
            label={t('Condition')}
            placeholder="hp * 100 < maxhp * 30"
            value={variant.condition ?? ''}
            onChange={(e) => onChangeCondition(e.target.value)}
            slotProps={{
              input: { sx: { fontSize: '100%' } },
            }}
          />
          <ConditionTester condition={variant.condition ?? ''} variables={testVariables} />
        </Box>
        <Box
          sx={{
            mt: 1,
          }}
        >
          <PosePackEditor
            basePack={basePack}
            images={poses}
            onChange={onChangePoses}
            combatPosesOnly={combatPosesOnly}
            onSelectFraming={onSelectFraming}
            idleRequired={false}
          />
        </Box>
      </Collapse>
    </Box>
  );
};

export const CustomImageUploadDialog: React.FC<CustomImageUploadDialogProps> = ({
  open,
  onClose,
  onSave,
  initialImages = {},
  title,
  description,
  combatPosesOnly = false,
}) => {
  const playSfx = usePlaySfx();
  const [images, setImages] = useState<EntityImage>(initialImages);

  // Stable per-variant identifiers, generated when the dialog opens so React
  // keys survive drag-reorders without remounting (and losing text input
  // focus). Not persisted to the saved entity image.
  const [variantIds, setVariantIds] = useState<string[]>([]);

  // Stable per-variant creation numbers, used for the fallback label when a
  // variant has no title. They travel with the variant across reorders so drag
  // changes are visible (unlike an index-based label). Not persisted.
  const [variantNumbers, setVariantNumbers] = useState<number[]>([]);
  const nextVariantNumber = useRef(1);

  // Per-variant collapse state, keyed by variant id so a reorder preserves
  // whether each pack is expanded.
  const [expandedVariants, setExpandedVariants] = useState<Record<string, boolean>>({});

  // The framing editor targets one uploaded pose at a time. Variant indices
  // refer to the persisted array; the target is reset when the dialog opens.
  const [framingTarget, setFramingTarget] = useState<{
    variantIndex?: number;
    type: FramableAnimationType;
  }>({ type: 'idle' });
  const [framingDialogOpen, setFramingDialogOpen] = useState(false);

  // Only sync with initialImages when dialog opens
  useEffect(() => {
    if (open) {
      setImages(initialImages);
      const initialVariants = initialImages.variants ?? [];
      const newIds = initialVariants.map(() => uuid());
      setVariantIds(newIds);
      setVariantNumbers(initialVariants.map((_, i) => i + 1));
      nextVariantNumber.current = initialVariants.length + 1;
      setFramingTarget({ type: 'idle' });
      setFramingDialogOpen(false);
      // New variants start expanded so the user sees the inputs immediately.
      setExpandedVariants(Object.fromEntries(newIds.map((id) => [id, true])));
    }
  }, [open]);

  // Split the base pose pack from the prioritized variant list.
  const { variants = [], ...basePack } = images;

  // Lazily fill in any missing creation numbers on first access, so the
  // fallback labels are stable even if numbers were never seeded for these
  // variants (e.g. before the open effect has run).
  useEffect(() => {
    if (variantNumbers.length >= variants.length) return;
    setVariantNumbers((prev) => {
      const filled = [...prev];
      while (filled.length < variants.length) {
        filled.push(nextVariantNumber.current++);
      }
      return filled;
    });
  }, [variants.length, variantNumbers.length]);

  const updateBasePack = (pack: ImagePack) => {
    setImages({ ...pack, variants });
  };

  const updateVariantPoses = (index: number, pack: ImagePack) => {
    const next = variants.map((variant, i) =>
      i === index ? { ...pack, condition: variant.condition, title: variant.title } : variant,
    );
    setImages({ ...basePack, variants: next });
  };

  const updateVariantCondition = (index: number, condition: string) => {
    const next = variants.map((variant, i) => (i === index ? { ...variant, condition } : variant));
    setImages({ ...basePack, variants: next });
  };

  const updateVariantTitle = (index: number, variantTitle: string) => {
    const next = variants.map((variant, i) =>
      i === index ? { ...variant, title: variantTitle } : variant,
    );
    setImages({ ...basePack, variants: next });
  };

  const updateFraming = (scale: number, offset: { x: number; y: number }, flipX: boolean) => {
    const fields = frameFieldNames[framingTarget.type];
    const updatePack = (pack: ImagePack): ImagePack => ({
      ...pack,
      [fields.scale]: scale,
      [fields.offset]: offset,
      flipX,
    });

    if (framingTarget.variantIndex === undefined) {
      setImages({ ...updatePack(basePack), variants });
      return;
    }

    const next = variants.map((variant, index) =>
      index === framingTarget.variantIndex ? updatePack(variant) : variant,
    );
    setImages({ ...basePack, variants: next });
  };

  const openFramingDialog = (target: { variantIndex?: number; type: FramableAnimationType }) => {
    setFramingTarget(target);
    setFramingDialogOpen(true);
  };

  const addVariant = () => {
    const next: ImagePack[] = [...variants, { condition: '' }];
    const newId = uuid();
    const newNumber = nextVariantNumber.current++;
    setImages({ ...basePack, variants: next });
    setVariantIds([...variantIds, newId]);
    setVariantNumbers([...variantNumbers, newNumber]);
    setExpandedVariants({ ...expandedVariants, [newId]: true });
    playSfx('Confirm');
  };

  const removeVariant = (index: number) => {
    const next = variants.filter((_, i) => i !== index);
    const removedId = variantIds[index];
    const nextIds = variantIds.filter((_, i) => i !== index);
    const nextNumbers = variantNumbers.filter((_, i) => i !== index);
    const nextExpanded = { ...expandedVariants };
    if (removedId) delete nextExpanded[removedId];
    setImages({ ...basePack, variants: next });
    setVariantIds(nextIds);
    setVariantNumbers(nextNumbers);
    setExpandedVariants(nextExpanded);
    setFramingTarget((target) => {
      if (target.variantIndex === undefined) return target;
      if (target.variantIndex === index) return { type: 'idle' };
      return {
        ...target,
        variantIndex: target.variantIndex > index ? target.variantIndex - 1 : target.variantIndex,
      };
    });
    playSfx('Cancel');
  };

  const moveVariant = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const next = [...variants];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    const nextIds = [...variantIds];
    const [movedId] = nextIds.splice(fromIndex, 1);
    nextIds.splice(toIndex, 0, movedId);
    const nextNumbers = [...variantNumbers];
    const [movedNumber] = nextNumbers.splice(fromIndex, 1);
    nextNumbers.splice(toIndex, 0, movedNumber);
    setImages({ ...basePack, variants: next });
    setVariantIds(nextIds);
    setVariantNumbers(nextNumbers);
    setFramingTarget((target) => {
      if (target.variantIndex === undefined) return target;
      if (target.variantIndex === fromIndex) return { ...target, variantIndex: toIndex };
      if (
        fromIndex < toIndex &&
        target.variantIndex > fromIndex &&
        target.variantIndex <= toIndex
      ) {
        return { ...target, variantIndex: target.variantIndex - 1 };
      }
      if (
        fromIndex > toIndex &&
        target.variantIndex >= toIndex &&
        target.variantIndex < fromIndex
      ) {
        return { ...target, variantIndex: target.variantIndex + 1 };
      }
      return target;
    });
  };

  const toggleExpanded = (id: string) => {
    setExpandedVariants({ ...expandedVariants, [id]: !expandedVariants[id] });
  };

  const handleSave = () => {
    if (!images.idle) {
      // Idle image is required on the base pack
      playSfx('Cancel');
      return;
    }
    onSave(images);
    playSfx('Confirm');
    onClose();
  };

  const handleCancel = () => {
    setImages(initialImages);
    playSfx('Cancel');
    onClose();
  };

  const handleClearAll = () => {
    onSave(undefined);
    playSfx('Cancel');
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <GameDialog
        id="custom-image-upload"
        onClose={handleCancel}
        title={title ?? t('Custom Character Images')}
        width="lg"
        showBackdrop
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            p: 2,
            overflow: 'hidden',
            minHeight: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: '110%',
              textAlign: 'center',
            }}
          >
            {description ??
              t('Upload custom images for your character. Only the Idle pose is required.')}
          </Typography>
          <Typography
            sx={{
              fontSize: '90%',
              textAlign: 'center',
              color: 'text.secondary',
            }}
          >
            {t('Recommended size: 1536x1536 (PNG, JPG, or WebP)')}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              mt: 1,
              overflowY: 'auto',
              minHeight: 0,
              flexGrow: 1,
            }}
          >
            {/* Base pack */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
              }}
            >
              <Typography
                sx={{
                  fontSize: '115%',
                  fontWeight: 700,
                }}
              >
                {t('Default')}
              </Typography>
              <PosePackEditor
                images={basePack}
                onChange={updateBasePack}
                combatPosesOnly={combatPosesOnly}
                onSelectFraming={(type) => openFramingDialog({ type })}
                idleRequired
              />
            </Box>

            {/* Prioritized variants */}
            <DndProvider backend={HTML5Backend}>
              {variants.map((variant, index) => {
                const id = variantIds[index] ?? '';
                return (
                  <VariantRow
                    key={id}
                    basePack={basePack}
                    variant={variant}
                    index={index}
                    count={variants.length}
                    expanded={expandedVariants[id] ?? true}
                    onToggleExpanded={() => toggleExpanded(id)}
                    onChangeTitle={(title) => updateVariantTitle(index, title)}
                    onChangeCondition={(condition) => updateVariantCondition(index, condition)}
                    onChangePoses={(pack) => updateVariantPoses(index, pack)}
                    onRemove={() => removeVariant(index)}
                    onMove={moveVariant}
                    combatPosesOnly={combatPosesOnly}
                    onSelectFraming={(type) => openFramingDialog({ variantIndex: index, type })}
                    defaultLabel={`${t('Variant')} ${variantNumbers[index] ?? index + 1}`}
                  />
                );
              })}
            </DndProvider>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <GameButton onClick={addVariant} sx={{ alignSelf: 'flex-start' }}>
                <Add fontSize="small" sx={{ mr: 0.5 }} />
                {t('Add Variant')}
              </GameButton>
              <Typography
                sx={{
                  fontSize: '90%',
                  color: 'text.secondary',
                }}
              >
                {t(
                  'Variants are checked top to bottom; the first whose condition matches is used, otherwise the Default pack. A variant inherits any pose it leaves empty from the Default pack.',
                )}
              </Typography>
            </Box>
          </Box>

          {/* Actions */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
              mt: 1,
            }}
          >
            <Box>
              {(initialImages?.idle || Object.keys(initialImages || {}).length > 0) && (
                <GameButton onClick={handleClearAll}>{t('Clear All')}</GameButton>
              )}
            </Box>
            <Box
              sx={{
                display: 'flex',
                gap: 2,
              }}
            >
              <GameButton onClick={handleCancel}>{t('Cancel')}</GameButton>
              <GameButton onClick={handleSave} disabled={!images.idle}>
                {t('Save')}
              </GameButton>
            </Box>
          </Box>
        </Box>
      </GameDialog>
      {(() => {
        const targetPack =
          framingTarget.variantIndex === undefined
            ? basePack
            : (variants[framingTarget.variantIndex] ?? basePack);
        const targetImage = targetPack[framingTarget.type];
        const targetEntry = getAnimationTypes().find((entry) => entry.type === framingTarget.type);
        const targetLabel =
          framingTarget.variantIndex === undefined
            ? (targetEntry?.label ?? t('Idle'))
            : `${t('Variant')} ${variantNumbers[framingTarget.variantIndex] ?? framingTarget.variantIndex + 1} · ${targetEntry?.label ?? t('Idle')}`;

        return (
          <ImageFrameEditorDialog
            open={framingDialogOpen}
            image={targetImage}
            pack={targetPack}
            type={framingTarget.type}
            label={targetLabel}
            inheritedFlipX={
              framingTarget.variantIndex === undefined ? undefined : basePack.flipX
            }
            onChange={updateFraming}
            onClose={() => setFramingDialogOpen(false)}
          />
        );
      })()}
    </>
  );
};
