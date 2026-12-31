import { useTheme } from '@mui/material/styles';
import { cssVariableStyle, inlineCssLength, inlineDimension } from '../../util/inlineStyles';
import React, { useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import type { RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { getHarmonyOrder, getUnlockedHarmonies, harmonyConfigs } from '../../harmony';
import { t } from '../../util/translation';
import CraftingLoadoutSelector from '../../components/game/recipes/CraftingLoadoutSelector';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import type { RecipeHarmonyType } from '../../types/crafting';
import type { TournamentCraftSide, TournamentPillId } from '../../types/tournament';
import {
  TOURNAMENT_PILLS,
  availablePills,
  pillEffectLine,
} from '../../data/tournament/tournamentPills';
import {
  type HarmonyComplexity,
  starsMade,
  starsToBeat,
} from '../../data/tournament/tournamentCraftRound';
import { StarRow } from './StarRow';
import { StarSentence } from './StarSentence';
import {
  UNTAUGHT_COLOUR,
  UNTAUGHT_OPACITY,
  complexityColourThemed,
  complexityCostLine,
  complexityLabel,
} from './complexityTone';
import { TournamentPillIcon } from './TournamentPillIcon';

const PILL_SIZE = 56;
/** Fixed heights for each row of a harmony card, so all cards line up whatever their names do. */
const CARD_ICON_ROW = 46;
const CARD_NAME_ROW = 38;
const CARD_STAR_ROW = 28;
const preparationSchema = z
  .object({
    harmony: z.string().min(1).max(100).optional(),
    pill: z.string().min(1).max(100).optional(),
    start: z.boolean().default(false),
  })
  .strict();

/** One harmony on the round's board, and what it costs to work in today. */
const HarmonyCard: React.FC<{
  harmony: RecipeHarmonyType;
  complexity: number;
  selected: boolean;
  locked: boolean;
  onSelect: () => void;
}> = ({ harmony, complexity, selected, locked, onSelect }) => {
  const dynamicStyleTheme = useTheme();

  const playSfx = usePlaySfx();
  const config = harmonyConfigs[harmony];
  const Icon = config.icon;
  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            style={{
              color: dynamicStyleTheme.palette.mode === 'dark' ? '#f3e3b8' : '#3E2723',
            }}
            sx={{
              fontSize: '130%',
              fontFamily: 'fancyFont',
            }}
          >
            {t(config.name)}
          </Typography>
          <TooltipLine>{parseTooltipLine(complexityCostLine(complexity))}</TooltipLine>
          <TooltipLine>{parseTooltipLine(t(config.shortDescription))}</TooltipLine>
          {locked && (
            <TooltipLine>
              {t('You have not been taught this harmony, so you cannot work in it.')}
            </TooltipLine>
          )}
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        onClick={
          locked
            ? undefined
            : () => {
                playSfx('Select');
                onSelect();
              }
        }
        onMouseEnter={locked ? undefined : () => playSfx('Hover')}
        sx={{
          flex: '1 1 0',
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pt: 1,
          pb: 0.75,
          borderRadius: '10px',
          transition: 'background 160ms ease, opacity 160ms ease',
        }}
        style={{
          cursor: locked ? 'default' : 'pointer',
          opacity: locked ? UNTAUGHT_OPACITY : selected ? 1 : 0.72,
          background: selected ? 'rgba(232,202,121,0.14)' : 'transparent',
          border: selected ? '2px solid #e8ca79' : '2px solid transparent',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
          }}
          style={{
            height: inlineCssLength(inlineDimension(CARD_ICON_ROW)),
          }}
        >
          <Icon
            sx={{
              fontSize: '220%',
              strokeWidth: '1px',
            }}
            style={{
              color: config.iconColour,
              stroke: config.iconBorderColour,
              filter: selected ? 'drop-shadow(0 0 8px rgba(255,215,0,0.8))' : undefined,
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 0.5,
          }}
          style={{
            height: inlineCssLength(inlineDimension(CARD_NAME_ROW)),
          }}
        >
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '88%',
              textAlign: 'center',
              lineHeight: 1.1,
            }}
            style={{
              color:
                dynamicStyleTheme.palette.mode === 'dark'
                  ? selected
                    ? '#f3e3b8'
                    : '#e6dab2'
                  : '#3E2723',
            }}
          >
            {t(config.name)}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
          }}
          style={{
            height: inlineCssLength(inlineDimension(CARD_STAR_ROW)),
          }}
        >
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '100%',
              whiteSpace: 'nowrap',
            }}
            style={{
              color: locked
                ? UNTAUGHT_COLOUR
                : complexityColourThemed(complexity, dynamicStyleTheme.palette.mode === 'dark'),
            }}
          >
            {complexityLabel(complexity)}
          </Typography>
        </Box>
      </Box>
    </GameTooltip>
  );
};

