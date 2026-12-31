import { inlineDimension } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import {
  buildResearchGlyphRecipe,
  researchGlyphName,
} from '../../data/research/researchGlyphRecipes';
import { GLYPH_RESEARCH_SPEED } from '../../data/research/researchConfig';
import { getUnlockedHarmonies, harmonyConfigs } from '../../harmony';
import type { AppDispatch, RootState } from '../../store';
import { advanceDays } from '../../store/slices/calendarSlice';
import { initCrafting } from '../../store/slices/crafting/craftingSlice';
import { RecipeHarmonyType } from '../../types/crafting';
import { realmScaling } from '../../types/realm';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { deriveRecipeDifficulty, estimateRecipeStars } from '../../util/deriveRecipeDifficulty';
import { formatNumber } from '../../util/formatNumber';
import CraftingLoadoutSelector from '../../components/game/recipes/CraftingLoadoutSelector';
import { t } from '../../util/translation';

const glyphSpeedPercent = Math.round((GLYPH_RESEARCH_SPEED - 1) * 100);

/** The harmony medallion from HarmonySelectDialog, at the size the caller
 *  needs. A glyph the vault has yet to take sits unlit. */
const HarmonyMedallion: React.FC<{
  harmony: RecipeHarmonyType;
  size: number;
  inscribed: boolean;
}> = ({ harmony, size, inscribed }) => {
  const config = harmonyConfigs[harmony];
  const Icon = config.icon;

  return (
    <Box
      sx={{
        flexShrink: 0,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,0,0,0.4), rgba(0,0,0,0.7))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      style={{
        width: inlineDimension(size),
        height: inlineDimension(size),
        border: `2px solid ${inscribed ? '#d4af37' : 'rgba(212, 175, 55, 0.35)'}`,
        boxShadow: inscribed
          ? 'inset 0 0 8px rgba(0,0,0,0.7), 0 0 14px rgba(255, 215, 0, 0.55)'
          : 'inset 0 0 8px rgba(0,0,0,0.7)',
      }}
    >
      <Icon
        sx={{
          strokeWidth: '1px',
        }}
        style={{
          fontSize: size * 0.68,
          color: inscribed ? config.iconColour : 'rgba(120, 116, 104, 0.75)',
          stroke: inscribed ? config.iconBorderColour : 'rgba(80, 78, 70, 0.8)',
          filter: inscribed ? 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))' : undefined,
        }}
      />
    </Box>
  );
};

