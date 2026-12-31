import { Box, Typography } from '@mui/material';
import { t } from '../../util/translation';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import type { RootState } from '../../store';
import { useState, useMemo, useRef } from 'react';
import { z } from 'zod';
import { useGameFlow } from '../../mcp/useGameFlow';
import { defineGameFlow } from '../../mcp/gameFlows';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { navigate } from '../../store/slices/screenSlice';
import BackgroundImage from '../../components/mui/BackgroundImage';
import PlayerComponent from '../../components/game/PlayerComponent';
import { GameCloseButton } from '../../components/mui/GameCloseButton';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { initCrafting } from '../../store/slices/crafting/craftingSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { deriveRecipeDifficulty } from '../../util/deriveRecipeDifficulty';
import { RecipeConditionEffect } from '../../types/crafting';
import { neutralCondition, craftingConditions } from '../../data/crafting/conditions';

import {
  getFurnaceRecipeTypes,
  createFurnaceRecipe,
  getTierMultiplier,
  getFurnaceTierFlagKey,
  getFurnaceLastTierFlagKey,
  getFurnaceWasAtMaxFlagKey,
  getFurnaceMaxTier,
  FURNACE_TIER_INPUT_CAP,
  FurnaceRecipeType,
} from './furnaceRecipeData';
import { FurnacePreparationDialog } from './FurnacePreparationDialog';
import { RecipeTypeDisplay } from './RecipeTypeDisplay';

import background from '../../assets/screens/trainingGround/bg.png';

const BORDER_INSET = 20;