interface Props {
  /** The board for this round: what working in each harmony costs today. */
  complexity: HarmonyComplexity;
  /** What the opponent already put up, which is the bar to beat. */
  opponent: TournamentCraftSide;
  /** The opponent's display name, so the board says who set the mark. */
  opponentName: string;
  /** The pills this round of the card offers, matching what is still to be contested. */
  offered: TournamentPillId[];
  /** Pills the player already holds, so the tray shows each one's running total. */
  held: Partial<Record<TournamentPillId, number>>;
  onBegin: (harmony: RecipeHarmonyType, pill: TournamentPillId) => void;
  /** Gives the round up without working a pot, for a player who cannot take the bench. */
  onConcede: () => void;
  onCancel: () => void;
}

/**
 * The bench, before the player takes it.
 *
 * Two choices decide the round. Every harmony has to reach the same quality, so the harmony
 * only decides how hard reaching it will be: the judges have laid the bench out for one of
 * them and the rest are worked against the grain. The real question is whether a cheaper
 * working in a harmony you cannot handle beats a dearer one you can. The pill decides what
 * you carry out of the round, since whatever comes off the fire is yours to swallow and a
 * better craft makes a stronger pill.
 */
export const TournamentCraftChallengeDialog: React.FC<Props> = ({
  complexity,
  opponent,
  opponentName,
  offered,
  held,
  onBegin,
  onConcede,
  onCancel,
}) => {
  const dynamicStyleTheme = useTheme();

  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();
  const craftingLoadout = useSelector((state: RootState) => state.player.player.craftingLoadout);

  const unlocked = useMemo(() => new Set(getUnlockedHarmonies(flags)), [flags]);
  // Formless Way leads the board and is what the picker opens on, because it is the harmony
  // every crafter is taught first. A player who has somehow not been taught it starts on
  // whichever of theirs comes first instead.
  const defaultHarmony = useMemo(() => getHarmonyOrder().find((h) => unlocked.has(h)), [unlocked]);

  const [harmony, setHarmony] = useState<RecipeHarmonyType | undefined>(defaultHarmony);
  // The tray opens on the damage pill whenever there is fighting left on the card. The
  // recovery pill leads the tray order and a player who takes it by default carries nothing
  // out of the round.
  const [pill, setPill] = useState<TournamentPillId | undefined>(
    offered.includes('damage') ? 'damage' : offered[0],
  );

  // The final round has no round after it for a pill to hold through, so nothing is offered
  // and the tray is left out of the dialog entirely. What comes off the fire is still a pill;
  // it is just judged and done with, so the choice is not put to the player.
  const offersPill = offered.length > 0;
  const madePill = pill ?? availablePills(['crafting'])[0];

  const loadoutEmpty = craftingLoadout.length === 0;
  // A bench asks for a harmony and a set of actions to work it with. Without either, the
  // player cannot put a pot on the fire at all, so the round is given up rather than left as
  // a button that does nothing.
  const cannotCompete = defaultHarmony === undefined || loadoutEmpty;
  const canBegin = harmony !== undefined && madePill !== undefined && !cannotCompete;

  // One bar for the whole round: the harmony changes the working, never what it has to reach.
  const neededStars = starsToBeat(opponent);
  const harmonies = getHarmonyOrder();
  const beginCraft = (selectedHarmony: RecipeHarmonyType, selectedPill: TournamentPillId) => {
    playSfx('Confirm');
    onBegin(selectedHarmony, selectedPill);
  };

  return (
    <GameDialog
      id="tournament-craft-challenge"
      width="lg"
      height="80vh"
      showBackdrop
      title={t('Crafting Round')}
      onClose={onCancel}
      removePad
    >
      <GameFlowBinding
        flow={() =>
          defineGameFlow(preparationSchema, {
            name: 'tournament_craft_preparation',
            description:
              'Select a taught harmony and an offered pill for the tournament round. Set start=true to begin with those choices or the current selections. Omit pill when the round offers none.',
            priority: 0,
            state: {
              harmony,
              pill,
              canBegin,
              craftingLoadout,
              requiredTier: neededStars,
              opponent: {
                name: opponentName,
                harmony: opponent.harmony,
                stars: starsMade(opponent),
              },
            },
            options: [
              ...harmonies.map((id) => ({
                id,
                kind: 'harmony',
                name: t(harmonyConfigs[id].name),
                complexity: complexity[id],
                available: unlocked.has(id),
                selected: id === harmony,
              })),
              ...offered.map((id) => ({
                id,
                kind: 'pill',
                name: t(TOURNAMENT_PILLS[id].name),
                effect: TOURNAMENT_PILLS[id].effect,
                held: held[id] ?? 0,
                selected: id === pill,
              })),
            ],
            plan(input) {
              const nextHarmony =
                input.harmony === undefined
                  ? harmony
                  : harmonies.find((id) => id === input.harmony && unlocked.has(id));
              const nextPill =
                input.pill === undefined ? pill : offered.find((id) => id === input.pill);
              if (input.harmony !== undefined && !nextHarmony)
                throw new Error('Harmony unavailable.');
              if (input.pill !== undefined && !nextPill) throw new Error('Pill unavailable.');
              if (input.start) {
                const chosenPill = nextPill ?? madePill;
                if (cannotCompete || !nextHarmony || !unlocked.has(nextHarmony) || !chosenPill)
                  throw new Error('The crafting round cannot begin.');
                return {
                  summary: { harmony: nextHarmony, pill: chosenPill, start: true },
                  commit: () => beginCraft(nextHarmony, chosenPill),
                };
              }
              if (input.harmony === undefined && input.pill === undefined)
                throw new Error('Choose a harmony or pill, or set start=true.');
              return {
                summary: { harmony: nextHarmony, pill: nextPill, start: false },
                commit: () => {
                  playSfx('Select');
                  setHarmony(nextHarmony);
                  setPill(nextPill);
                },
              };
            },
          })
        }
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          alignItems: 'center',
          overflow: 'auto',
          py: 3,
          pointerEvents: 'all',
        }}
      >
        <StarSentence
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '120%',
            color: 'var(--afnm-theme-tournamentcraftchallengedialog-16-0)',
          }}
          text={t('{opponent} made {stars} working in {harmony}', {
            opponent: opponentName,
            harmony: t(harmonyConfigs[opponent.harmony].name),
          })}
          parts={{ stars: <StarRow count={starsMade(opponent)} size={26} /> }}
          style={cssVariableStyle({
            '--afnm-theme-tournamentcraftchallengedialog-16-0':
              dynamicStyleTheme.palette.mode === 'dark' ? '#e6dab2' : '#3E2723',
          })}
        />

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '120%',
            letterSpacing: '3px',
            mt: 5,
          }}
          style={{
            color: dynamicStyleTheme.palette.mode === 'dark' ? '#c9a86a' : '#5D4037',
          }}
        >
          {t("The Judges' Board")}
        </Typography>
        <Typography
          sx={{
            fontSize: '100%',
          }}
          style={{
            color: dynamicStyleTheme.palette.mode === 'dark' ? '#a3906a' : '#5D4037',
          }}
        >
          {t(
            'Choose a harmony to craft with. The complexity depends on the preferences of the judges.',
          )}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'stretch', gap: 0.5, width: '100%', px: 2 }}>
          {harmonies.map((h) => (
            <HarmonyCard
              key={h}
              harmony={h}
              complexity={complexity[h]}
              selected={harmony === h}
              locked={!unlocked.has(h)}
              onSelect={() => setHarmony(h)}
            />
          ))}
        </Box>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {offersPill && (
          <>
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '120%',
                letterSpacing: '3px',
                mt: 5,
              }}
              style={{
                color: dynamicStyleTheme.palette.mode === 'dark' ? '#c9a86a' : '#5D4037',
              }}
            >
              {t('The Pill You Will Make')}
            </Typography>
            <Typography
              sx={{
                fontSize: '100%',
                maxWidth: 800,
                textAlign: 'center',
                mb: 0.5,
              }}
              style={{
                color: dynamicStyleTheme.palette.mode === 'dark' ? '#a3906a' : '#5D4037',
              }}
            >
              {t(
                'For each star you craft, you get 1 stack of the chosen buff for the rest of the tournament.',
              )}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                alignItems: 'stretch',
                gap: 1.5,
                width: '100%',
                maxWidth: 900,
              }}
              style={{
                gridTemplateColumns: `repeat(${Math.ceil(offered.length / 2)}, minmax(0, 1fr))`,
              }}
            >
              {offered.map((id) => (
                <Box
                  role="button"
                  tabIndex={0}
                  key={id}
                  onClick={() => {
                    playSfx('Select');
                    setPill(id);
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    minWidth: 0,
                    width: '100%',
                    // Fill the grid cell so all options align; long names can wrap within it.
                    px: 1.5,
                    py: 0.75,
                    cursor: 'pointer',
                    borderRadius: '10px',
                    transition: 'background 160ms ease, opacity 160ms ease',
                  }}
                  style={{
                    opacity: pill === id ? 1 : 0.6,
                    background: pill === id ? 'rgba(232,202,121,0.14)' : 'transparent',
                    border: pill === id ? '2px solid #e8ca79' : '2px solid transparent',
                  }}
                >
                  <TournamentPillIcon pill={id} stacks={held[id] ?? 0} size={PILL_SIZE} />
                  <Typography
                    sx={{
                      mt: 0.75,
                      fontFamily: 'fancyFont',
                      fontSize: '88%',
                      textAlign: 'center',
                      lineHeight: 1.1,
                      overflowWrap: 'anywhere',
                    }}
                    style={{
                      color: dynamicStyleTheme.palette.mode === 'dark' ? '#f3e3b8' : '#3E2723',
                    }}
                  >
                    {t(TOURNAMENT_PILLS[id].name)}
                  </Typography>
                  {/* Every pill shows its own figure, so the tray reads at a glance instead of
                  needing each one clicked through in turn. */}
                  <Typography
                    sx={{
                      mt: 0.25,
                      fontSize: '90%',
                      textAlign: 'center',
                      lineHeight: 1.15,
                      overflowWrap: 'anywhere',
                    }}
                    style={{
                      color: dynamicStyleTheme.palette.mode === 'dark' ? '#a3906a' : '#5D4037',
                    }}
                  >
                    {pillEffectLine(id)}
                  </Typography>
                </Box>
              ))}
            </Box>
          </>
        )}

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {/* What the player is committing to, immediately above the button that commits it. */}
        <Box
          sx={{
            // Wide enough to carry the commit line on one row at the longest harmony name.
            width: 760,
            maxWidth: '100%',
            mt: 3,
            pt: 1.5,
            borderTop: '2px solid rgba(220,180,100,0.35)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {cannotCompete ? (
            <Typography
              sx={{
                fontSize: '105%',
                textAlign: 'center',
              }}
              style={{
                color: dynamicStyleTheme.palette.mode === 'dark' ? '#d08a6a' : '#8B4513',
              }}
            >
              {loadoutEmpty
                ? t('You have no crafting actions set, so there is nothing you can do at a bench.')
                : t(
                    'You have been taught no harmony, so there is nothing you can offer the judges.',
                  )}
            </Typography>
          ) : (
            harmony && (
              <StarSentence
                sx={{
                  fontFamily: 'fancyFont',
                  fontSize: '115%',
                  color: 'var(--afnm-theme-tournamentcraftchallengedialog-34-0)',
                  // The line the player commits on reads as one line, never as a paragraph
                  // with the stars stranded on the end of it.
                  whiteSpace: 'nowrap',
                }}
                text={t(
                  'Working in {harmony}, the craft is {difficulty}. You need {stars} to win.',
                  {
                    harmony: t(harmonyConfigs[harmony].name),
                  },
                )}
                parts={{
                  difficulty: (
                    <Box
                      component="span"
                      sx={{}}
                      style={{
                        color: complexityColourThemed(
                          complexity[harmony],
                          dynamicStyleTheme.palette.mode === 'dark',
                        ),
                      }}
                    >
                      {complexityLabel(complexity[harmony])}
                    </Box>
                  ),
                  stars: <StarRow count={neededStars} size={30} />,
                }}
                style={cssVariableStyle({
                  '--afnm-theme-tournamentcraftchallengedialog-34-0':
                    dynamicStyleTheme.palette.mode === 'dark' ? '#f3e3b8' : '#3E2723',
                })}
              />
            )
          )}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              my: 1.5,
            }}
          >
            <CraftingLoadoutSelector />
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              my: 1.5,
            }}
          >
            {cannotCompete ? (
              <GameButton
                keybinding="Enter"
                fancyBorder
                onClick={() => {
                  playSfx('Confirm');
                  onConcede();
                }}
              >
                {t('Give Up the Round')}
              </GameButton>
            ) : (
              <GameButton
                keybinding="Enter"
                fancyBorder
                disabled={!canBegin}
                sx={{ px: 4, fontSize: '130%', fontFamily: 'fancyFont' }}
                onClick={() => {
                  if (!harmony || !madePill) return;
                  beginCraft(harmony, madePill);
                }}
              >
                {t('Begin Craft')}
              </GameButton>
            )}
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
};