export const ResearchGlyphNodes: React.FC = () => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();

  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const characters = useSelector((state: RootState) => state.characters);
  const glyphs = useSelector((state: RootState) => state.research.glyphs);

  const [selected, setSelected] = useState<RecipeHarmonyType | undefined>(undefined);

  const harmonies = getUnlockedHarmonies(flags);
  if (harmonies.length === 0) {
    return null;
  }

  const beginGlyphCraft = (harmony: RecipeHarmonyType) => {
    const recipe = buildResearchGlyphRecipe(harmony, player.realm, player.realmProgress);
    const craftingEntity = createPlayerCraftingEntity(
      player,
      breakthrough,
      characters,
      undefined,
      flags,
    );

    dispatch(advanceDays(Math.floor(realmScaling[player.realm])));
    dispatch(
      initCrafting({
        player: craftingEntity,
        recipe,
        gameFlags: flags,
        recipeStatsOverride: { harmonyType: harmony },
      }),
    );
    playSfx('Confirm');
  };

  const selectedConfig = selected ? harmonyConfigs[selected] : undefined;

  // The glyph recipe is built against the player's own realm, so its complexity
  // and difficulty are previewed the same way the harmony picker does it.
  const complexityPreview = selected
    ? (() => {
        const recipe = buildResearchGlyphRecipe(selected, player.realm, player.realmProgress);
        const complexity = harmonyConfigs[selected].complexityMultiplier;
        return {
          scaledCompletion: Math.round(
            deriveRecipeDifficulty(recipe, flags).completion * complexity,
          ),
          difficulty: estimateRecipeStars(
            recipe,
            getPlayerCraftingEntity(),
            flags,
            complexity,
          ),
        };
      })()
    : undefined;

  return (
    <>
      <Box
        sx={{
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap"
        }}>
        {harmonies.map((harmony) => {
          const config = harmonyConfigs[harmony];
          const inscribed = glyphs.includes(harmony);

          return (
            <GameTooltip
              key={harmony}
              provider={() => (
                <GameTooltipBox>
                  <Typography
                    sx={{
                      fontFamily: "fancyFont",
                      fontSize: "160%"
                    }}>
                    {t(researchGlyphName(harmony))}
                  </Typography>
                  <TooltipLine>
                    {parseTooltipLine(
                      t(
                        'Research speed <num>+{percent}%</num>, multiplied with every other glyph',
                        {
                          percent: glyphSpeedPercent,
                        },
                      ),
                    )}
                  </TooltipLine>
                  <TooltipLine>
                    {inscribed
                      ? t('Inscribed into the vault circuit')
                      : t('Inscribe it with a sublime {harmony} craft', {
                          harmony: t(config.name),
                        })}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (inscribed) return;
                  setSelected(harmony);
                  playSfx('ChangeTab');
                }}
                onMouseEnter={() => playSfx('Hover')}
                style={{
                  cursor: inscribed ? 'default' : 'pointer',
                }}
              >
                <HarmonyMedallion harmony={harmony} size={56} inscribed={inscribed} />
              </Box>
            </GameTooltip>
          );
        })}
      </Box>
      {selected && selectedConfig && (
        <GameDialog
          id="research-glyph"
          onClose={() => setSelected(undefined)}
          width="sm"
          height="52vh"
          showBackdrop
          title={t(researchGlyphName(selected))}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 1,
              px: 2,
              pt: 2
            }}>
            <HarmonyMedallion harmony={selected} size={70} inscribed />
            <Typography
              sx={{
                fontFamily: "fancyFont",
                fontSize: "160%",
                whiteSpace: "nowrap"
              }}>
              {t(selectedConfig.name)}
            </Typography>
            <Typography
              sx={{
                textAlign: "center",
                color: "text.secondary"
              }}>
              {parseTooltipLine(t(selectedConfig.shortDescription))}
            </Typography>

            <Box sx={{
              flexGrow: 1
            }} />

            <Typography sx={{
              textAlign: "center"
            }}>
              {parseTooltipLine(
                t('Research speed <num>+{percent}%</num>, multiplied with every other glyph', {
                  percent: glyphSpeedPercent,
                }),
              )}
            </Typography>

            <Box sx={{
              flexGrow: 1
            }} />

            {complexityPreview && (
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {parseTooltipLine(
                        t(
                          'The amount of <name>Completion</name> and <name>Perfection</name> required to craft and perfect the recipe. Based on your current statistics, this recipe is rated at a difficulty of <num>{difficulty}</num>.',
                          {
                            difficulty:
                              complexityPreview.difficulty.base +
                              complexityPreview.difficulty.perfect,
                          },
                        ),
                      )}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1
                  }}>
                  <Typography sx={{
                    whiteSpace: "nowrap"
                  }}>{t('Complexity Requirement')}</Typography>
                  <Typography
                    sx={{
                      whiteSpace: "nowrap",
                      fontWeight: 600
                    }}>
                    {parseTooltipLine(
                      `<num>${formatNumber(complexityPreview.scaledCompletion)}</num>`,
                    )}
                  </Typography>
                </Box>
              </GameTooltip>
            )}

            <CraftingLoadoutSelector />
            <GameButton
              sx={{ mt: 1, mb: 1 }}
              disabled={player.craftingLoadout.length === 0}
              onClick={() => {
                const harmony = selected;
                setSelected(undefined);
                beginGlyphCraft(harmony);
              }}
            >
              {player.craftingLoadout.length === 0
                ? t('Begin Inscription (No Crafting Actions Set)')
                : t('Begin Inscription')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
