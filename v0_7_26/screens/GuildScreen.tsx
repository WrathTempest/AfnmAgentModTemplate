import { addMetric } from '../util/playerMetrics';
import { cssVariableStyle } from '../util/inlineStyles';
import { Box, Divider, styled, SvgIconTypeMap, Typography, useTheme, Theme } from '@mui/material';
import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import type { AppDispatch, RootState } from '../store';
import { guildMap } from '../data/guilds/guilds';
import {
  addGuildAcceptedPromotionQuest,
  addGuildAcceptedQuest,
  addGuildBoughtItem,
  setSelectedGuild,
} from '../store/slices/guildSlice';
import {
  AssignmentOutlined,
  BrightnessHigh,
  BrightnessLow,
  BrightnessLowOutlined,
  Diamond,
  DiamondOutlined,
  PersonAdd,
  Sell,
  Star,
} from '@mui/icons-material';
import { ArcLayout } from '../components/mui/ArcLayout';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { Item, ShopItem, buyItemCostMap, GameEvent, Quest, QuestReward } from '../types';
import { OverridableComponent } from '@mui/material/OverridableComponent';
import { ResponsiveTypography } from '../components/mui/ResponsiveTypography';
import { GameButton } from '../components/mui/GameButton';
import { parseTooltipLine } from '../components/tooltip/tooltipUtils';
import { TooltipLine } from '../components/tooltip/TooltipLine';
import { getCharisma } from '../util/getCharisma';
import { getFullItem } from '../util/getFullItem';
import { ShopComponent } from '../components/game/ShopComponent';
import { addCraftingTechnique, addTechnique } from '../store/slices/playerSlice';
import {
  addItemBatch,
  addRecipe,
  removeItemBatch,
  removeMoney,
} from '../store/slices/inventorySlice';
import ItemComponent from '../components/game/ItemComponent';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { startEvent } from '../store/slices/event/eventSlice';
import { questMap } from '../data/quests/quests';
import { addQuest } from '../store/slices/questSlice';
import { formatNumber } from '../util/formatNumber';
import { QuestCard } from '../components/game/QuestCard';
import { QuestBoardGrid } from '../components/game/QuestBoard';
import { QuestStepList } from '../components/game/QuestStepList';
import { QuestAbandonAction } from '../components/game/QuestAbandonAction';
import Prando from 'prando';
import { GuildMission } from '../types/guild';
import { getIconStroke } from '../util/getIconStroke';
import { getGuildTaskBoardMissions } from '../util/guildTaskBoardHelpers';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { getQuestBoardStatus, getUnacceptedQuestBoardEntries } from '../util/questBoardUtils';
import { getUniqueGuildShopItems } from '../util/guildShopHelpers';

const InteractionButton = styled(GameButton)({
  fontSize: '150%',
  whiteSpace: 'nowrap',
  width: '250px',
  height: '50px',
  fontWeight: 100,
  border: '8px solid #866513',
  color: 'gold',
  position: 'relative',
  '&:hover': {
    border: '8px solid goldenrod',
  },
  '&:disabled': {
    background: 'rgb(10,10,10)',
  },
});

interface GuildInteraction {
  name: string;
  icon: OverridableComponent<SvgIconTypeMap<{}, 'svg'>>;
  onClick: () => void;
  disabled: boolean;
  tooltip: ReactNode;
  notify: boolean;
}

const GuildRankUnlockRow: React.FC<{ children: ReactNode }> = ({ children }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const updateOverflow = () => setIsOverflowing(content.scrollWidth > content.clientWidth);
    updateOverflow();

    const observer = new ResizeObserver(updateOverflow);
    observer.observe(content);
    return () => observer.disconnect();
  }, [children]);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        width: '100%',
        minWidth: 0,
      }}
    >
      <Box
        ref={contentRef}
        sx={{
          display: 'flex',
          flex: '1 1 auto',
          gap: 2,
          minWidth: 0,
          overflow: 'hidden',
        }}
      >
        {children}
      </Box>
      {isOverflowing && (
        <Typography component="span" aria-hidden="true" sx={{ flexShrink: 0, fontWeight: 600 }}>
          …
        </Typography>
      )}
    </Box>
  );
};

