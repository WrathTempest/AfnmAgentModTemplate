import React from 'react';
import { Box, Typography } from '@mui/material';
import { GameDialog } from '../GameDialog';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { Item, RecipeItem } from '../../../types/item';
import { getUnlockedHarmonies } from '../../../harmony';
import { filterEffectiveHarmonies } from '../../../util/harmonyAugment';
import { t } from '../../../util/translation';
import { useGameFlags } from '../../hooks/useGameFlags';
import { HarmonyCard } from './HarmonySelectDialog';

interface Props {
  /** The item the augment applies to, used to preview granted stats + thresholds. */
  item: Item;
  /** The recipe being previewed. Used to show the complexity line on each card. */
  recipe: RecipeItem;
  /** The list of harmonies to show. The caller is expected to compute this so
   *  it can also gate the "Preview Bonuses" button on it without re-importing
   *  the filter helper (which would force an extra non-component export). */
  harmonies: ReturnType<typeof filterEffectiveHarmonies>;
  onClose: () => void;
}

/**
 * Read-only preview of the sublime bonuses each harmony would grant to the
 * chosen recipe. Mirrors HarmonySelectDialog's card layout but with no
 * "Choose a Harmony" callbacks, so the player can compare options from the
 * recipes page without entering the crafting flow.
 *
 * The button that opens this lives on the sublime item column in the recipes
 * page (see RecipeResultColumns). It is reachable even when the player lacks
 * ingredients, since the issue that requested this feature (#8039) called out
 * that the previous "only from inside the furnace" flow was unreachable in
 * that case.
 */
export const HarmonyPreviewDialog: React.FC<Props> = ({ item, recipe, harmonies, onClose }) => {
  const { flags } = useGameFlags();

  // The caller passes a pre-filtered list, but we re-derive here so the
  // preview stays correct if the unlocked flag set ever changes between the
  // caller computing the list and the dialog rendering.
  const unlockedHarmonies = React.useMemo(() => {
    const pool = recipe.harmonyTypeOverride
      ? [recipe.harmonyTypeOverride]
      : getUnlockedHarmonies(flags);
    return filterEffectiveHarmonies(item, pool);
  }, [item, recipe, flags]);

  // Prefer the caller-supplied list so the dialog matches the gate on the
  // button, but fall back to the freshly derived list above if the caller
  // ever forgets to pass one.
  const shownHarmonies = harmonies ?? unlockedHarmonies;

  return (
    <GameDialog
      id="harmony-preview"
      showBackdrop
      onClose={onClose}
      width="md"
      height="80vh"
      title={t('Sublime Bonuses')}
      removePad
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            px: 10,
            pt: 4,
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              opacity: 0.9,
            }}
          >
            {parseTooltipLine(
              t(
                'Each <num>Sublime</num> craft lets you pick a harmony to follow. The chosen harmony grants the resulting item the bonuses shown below. Hover the item to inspect its stats at maximum quality.',
              ),
            )}
          </Typography>

          <Box sx={{ height: '1px', mt: 2, background: 'rgba(212,175,55,0.35)' }} />

          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      "A sublime craft costs more <name>Completion</name> and <name>Perfection</name> the higher the chosen harmony's complexity multiplier. The requirement shown for each card already includes the multiplier.",
                    ),
                  )}
                </TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Typography
              sx={{
                mt: 2,
                textAlign: 'center',
                fontFamily: 'fancyFont',
                color: '#d4af37',
                fontSize: '110%',
              }}
            >
              {t('Available Harmonies')}
            </Typography>
          </GameTooltip>
        </Box>

        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflowY: 'auto',
            gap: 2,
            mt: 1,
            px: 8,
          }}
        >
          {shownHarmonies.map((harmony) => (
            <HarmonyCard
              key={harmony}
              harmony={harmony}
              item={item}
              recipe={recipe}
              // Disabled so the card renders as the read-only preview card
              // described on the retarget dialog: greyed out, no click handler.
              disabled
              disabledLabel={t('Preview')}
              onSelect={() => undefined}
            />
          ))}
          {shownHarmonies.length === 0 && (
            <Typography
              sx={{
                textAlign: 'center',
                py: 4,
                opacity: 0.7,
              }}
            >
              {t('No harmonies grant this item any bonus.')}
            </Typography>
          )}
          <Box
            sx={{
              height: '50px',
              minHeight: '50px',
            }}
          />
        </Box>
      </Box>
    </GameDialog>
  );
};