export const FurnaceScreen: React.FC = () => {
  const flowRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();

  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const characters = useSelector((state: RootState) => state.characters);
  const { flags } = useGameFlags();

  const [selectedRecipeType, setSelectedRecipeType] = useState<FurnaceRecipeType | null>(null);
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [selectedCondition, setSelectedCondition] =
    useState<RecipeConditionEffect>(neutralCondition);

  useKeybinding(0.1, {
    Escape: () => {
      if (selectedRecipeType) {
        setSelectedRecipeType(null);
        playSfx('ChangeTab');
      } else {
        playSfx('Cancel');
        dispatch(navigate('location'));
      }
    },
  });

  // Standard crafting plus every harmony the player has unlocked.
  const availableRecipeTypes = useMemo(() => getFurnaceRecipeTypes(flags), [flags]);

  // Get progress for a recipe type from game flags
  const getRecipeTypeTier = (recipeTypeId: string): number => {
    const flagKey = getFurnaceTierFlagKey(recipeTypeId);
    return flags[flagKey] || 0;
  };

  // Get max available tier for a recipe type. The selector is unbounded (see
  // PUPPET_TIER_INPUT_CAP / FURNACE_TIER_INPUT_CAP in the puppet and furnace
  // screens respectively) so the player can freely skip tiers, matching the
  // puppet training ground.
  const getMaxTierForRecipeType = (_recipeType: FurnaceRecipeType): number => {
    return getFurnaceMaxTier();
  };

  // Get the tier to pre-select when opening a recipe type dialog. Remembers
  // the last tier practiced so the dialog reopens at the same level. If the
  // player has never practiced or was previously clamped to the next tier
  // (legacy "wasAtMax"), default to the next un-beaten tier rather than the
  // input cap.
  const getInitialTierForRecipeType = (recipeType: FurnaceRecipeType): number => {
    const lastTier = flags[getFurnaceLastTierFlagKey(recipeType.id)] || 0;
    const wasAtMax = flags[getFurnaceWasAtMaxFlagKey(recipeType.id)] || 0;
    const nextTier = getRecipeTypeTier(recipeType.id) + 1;

    if (lastTier <= 0 || wasAtMax) return nextTier;
    return Math.min(lastTier, FURNACE_TIER_INPUT_CAP);
  };

  const handleRecipeTypeClick = (recipeType: FurnaceRecipeType) => {
    setSelectedRecipeType(recipeType);
    setSelectedTier(getInitialTierForRecipeType(recipeType));
    playSfx('Select');
  };

  const handleChallenge = (
    recipeType: FurnaceRecipeType,
    tier: number,
    condition: RecipeConditionEffect,
  ) => {
    playSfx('Select');

    // Remember the tier the player is practicing at so the dialog reopens at
    // the same level, mirroring the puppet training ground.
    dispatch(setFlag({ flag: getFurnaceLastTierFlagKey(recipeType.id), value: tier }));
    dispatch(
      setFlag({
        flag: getFurnaceWasAtMaxFlagKey(recipeType.id),
        value: tier === getMaxTierForRecipeType(recipeType) ? 1 : 0,
      }),
    );

    // Create the furnace recipe scaled to player realm
    const recipe = createFurnaceRecipe(
      tier,
      player.realm,
      player.realmProgress,
      recipeType,
      condition,
    );

    // Calculate tier-scaled recipe stats
    const baseStats = deriveRecipeDifficulty(recipe, flags);
    const tierMult = getTierMultiplier(tier);
    const scaledStats = {
      ...baseStats,
      completion: Math.floor(baseStats.completion * tierMult),
      perfection: Math.floor(baseStats.perfection * tierMult),
      // Stability stays constant - only completion/perfection scale with tier
    };

    // Create crafting entity from player
    const craftingEntity = createPlayerCraftingEntity(
      player,
      breakthrough,
      characters,
      undefined,
      flags,
    );

    // Initialize crafting with training mode
    dispatch(
      initCrafting({
        player: craftingEntity,
        recipe,
        gameFlags: flags,
        trainingMode: {
          flagKey: getFurnaceTierFlagKey(recipeType.id),
          tier,
          recipeTypeId: recipeType.id,
          conditionName: condition.name,
        },
        recipeStatsOverride: scaledStats,
      }),
    );

    setSelectedRecipeType(null);
  };

  useGameFlow(flowRef, () =>
    defineGameFlow(
      z
        .object({
          recipeType: z.string().min(1),
          tier: z.number().int().min(1).max(FURNACE_TIER_INPUT_CAP),
          condition: z.string().min(1),
        })
        .strict(),
      {
        name: 'furnace_practice',
        description:
          'Choose an unlocked recipe type, tier and crafting condition and begin practice in one action, without consuming materials.',
        priority: 0,
        state: {
          realm: player.realm,
          progress: player.realmProgress,
          maxTier: FURNACE_TIER_INPUT_CAP,
          defaultCondition: neutralCondition.name,
        },
        options: [
          ...availableRecipeTypes.map((recipe) => ({
            kind: 'recipeType',
            id: recipe.id,
            beatenTier: getRecipeTypeTier(recipe.id),
            suggestedTier: getInitialTierForRecipeType(recipe),
          })),
          ...craftingConditions.map((condition) => ({ kind: 'condition', id: condition.name })),
        ],
        plan: (input) => {
          const recipe = availableRecipeTypes.find((entry) => entry.id === input.recipeType);
          const condition = craftingConditions.find((entry) => entry.name === input.condition);
          if (!recipe || !condition) throw new Error('Recipe type or condition unavailable.');
          return { summary: input, commit: () => handleChallenge(recipe, input.tier, condition) };
        },
      },
    ),
  );

  return (
    <Box
      ref={flowRef}
      sx={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}
    >
      <BackgroundImage image={background} screenEffect={'dust'} />

      {/* Title */}
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
        }}
        style={{
          top: `${BORDER_INSET + 20}px`,
        }}
      >
        <Typography
          sx={{
            fontSize: '350%',
            fontFamily: 'fancyFont',
            color: '#d4af37',
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            whiteSpace: 'nowrap',
          }}
        >
          {t('Furnace of Ten Thousand Flames', undefined, 'location')}
        </Typography>
        <Typography
          sx={{
            textAlign: 'center',
            color: 'rgba(255,255,255,0.8)',
            mt: -2,
            textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
          }}
        >
          {t('Practice your crafting techniques without consuming materials')}
        </Typography>
      </Box>

      {/* Close button */}
      <GameCloseButton
        onClick={() => {
          playSfx('Cancel');
          dispatch(navigate('location'));
        }}
        sx={{
          position: 'absolute',
          zIndex: 10,
          width: '75px',
          height: '75px',
        }}
        style={{
          top: `${BORDER_INSET + 10}px`,
          right: `${BORDER_INSET + 10}px`,
        }}
      />

      {/* Recipe Type Display */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '160px',
          bottom: '100px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'visible',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            gap: '50px',
            alignItems: 'flex-start',
            justifyContent: 'center',
            flexWrap: 'wrap',
            maxWidth: '1400px',
            padding: '20px',
          }}
        >
          {availableRecipeTypes.map((recipeType) => (
            <RecipeTypeDisplay
              key={recipeType.id}
              recipeType={recipeType}
              onRecipeTypeClick={handleRecipeTypeClick}
              getRecipeTypeTier={getRecipeTypeTier}
            />
          ))}
        </Box>
      </Box>

      {/* Preparation Dialog */}
      {selectedRecipeType && (
        <FurnacePreparationDialog
          selectedRecipeType={selectedRecipeType}
          selectedTier={selectedTier}
          selectedCondition={selectedCondition}
          onClose={() => setSelectedRecipeType(null)}
          onChallenge={handleChallenge}
          onTierSelect={setSelectedTier}
          onConditionSelect={setSelectedCondition}
          getMaxTierForRecipeType={getMaxTierForRecipeType}
          getRecipeTypeTier={getRecipeTypeTier}
        />
      )}

      {/* Player component at bottom */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
        }}
      >
        <PlayerComponent />
      </Box>
    </Box>
  );
};

export default FurnaceScreen;