const renderQuestReward = (reward: QuestReward, full: boolean, theme: Theme): ReactNode => {
  switch (reward.kind) {
    case 'item':
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Compact card view uses a small icon so it stays within the fixed
              card bounds; the full reward dialog keeps the default size. */}
          <ItemComponent
            item={getFullItem(reward.item)}
            equipped={false}
            size={full ? undefined : '30px'}
          />
          {full ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                ml: 2,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                }}
              >
                {t(reward.item.name)}
              </Typography>
              <Typography>{t('x{amount}', { amount: reward.amount })}</Typography>
            </Box>
          ) : (
            <Typography
              sx={{
                color: 'secondary.main',
                fontSize: '150%',
                fontWeight: 600,
                ml: 1,
              }}
            >
              {t('x{amount}', { amount: reward.amount })}
            </Typography>
          )}
        </Box>
      );
    case 'money':
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Diamond
              sx={{
                color: 'gold',
                strokeWidth: '1.5px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
          </Box>
          <Typography
            sx={{
              color: 'secondary.main',
              fontSize: '150%',
              fontWeight: 600,
              ml: 1,
            }}
          >
            {reward.amount < 0 ? t('????') : formatNumber(reward.amount)}
          </Typography>
          {full && (
            <Typography
              sx={{
                fontSize: '150%',
                ml: 1,
              }}
            >
              {t('Spirit Stones')}
            </Typography>
          )}
        </Box>
      );
    case 'favour':
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Sell
              sx={{
                color: 'gold',
                strokeWidth: '1.5px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
          </Box>
          <Typography
            sx={{
              color: 'secondary.main',
              fontSize: '150%',
              fontWeight: 600,
              ml: 1,
            }}
          >
            {reward.amount < 0 ? t('????') : formatNumber(reward.amount)}
          </Typography>
          {full && (
            <Typography
              sx={{
                fontSize: '150%',
                ml: 1,
              }}
            >
              {t('Sect Favour')}
            </Typography>
          )}
        </Box>
      );
    case 'reputation':
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <PersonAdd
              sx={{
                color: 'gold',
                strokeWidth: '1.5px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
          </Box>
          <Typography
            sx={{
              color: 'secondary.main',
              fontSize: '150%',
              fontWeight: 600,
              ml: 1,
            }}
          >
            {reward.amount < 0 ? t('????') : formatNumber(reward.amount)}
          </Typography>
          {full && (
            <Typography
              sx={{
                fontSize: '150%',
                ml: 1,
              }}
            >
              {t('{name} Reputation', { name: reward.name })}
            </Typography>
          )}
        </Box>
      );
    case 'approval':
      return (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <PersonAdd
              sx={{
                color: 'gold',
                strokeWidth: '1.5px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
          </Box>
          <Typography
            sx={{
              color: 'secondary.main',
              fontSize: '150%',
              fontWeight: 600,
              ml: 1,
            }}
          >
            {reward.amount < 0 ? t('????') : formatNumber(reward.amount)}
          </Typography>
          {full && (
            <Typography
              sx={{
                fontSize: '150%',
                ml: 1,
              }}
            >
              {t('{guild} Approval', { guild: reward.guild })}
            </Typography>
          )}
        </Box>
      );
  }
};

interface TaskCardProps {
  task: Quest;
  guild: string;
  accepted: boolean;
  completed: boolean;
  /** True when the player has promoted past this task's rank. */
  isLowerRank: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, guild, accepted, completed, isLowerRank }) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const theme = useTheme();
  const [clicked, setClicked] = useState<boolean>(false);
  const questProgress = useSelector((state: RootState) =>
    state.quests.quests.find((progress) => progress.name === task.name),
  );

  // Lower-rank missions no longer grant approval after promotion, but all
  // their other rewards remain available.
  const visibleRewards = isLowerRank
    ? task.rewards.filter((r) => r.kind !== 'approval')
    : task.rewards;

  const rewards = <>{visibleRewards.map((e) => renderQuestReward(e, false, theme))}</>;

  const statusText =
    accepted && !completed ? t('Accepted') : accepted && completed ? t('Completed') : undefined;

  const acceptTask = () => {
    dispatch(addQuest(task.name));
    dispatch(addGuildAcceptedQuest({ guild, quest: task.name }));
    playSfx('Confirm');
  };

  return (
    <Box>
      <QuestCard
        title={t(task.displayName ?? task.name)}
        quest={task}
        rewards={rewards}
        onClickWithEvent={(event) => {
          if (event.ctrlKey && !accepted) {
            acceptTask();
            return;
          }
          setClicked(true);
          playSfx('ChangeTab');
        }}
        onClick={() => { setClicked(true); playSfx('ChangeTab'); }}
        onMouseEnter={() => playSfx('Hover')}
        accepted={accepted}
        statusText={statusText}
      />

      {clicked && (
        <GameDialog
          id="guild-task-detail"
          onClose={() => setClicked(false)}
          showBackdrop
          width="md"
          height="70vh"
        >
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
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  overflowY: 'auto',
                }}
              >
                <Typography
                  sx={{
                    mt: 5,
                    fontSize: '200%',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}
                >
                  {t(task.displayName ?? task.name)}
                </Typography>
                <Typography
                  sx={{
                    mt: 3,
                    fontSize: '120%',
                    textAlign: 'center',
                  }}
                >
                  {t(task.description)}
                </Typography>
                <Box
                  sx={{
                    mt: 3,
                    px: 2,
                  }}
                >
                  <QuestStepList steps={task.steps} previewMode />
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    mt: 3,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '150%',
                      fontWeight: 600,
                      textAlign: 'center',
                    }}
                  >
                    {t('Rewards')}
                  </Typography>
                  {visibleRewards.map((e) => renderQuestReward(e, true, theme))}
                </Box>
              </Box>
            </Box>
            {!accepted && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  mt: 5,
                }}
              >
                <GameButton
                  onClick={() => {
                    setClicked(false);
                    acceptTask();
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '200%',
                    }}
                  >
                    {t('Accept')}
                  </Typography>
                </GameButton>
              </Box>
            )}
            <QuestAbandonAction
              questProgress={questProgress}
              buttonSx={{ mt: 3 }}
              onAbandon={() => setClicked(false)}
            />
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
export const GuildScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const theme = useTheme();

  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const calendar = useSelector((state: RootState) => state.calendar);
  const quests = useSelector((state: RootState) => state.quests);
  const guildState = useSelector((state: RootState) => state.guild);
  const selectedGuild = guildState?.selectedGuild ? guildMap[guildState.selectedGuild] : undefined;
  const { flags } = useGameFlags();

  const [openShop, setOpenShop] = useState(false);
  const [openTaskBoard, setOpenTaskBoard] = useState(false);

  useDiscordPresence(
    t('Relaxing at {guild_name}', {
      guild_name: selectedGuild?.displayName ?? selectedGuild?.name ?? '',
    }),
  );

  useEffect(() => {
    if (!selectedGuild) {
      dispatch(setSelectedGuild(undefined));
    }
  }, [selectedGuild]);

  if (!selectedGuild) {
    return null;
  }

  const currentRank = guildState.guildRanks ? guildState.guildRanks[selectedGuild.name] || 0 : 0;
  const currentApproval = guildState.guildApproval
    ? guildState.guildApproval[selectedGuild.name] || 0
    : 0;

  const actionInteractions: GuildInteraction[] = [
    {
      name: t('Shop'),
      icon: DiamondOutlined,
      onClick: () => {
        setOpenShop(true);
        playSfx('ChangeTab');
      },
      disabled: false,
      tooltip: t('Browse the {guild_name} shop.', {
        guild_name: t(selectedGuild.displayName ?? selectedGuild.name),
      }),
      notify: false,
    },
  ];

  const questInteractions: GuildInteraction[] = [
    {
      name: t('Task Board'),
      icon: AssignmentOutlined,
      onClick: () => {
        setOpenTaskBoard(true);
        playSfx('ChangeTab');
      },
      disabled: !selectedGuild.rankQuests[currentRank]?.length,
      tooltip: t('View available tasks.'),
      notify: false,
    },
  ];

  if (selectedGuild.interactions) {
    selectedGuild.interactions
      .filter((e) => currentRank >= e.requiredRank)
      .forEach((interaction) => {
        actionInteractions.push({
          name: t(interaction.name),
          icon: interaction.icon,
          onClick: () => {
            const event: GameEvent = {
              location: selectedGuild.backgroundLocation,
              steps: interaction.steps,
            };

            const started = dispatch(
              startEvent({
                player: player,
                gameEvent: event,
              }),
            );
            if (!started) {
              return;
            }

            playSfx('Confirm');
          },
          disabled: false,
          tooltip: '',
          notify: false,
        });
      });
  }

  if (
    currentApproval >= selectedGuild.reputationToPromote[currentRank] &&
    !guildState?.acceptedPromotionQuests?.[selectedGuild.name]?.[currentRank]
  ) {
    const promotionQuest = selectedGuild.promotionQuests[currentRank];
    if (promotionQuest) {
      questInteractions.push({
        name: t(promotionQuest.title),
        icon: Star,
        onClick: () => {
          const event: GameEvent = {
            location: selectedGuild.backgroundLocation,
            steps: promotionQuest.steps,
          };

          const started = dispatch(
            startEvent({
              player: player,
              gameEvent: event,
            }),
          );
          if (!started) {
            return;
          }
          dispatch(
            addGuildAcceptedPromotionQuest({
              guild: selectedGuild.name,
              rank: currentRank,
            }),
          );

          playSfx('Confirm');
        },
        disabled: false,
        tooltip: '',
        notify: true,
      });
    } else {
      questInteractions.push({
        name: t('Promotion'),
        icon: Star,
        onClick: () => {},
        disabled: true,
        tooltip: t('Not available in this version.'),
        notify: false,
      });
    }
  }

  const createInteraction = (interaction: GuildInteraction, left: boolean) => {
    const Icon = interaction.icon;

    const button = (
      <Box sx={{ transform: 'translate(-50%, -50%)', pointerEvents: 'all' }}>
        <InteractionButton
          disabled={interaction.disabled}
          onClick={interaction.onClick}
          sx={{
            position: 'relative',
            display: 'flex',
          }}
          style={{
            flexDirection: left ? 'row' : 'row-reverse',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              height: '100%',
              position: 'relative',
            }}
          >
            <ResponsiveTypography>{interaction.name}</ResponsiveTypography>
          </Box>
          <Icon
            sx={{
              color: 'white',
              opacity: 0.5,
            }}
          />
        </InteractionButton>
      </Box>
    );

    if (interaction.tooltip) {
      return (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>{interaction.tooltip}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          {button}
        </GameTooltip>
      );
    }

    return button;
  };

  const createGuildShop = () => {
    if (!openShop) {
      return null;
    }

    const nextRankItems = getUniqueGuildShopItems(selectedGuild.rankShop[currentRank + 1] ?? []);

    const itemPool: ShopItem[] = [];
    for (let i = 0; i <= currentRank; i++) {
      itemPool.push(...(selectedGuild.rankShop[i] ?? []));
    }

    const charisma = getCharisma(player, breakthrough);

    const stockMap: Map<string, Item> = new Map();
    for (const item of itemPool) {
      const actualItem = getFullItem(item);
      actualItem.valueTier = item.valueModifier;

      const existing = stockMap.get(actualItem.name);
      if (existing) {
        existing.stacks += actualItem.stacks;
      } else {
        stockMap.set(actualItem.name, actualItem);
      }
    }

    let stock: Item[] = Array.from(stockMap.values());

    const bought = guildState.guildBoughtItems?.[selectedGuild.name] ?? [];
    if (bought) {
      stock = stock
        .map((e) => ({ ...e, stacks: e.stacks - (bought[e.name] ?? 0) }))
        .filter((e) => e.stacks > 0);
    }

    // When the guild declares a token currency and any of its rankShop items
    // are priced in that token, switch the entire shop over to the token. This
    // mirrors the Jade Serpent Sect market pattern: a single dedicated currency
    // replaces spirit stones for everything the guild sells.
    const guildToken = selectedGuild.token;
    const tokenCostOverrides: Record<string, number> = {};
    if (guildToken) {
      for (const item of itemPool) {
        if (item.tokenCost !== undefined) {
          tokenCostOverrides[item.name] = item.tokenCost;
        }
      }
    }
    const useToken = guildToken !== undefined && Object.keys(tokenCostOverrides).length > 0;

    // Only count tokens carried in the inventory, never house storage: the
    // purchase deducts via `removeItemBatch`, which spends from `inventory.items`
    // alone. Counting storage here would let a player "spend" stored tokens that
    // are never removed, getting shop items for free. Mirrors MarketScreen.
    const tokenBalance = useToken
      ? (inventory.items.find((e) => e.name === guildToken.name)?.stacks ?? 0)
      : inventory.money;

    const moneyName = useToken ? t(guildToken.displayName ?? guildToken.name) : t('Spirit Stones');

    const moneyIcon = useToken ? (
      <Box
        component="img"
        src={guildToken.icon}
        sx={{ width: '24px', height: '24px', objectFit: 'contain' }}
      />
    ) : (
      <Diamond
        sx={{
          color: 'gold',
          strokeWidth: '1px',
        }}
        style={{
          stroke: getIconStroke(theme),
        }}
      />
    );

    return (
      <GameDialog
        id="guild-shop"
        showBackdrop
        width="lg"
        onClose={() => {
          setOpenShop(false);
        }}
        title={t('{guild_name} Shop', {
          guild_name: selectedGuild.displayName ?? selectedGuild.name,
        })}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
          }}
        >
          <ShopComponent
            items={stock.map((e) => ({
              item: e,
              reputation: 0,
              valueModifier: 1,
            }))}
            valueMap={buyItemCostMap}
            money={tokenBalance}
            moneyName={moneyName}
            moneyAction={t('Buy')}
            mode="buy"
            costMultiplier={1}
            charisma={charisma}
            refreshMonths={1}
            reputation={0}
            reputationGroup=""
            moneyIcon={moneyIcon}
            tokenCostOverrides={useToken ? tokenCostOverrides : undefined}
            onPurchase={(items, itemCost, cost) => {
              const toAdd: Item[] = [];
              for (const item of items) {
                if (item.kind === 'action') {
                  dispatch(addCraftingTechnique(item.technique));
                } else if (item.kind === 'technique' && item.subKind === 'technique') {
                  dispatch(addTechnique({ name: item.technique }));
                } else if (item.kind === 'recipe') {
                  dispatch(addRecipe(item.name));
                } else {
                  toAdd.push(item);
                }

                dispatch(
                  addGuildBoughtItem({
                    guild: selectedGuild.name,
                    item: item.name,
                    amount: item.stacks,
                  }),
                );
              }

              dispatch(addItemBatch(toAdd));
              for (const item of items) addMetric('guildShopPurchases/' + item.name, item.stacks);
              const currency = useToken ? guildToken.name : 'Spirit Stones';
              addMetric('guildShopSpending/' + currency, cost);
              if (useToken) {
                dispatch(
                  removeItemBatch([
                    {
                      name: guildToken.name,
                      stacks: cost,
                    },
                  ]),
                );
              } else {
                dispatch(removeMoney(cost));
              }
            }}
          />
          {!!selectedGuild.rankShop[currentRank + 1]?.length && (
            <>
              <Divider />
              <Typography
                sx={{
                  mt: 2,
                  fontWeight: 600,
                }}
              >
                {t('Reach next rank to unlock:')}
              </Typography>
              <GuildRankUnlockRow>
                {nextRankItems.map((item, index) => (
                  <Box key={index} sx={{ flexShrink: 0 }}>
                    <GameTooltip
                      provider={() => (
                        <ItemTooltip
                          item={getFullItem({ ...item, stacks: 1 })}
                          equipped={undefined}
                          entity={getPlayerCombatEntity()}
                          craftingEntity={getPlayerCraftingEntity()}
                          player={player}
                        />
                      )}
                    >
                      <Box>
                        <ItemComponent
                          item={getFullItem({ ...item, stacks: 1 })}
                          equipped={false}
                          size="50px"
                        />
                      </Box>
                    </GameTooltip>
                  </Box>
                ))}
              </GuildRankUnlockRow>
            </>
          )}
        </Box>
      </GameDialog>
    );
  };

  const createTaskBoard = () => {
    if (!openTaskBoard) {
      return null;
    }

    // Show missions for the current rank AND the rank below (issue #8932).
    // Promoting used to replace the board with the new rank's missions only,
    // locking players out of any previous-rank content they had not finished.
    // That was particularly problematic when the new rank requires a realm
    // the player has not yet unlocked. Both sections are scrollable, with
    // the rank name as the section title.
    const sections = getGuildTaskBoardMissions(selectedGuild, currentRank, flags);

    if (!sections.some((s) => s.missions.length > 0)) {
      return null;
    }

    const rng = new Prando(calendar.year + '' + calendar.month);

    // Pick up to 3 tasks per rank section so each rank remains a distinct,
    // selectable pool rather than being merged into the current rank's.
    const selectedBySection = sections
      .map((section) => {
        const pool = [...section.missions];
        const selected: GuildMission[] = [];
        while (selected.length < 3 && pool.length > 0) {
          const index = rng.nextInt(0, pool.length - 1);
          selected.push(pool.splice(index, 1)[0]);
        }
        return { rank: section.rank, missions: selected };
      })
      .filter((s) => s.missions.length > 0);

    const allSelectedTasks = selectedBySection.flatMap((s) => s.missions);

    const acceptedQuests = guildState.acceptedQuests?.[selectedGuild.name] ?? [];
    const activeQuestNames = quests.quests.map((questProgress) => questProgress.name);
    const unacceptedTasks = getUnacceptedQuestBoardEntries(
      allSelectedTasks,
      activeQuestNames,
      acceptedQuests,
    );
    const currentRankTasks =
      selectedBySection.find((section) => section.rank === currentRank)?.missions ?? [];
    const unacceptedCurrentRankTasks = getUnacceptedQuestBoardEntries(
      currentRankTasks,
      activeQuestNames,
      acceptedQuests,
    );
    const acceptTasks = (tasks: readonly GuildMission[]) => {
      for (const task of tasks) {
        dispatch(addQuest(task.quest));
        dispatch(
          addGuildAcceptedQuest({
            guild: selectedGuild.name,
            quest: task.quest,
          }),
        );
      }
      playSfx('Confirm');
    };

    return (
      <GameDialog
        id="guild-task-board"
        showBackdrop
        removePad
        width="lg"
        onClose={() => {
          setOpenTaskBoard(false);
        }}
        title={t('{guild_name} Task Board', {
          guild_name: selectedGuild.displayName ?? selectedGuild.name,
        })}
      >
        <Box
          sx={{
            color: 'text.primary',
            flexGrow: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                p: 3,
                scrollbarGutter: 'stable',
              }}
            >
              {selectedBySection.map((section) => (
                <Box
                  key={section.rank}
                  sx={{
                    pb: 3,
                    flexShrink: 0,
                  }}
                >
                  <Box sx={{ display: 'flex', mt: 2, mb: 3, alignItems: 'center' }}>
                    <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
                    <Typography sx={{ fontSize: '120%', textAlign: 'center' }}>
                      {parseTooltipLine(t(selectedGuild.ranks[section.rank]))}
                    </Typography>
                    <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
                  </Box>
                  <QuestBoardGrid>
                    {section.missions.map((e) => {
                      const status = getQuestBoardStatus(e.quest, activeQuestNames, acceptedQuests);
                      return (
                        <TaskCard
                          key={e.quest}
                          task={questMap[e.quest]}
                          guild={selectedGuild.name}
                          accepted={status.accepted}
                          completed={status.completed}
                          isLowerRank={section.rank < currentRank}
                        />
                      );
                    })}
                  </QuestBoardGrid>
                </Box>
              ))}
            </Box>
          </Box>
          <Divider sx={{ mx: 3, flexShrink: 0 }} />
          <Box
            sx={{
              flexShrink: 0,
              padding: '12px 24px',
              '@media (max-width: 600px)': { padding: '10px 16px' },
              '& > *': { minWidth: 0 },
              display: 'flex',
              flexWrap: 'wrap',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'space-between',
              color: 'text.secondary',
            }}
          >
            <Typography>
              {t('Requests refresh in {days} [[{days} | 1 : day | days]]', {
                days: 31 - calendar.day,
              })}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
                justifyContent: 'center',
                flexGrow: 1,
              }}
            >
              <GameButton
                onClick={() => acceptTasks(unacceptedTasks)}
                disabled={!unacceptedTasks.length}
              >
                <Typography
                  sx={{
                    fontSize: '80%',
                  }}
                >
                  {t('Accept All')}
                </Typography>
              </GameButton>
              <GameButton
                onClick={() => acceptTasks(unacceptedCurrentRankTasks)}
                disabled={!unacceptedCurrentRankTasks.length}
              >
                <Typography
                  sx={{
                    fontSize: '80%',
                  }}
                >
                  {t('Accept Current Rank')}
                </Typography>
              </GameButton>
            </Box>
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {parseTooltipLine(
                        currentApproval < selectedGuild.reputationToPromote[currentRank]
                          ? t(
                              '<num>{current}</num> approval. <num>{needed}</num> more to promote.',
                              {
                                current: currentApproval,
                                needed:
                                  selectedGuild.reputationToPromote[currentRank] - currentApproval,
                              },
                            )
                          : t('Ready to promote'),
                      )}
                    </Typography>
                  </Box>
                </GameTooltipBox>
              )}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '110%',
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {parseTooltipLine(t(selectedGuild.ranks[currentRank]))}
                </Typography>
                {selectedGuild.reputationToPromote[currentRank] > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '2px',
                      flexWrap: 'wrap',
                    }}
                  >
                    {Array(selectedGuild.reputationToPromote[currentRank])
                      .fill(1)
                      .map((e, i) => (
                        <BrightnessHigh
                          key={i}
                          sx={{
                            width: '16px',
                            height: '16px',
                          }}
                          style={{
                            color: i < currentApproval ? 'gold' : '#666',
                            filter:
                              i < currentApproval
                                ? 'drop-shadow(0px 0px 2px rgba(255, 215, 0, 0.6))'
                                : 'none',
                          }}
                        />
                      ))}
                  </Box>
                )}
              </Box>
            </GameTooltip>
          </Box>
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
      <BackgroundImage image={selectedGuild.image} screenEffect={selectedGuild.screenEffect} />
      <GameDialog
        id="guild-main"
        onClose={() => {
          dispatch(setSelectedGuild(undefined));
        }}
        closeSfx={'BuildingLeave'}
        removePad
        title={t(selectedGuild.displayName ?? selectedGuild.name)}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            justifyContent: 'center',
          }}
        >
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
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignSelf: 'center',
                position: 'relative',
              }}
            >
              <ArcLayout
                radius={380}
                angleStart={205}
                arcLength={-50}
                sx={{ position: 'absolute', top: '330px', left: '50%' }}
              >
                {Array(5)
                  .fill(1)
                  .map((e, i) => {
                    if (i < actionInteractions.length) {
                      return createInteraction(actionInteractions[i], true);
                    } else {
                      return <Box />;
                    }
                  })}
              </ArcLayout>
              <ArcLayout
                radius={380}
                angleStart={-25}
                arcLength={50}
                sx={{ position: 'absolute', top: '330px', left: '50%' }}
              >
                {Array(5)
                  .fill(1)
                  .map((e, i) => {
                    if (i < questInteractions.length) {
                      return createInteraction(questInteractions[i], false);
                    } else {
                      return <Box />;
                    }
                  })}
              </ArcLayout>

              <Box
                sx={{
                  position: 'relative',
                  width: '600px',
                  height: '500px',
                  mt: '-50px',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    width: '520px',
                    height: '520px',
                    left: 40,
                    top: 100,

                    background:
                      'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,20,10,1) 40%, rgba(30,30,0,0.5) 69%)',

                    borderTop: '20px groove goldenrod',
                    borderBottom: '20px ridge goldenrod',
                    borderLeft: '20px groove goldenrod',
                    borderRight: '20px ridge goldenrod',
                    borderRadius: '50%',
                  }}
                />
                <Box
                  component="img"
                  src={selectedGuild.largeIcon ?? selectedGuild.icon}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '600px',
                    height: '600px',
                  }}
                />
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'relative',
                  width: '100%',
                  mt: '-10px',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 1,
                    px: '60px',
                  }}
                >
                  <Box
                    sx={{
                      flexGrow: 1,
                      position: 'relative',
                      transform: 'translate3d(0px, 5px, 0)',
                      background: 'rgb(20,20,20)',
                      borderRadius: '20px',
                      border: '4px outset goldenrod',
                      pointerEvents: 'all',
                    }}
                  >
                    <Typography
                      sx={{
                        color: 'gold',
                        textAlign: 'center',
                        fontSize: '150%',

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                      }}
                    >
                      {parseTooltipLine(
                        t('Rank: {rank}', {
                          rank: t(selectedGuild.ranks[currentRank]),
                        }),
                      )}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {selectedGuild.reputationToPromote[currentRank] > 0 && (
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {t('Approval')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      height: '30px',
                      position: 'relative',
                      mt: 2,
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        display: 'flex',
                      }}
                    >
                      {Array(selectedGuild.reputationToPromote[currentRank])
                        .fill(1)
                        .map((e, i) => (
                          <Box
                            sx={{
                              position: 'relative',
                            }}
                          >
                            <BrightnessLow sx={{ color: 'black', filter: 'blur(2.5px)' }} />
                            <BrightnessHigh
                              sx={{
                                color: 'var(--afnm-selector-guildscreen-108-0)',
                                position: 'absolute',
                                left: 0,
                              }}
                              style={cssVariableStyle({
                                '--afnm-selector-guildscreen-108-0':
                                  i < currentApproval
                                    ? 'gold'
                                    : theme.palette.mode === 'dark'
                                      ? '#9e9e9e'
                                      : 'grey',
                              })}
                            />
                            {i < currentApproval ? (
                              <BrightnessLowOutlined
                                sx={{
                                  position: 'absolute',
                                  left: 0,
                                }}
                                style={{
                                  color:
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(0,0,0,0.7)'
                                      : 'rgb(30,30,30)',
                                }}
                              />
                            ) : (
                              <BrightnessLow
                                sx={{
                                  position: 'absolute',
                                  left: 0,
                                }}
                                style={{
                                  color:
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(0,0,0,0.7)'
                                      : 'rgb(30,30,30)',
                                }}
                              />
                            )}
                          </Box>
                        ))}
                    </Box>
                  </Box>
                </GameTooltip>
              )}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '120%',
              mx: '30px',
            }}
          >
            {t(selectedGuild.description)}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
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
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
      {createGuildShop()}
      {createTaskBoard()}
    </Box>
  );
};
