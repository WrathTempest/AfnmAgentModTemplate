import { z } from 'zod';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { defineGameFlow } from '../mcp/gameFlows';
import { useGameFlow } from '../mcp/useGameFlow';
import { choiceFlow } from '../mcp/choiceFlow';
import { ScrollableTabs } from '../components/mui/ScrollableTabs';
import { useTheme } from '@mui/material/styles';
import { cssVariableStyle } from '../util/inlineStyles';
import { Box, ButtonBase, Divider, Tab,  TextField, Typography } from '@mui/material';
import {
  Add,
  AutoFixHigh,
  Build,
  CheckCircleOutlined,
  DescriptionOutlined,
  Inventory2,
  Remove,
  PersonOutlined,
} from '@mui/icons-material';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { itemMap } from '../data/items/items';
import { enhancementDust } from '../data/items/technique/dust';
import ItemComponent from '../components/game/ItemComponent';
import { GameDialog } from '../components/game/GameDialog';
import { RealmGroupHeader } from '../components/game/RealmGroupHeader';
import { GameButton } from '../components/mui/GameButton';
import { GameIconButton } from '../components/mui/GameIconButton';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import { useGameFlags } from '../components/hooks/useGameFlags';
import type { AppDispatch, RootState } from '../store';
import {
  collectSectService,
  commissionSectCrafting,
  requestSectMaterial,
  requestSectReforge,
  resumeFailedSectMaterialRequests,
  selectReadySectServices,
  selectSectServices,
} from '../store/slices/sectSlice';
import type { BreakthroughState } from '../types/breakthrough';
import type { Item, ItemDesc, RecipeItem } from '../types/item';
import type { PlayerEntity } from '../types';
import type { SectServiceHistoryEntry, SectServiceOrder } from '../types/sect';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../util/getFullItem';
import { getItemBorderCol } from '../util/getItemBorderCol';
import { findMatchingItem, getItemKey } from '../util/itemMatching';
import { getRecipeDisplayItem } from '../util/recipeDisplayItem';
import { getReforgeMaterialCosts } from './reforge/getReforgeMaterialCosts';
import {
  getCommissionCraftingCost,
  getDiscoveredMaterialNames,
  getMaterialRequestCost,
  getOpenSectServiceAmounts,
  getReforgeServiceCost,
  getSectMaterialRequestOptions,
  getSectServiceItemRealm,
  groupSectServiceItems,
  getSectServiceCollectionItems,
  getServiceProgressLabel,
  canRankAccessRealm,
  estimateSectServiceDelivery,
  formatServiceDeliveryEstimate,
  isSectServiceAvailable,
  makeCommissionCraftingService,
  makeMaterialRequestService,
  makeReforgeService,
  requiredSectRankForRealm,
} from '../util/sectServices';
import { t } from '../util/translation';

type ServiceTab = 'materialRequest' | 'reforge' | 'commissionCrafting';

const serviceTabs: ServiceTab[] = ['materialRequest', 'reforge', 'commissionCrafting'];

const serviceTitle = (tab: ServiceTab): string => {
  if (tab === 'materialRequest') return t('Material Requests');
  if (tab === 'reforge') return t('Sect Reforge');
  return t('Commission Crafting');
};

const serviceOrderAppearance: Record<
  ServiceTab,
  {
    accent: string;
    background: string;
  }
> = {
  materialRequest: {
    accent: '#78c9b7',
    background: 'linear-gradient(145deg, rgba(28, 65, 60, 0.55), rgba(12, 9, 7, 0.88))',
  },
  reforge: {
    accent: '#b7a1ff',
    background: 'linear-gradient(145deg, rgba(55, 38, 70, 0.55), rgba(12, 9, 7, 0.88))',
  },
  commissionCrafting: {
    accent: '#e8c45c',
    background: 'linear-gradient(145deg, rgba(78, 59, 22, 0.55), rgba(12, 9, 7, 0.88))',
  },
};

const orderTitle = (order: SectServiceOrder): string => {
  if (order.kind === 'materialRequest') {
    const item = itemMap[order.itemName];
    return `${order.requestedQuantity} × ${t(item?.displayName ?? order.itemName)}`;
  }
  if (order.kind === 'commissionCrafting') {
    const recipe = itemMap[order.recipeName];
    return t('{attempts} attempts: {recipe}', {
      attempts: order.attempts,
      recipe: t(recipe?.displayName ?? order.recipeName),
    });
  }
  const item = getFullItem(order.item);
  return t('Reforge: {item}', { item: t(item.displayName ?? item.name) });
};

const orderDisplayItem = (order: SectServiceOrder): Item => {
  if (order.kind === 'materialRequest') return getFullItem({ name: order.itemName });
  if (order.kind === 'commissionCrafting') {
    const recipe = itemMap[order.recipeName];
    return recipe?.kind === 'recipe'
      ? getRecipeDisplayItem(recipe)
      : getFullItem({ name: order.recipeName });
  }
  return getFullItem(order.item);
};

const orderCardTitle = (order: SectServiceOrder): string => {
  if (order.kind === 'commissionCrafting') {
    const recipe = itemMap[order.recipeName];
    return t(recipe?.displayName ?? order.recipeName);
  }
  const item = orderDisplayItem(order);
  return t(item.displayName ?? item.name);
};

const orderCardAmount = (order: SectServiceOrder): string | undefined => {
  if (order.kind === 'materialRequest') {
    return t('{quantity} requested', { quantity: order.requestedQuantity });
  }
  if (order.kind === 'commissionCrafting') {
    return t('{attempts} attempts', { attempts: order.attempts });
  }
  return undefined;
};

const collectedOrderSummary = (order: SectServiceOrder): string => {
  if (order.kind === 'materialRequest') {
    return t('Received {delivered} of {requested} requested units.', {
      delivered: order.deliveredQuantity ?? 0,
      requested: order.requestedQuantity,
    });
  }
  if (order.kind === 'commissionCrafting') {
    return t('Produced {produced} of {attempts} commissioned attempts.', {
      produced: order.resultItems?.length ?? 0,
      attempts: order.attempts,
    });
  }
  if (!order.resultItem) return t('No item was returned.');
  return order.outcome === 'success'
    ? t('The reforged item was collected.')
    : t('The original item was returned unchanged.');
};

const groupedCollectionItems = (
  items: ItemDesc[],
): { key: string; item: Item; quantity: number }[] => {
  const groups = new Map<string, { key: string; item: Item; quantity: number }>();
  for (const description of items) {
    const key = getItemKey(description);
    const existing = groups.get(key);
    if (existing) {
      existing.quantity += description.stacks ?? 1;
    } else {
      groups.set(key, {
        key,
        item: getFullItem(description),
        quantity: description.stacks ?? 1,
      });
    }
  }
  return [...groups.values()];
};

const orderOutcome = (order: SectServiceOrder): string => {
  if (order.status !== 'ready' && order.status !== 'collected') return '';
  if (order.outcome === 'failure')
    return t('The service failed, but any recoverable item is returned.');
  if (order.outcome === 'partial') return t('The service was only partly successful.');
  return t('The service was completed successfully.');
};

const serviceTabIcon = (tab: ServiceTab): React.ReactElement => {
  if (tab === 'materialRequest') return <Inventory2 fontSize="small" />;
  if (tab === 'commissionCrafting') return <Build fontSize="small" />;
  return <AutoFixHigh fontSize="small" />;
};

interface ServiceItemCardProps {
  item: Item;
  iconItem?: Item;
  selected: boolean;
  onSelect: () => void;
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  secondaryText?: string;
  locked?: boolean;
}

const ServiceItemCard: React.FC<ServiceItemCardProps> = ({
  item,
  iconItem,
  selected,
  onSelect,
  player,
  secondaryText,
  locked = false,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();

  return (
    <ButtonBase
      component="button"
      type="button"
      aria-pressed={selected}
      disabled={locked}
      onClick={() => {
        onSelect();
        playSfx('SelectItem');
      }}
      sx={{
        minHeight: 184,
        boxSizing: 'border-box',
        position: 'relative',
        p: 1.25,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        justifySelf: 'center',
        alignSelf: 'stretch',
        gap: 0.6,
        width: '100%',
        maxWidth: 164,
        height: '100%',
        color: '#f4e4bc',
        opacity: 'var(--afnm-sectfavourservices-3-0)',
        border: 'var(--afnm-sectfavourservices-3-1)',
        borderRadius: 1,
        background: 'var(--afnm-sectfavourservices-3-2)',
        boxShadow: 'var(--afnm-sectfavourservices-3-3)',
        transition: 'transform 120ms ease, border-color 120ms ease, box-shadow 120ms ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: '#f2ce6b',
          boxShadow: '0 0 16px rgba(242, 206, 107, 0.35)',
        },
      }}
      style={cssVariableStyle({
        '--afnm-sectfavourservices-3-0': locked ? 0.55 : 1,
        '--afnm-sectfavourservices-3-1': `${selected ? 3 : 2}px solid ${selected ? '#ffdc63' : getItemBorderCol(item.kind)}`,
        '--afnm-sectfavourservices-3-2': selected
          ? 'linear-gradient(180deg, rgba(126, 83, 20, 0.98), rgba(55, 32, 10, 1))'
          : 'linear-gradient(180deg, rgba(39, 28, 17, 0.94), rgba(13, 10, 7, 0.98))',
        '--afnm-sectfavourservices-3-3': selected
          ? '0 0 24px rgba(255, 211, 70, 0.8)'
          : '0 3px 8px rgba(0, 0, 0, 0.35)',
      })}
    >
      <Box
        sx={{
          height: 82,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
        <GameTooltip
          provider={() => (
            <ItemTooltip
              item={item}
              equipped={undefined}
              entity={getPlayerCombatEntity()}
              craftingEntity={getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
            <ItemComponent
              item={{ ...(iconItem ?? item), stacks: 0 }}
              equipped={false}
              size="76px"
            />
          </Box>
        </GameTooltip>
      </Box>
      <Typography
        variant="body1"
        sx={{
          minHeight: 40,
          width: "100%",
          textAlign: "center",
          fontWeight: 700,
          lineHeight: 1.2,
          flexGrow: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflowWrap: 'anywhere'
        }}>
        {t(item.displayName ?? item.name)}
      </Typography>
      {secondaryText && (
        <Typography
          variant="body2"
          sx={{
            color: "#e7c96d",
            textAlign: "center",
            lineHeight: 1.1
          }}>
          {secondaryText}
        </Typography>
      )}
      {selected && (
        <Typography
          variant="caption"
          sx={{
            color: "#241506",
            fontWeight: 700,
            lineHeight: 1,
            position: 'absolute',
            top: 6,
            right: 6,
            px: 0.75,
            py: 0.35,
            borderRadius: 0.5,
            background: '#ffdc63'
          }}>
          {t('Selected')}
        </Typography>
      )}
    </ButtonBase>
  );
};

interface ServiceCounterProps {
  label: string;
  value: number;
  minimum: number;
  maximum: number;
  onChange: (value: number) => void;
}

interface ServiceCostEntry {
  item: Item;
  quantity: number;
}

interface ServiceCostListProps {
  costs: ServiceCostEntry[];
  player: PlayerEntity;
  breakthrough: BreakthroughState;
}

const ServiceCostList: React.FC<ServiceCostListProps> = ({ costs, player }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  if (costs.length === 0) return null;

  return (
    <Box
      sx={{
        mt: 1.5,
        width: "100%"
      }}>
      <Typography
        variant="body2"
        sx={{
          color: "#d8bd76",
          fontWeight: 700,
          textTransform: "uppercase"
        }}>
        {t('Materials consumed')}
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
          mt: 0.75
        }}>
        {costs.map((cost) => (
          <GameTooltip
            key={cost.item.name}
            provider={() => (
              <ItemTooltip
                item={cost.item}
                equipped={undefined}
                entity={getPlayerCombatEntity()}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                minWidth: 52
              }}>
              <ItemComponent item={{ ...cost.item, stacks: 1 }} equipped={false} size="44px" />
              <Typography
                variant="body2"
                sx={{
                  color: "#fff0bc",
                  fontWeight: 700
                }}>
                ×{cost.quantity}
              </Typography>
            </Box>
          </GameTooltip>
        ))}
      </Box>
    </Box>
  );
};

const serviceHistoryColors: Record<SectServiceHistoryEntry['outcome'], string> = {
  requested: '#c5b79b',
  assigned: '#91c7ff',
  delivered: '#83d69a',
  collected: '#e8c45c',
};

const serviceHistoryIcons: Record<SectServiceHistoryEntry['outcome'], React.ReactNode> = {
  requested: <DescriptionOutlined />,
  assigned: <PersonOutlined />,
  delivered: <Inventory2 />,
  collected: <CheckCircleOutlined />,
};

const serviceHistoryDescription = (
  entry: SectServiceHistoryEntry,
  order?: SectServiceOrder,
): string => {
  if (!order) return t('A sect service was recorded.');
  if (entry.outcome === 'requested') {
    return t('{order} requested for {cost} favour.', {
      order: orderTitle(order),
      cost: order.cost.toLocaleString(),
    });
  }
  if (entry.outcome === 'collected') {
    return t('{order} collected.', { order: orderTitle(order) });
  }
  if (entry.outcome === 'assigned') {
    return t('{order}: {disciple} accepted the service.', {
      order: orderTitle(order),
      disciple: order.assignedDiscipleName ?? t('A disciple'),
    });
  }
  if (order.kind === 'materialRequest') {
    return t('{order}: Delivered {delivered} of {requested} requested units.', {
      order: orderTitle(order),
      delivered: order.deliveredQuantity ?? 0,
      requested: order.requestedQuantity,
    });
  }
  if (order.kind === 'commissionCrafting') {
    return t('{order}: Produced {produced} of {attempts} commissioned attempts.', {
      order: orderTitle(order),
      produced: order.resultItems?.length ?? 0,
      attempts: order.attempts,
    });
  }
  return t('{order}: Reforge completed.', { order: orderTitle(order) });
};

const ServiceHistoryRow: React.FC<{
  entry: SectServiceHistoryEntry;
  order?: SectServiceOrder;
}> = ({ entry, order }) => (
  <Box
    sx={{
      display: "flex",
      gap: 2,
      minWidth: 0,
      border: '1px solid rgba(212,175,55,0.28)',
      background: 'rgba(13,9,6,0.72)',
      boxShadow: 'inset 0 0 20px rgba(0,0,0,0.28)',
      pr: 2
    }}>
    <Box
      aria-hidden="true"
      sx={{
        width: 52,
        flexShrink: 0,
        alignSelf: 'stretch',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRight: '1px solid currentColor',
        '& svg': { fontSize: 32 },
      }}
      style={{
        color: serviceHistoryColors[entry.outcome],
      }}
    >
      {serviceHistoryIcons[entry.outcome]}
    </Box>
    <Box
      sx={{
        display: { xs: 'block', sm: 'flex' },
        flexGrow: 1,
        minWidth: 0,
        gap: 2,
        py: 1.15
      }}>
      <Box
        sx={{
          width: { sm: 130 },
          flexShrink: 0
        }}>
        <Typography
          variant="body2"
          style={{
            color: serviceHistoryColors[entry.outcome],
          }}
        >
          {t('Year {year}', { year: String(entry.at.year) })}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.65 }}>
          {t('Month {month}, Day {day}', {
            month: String(entry.at.month),
            day: String(entry.at.day),
          })}
        </Typography>
      </Box>
      <Typography
        variant="body1"
        sx={{
          minWidth: 0,
          overflowWrap: 'anywhere'
        }}>
        {serviceHistoryDescription(entry, order)}
      </Typography>
    </Box>
  </Box>
);

const sectRankName = (rank: ReturnType<typeof requiredSectRankForRealm>): string => {
  if (rank === 'outerDisciple') return t('Outer Disciple', undefined, 'sectRank');
  if (rank === 'innerDisciple') return t('Inner Disciple', undefined, 'sectRank');
  return t('Core Disciple', undefined, 'sectRank');
};

const ServiceCounter: React.FC<ServiceCounterProps> = ({
  label,
  value,
  minimum,
  maximum,
  onChange,
}) => {
  const playSfx = usePlaySfx();
  const [inputValue, setInputValue] = useState(String(value));

  const updateValue = (nextValue: number) => {
    const boundedValue = Math.min(maximum, Math.max(minimum, nextValue));
    setInputValue(String(boundedValue));
    onChange(boundedValue);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0.75
      }}>
      <Typography
        variant="body2"
        sx={{
          color: "#d8bd76",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.08em"
        }}>
        {label}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.75
        }}>
        <GameIconButton
          type="button"
          aria-label={t('Decrease {label}', { label })}
          disabled={value <= minimum}
          onClick={() => {
            updateValue(value - 1);
            playSfx('ChangeTab');
          }}
          sx={{ width: 34, height: 34, p: 0, borderRadius: 1 }}
        >
          <Remove />
        </GameIconButton>
        <TextField
          aria-label={label}
          type="text"
          value={inputValue}
          onChange={(event) => {
            const nextValue = event.target.value;
            if (!/^\d*$/.test(nextValue)) return;

            setInputValue(nextValue);
            if (nextValue) {
              const parsedValue = Number(nextValue);
              if (Number.isSafeInteger(parsedValue)) {
                onChange(Math.min(maximum, Math.max(minimum, parsedValue)));
              }
            }
          }}
          onBlur={() => updateValue(inputValue ? Number(inputValue) : minimum)}
          slotProps={{
            htmlInput: { inputMode: 'numeric', min: minimum, max: maximum },
          }}
          sx={{
            width: 56,
            '& .MuiInputBase-input': {
              p: 0.5,
              textAlign: 'center',
              color: '#fff0bc',
              fontSize: '1.25rem',
              fontWeight: 700,
            },
          }}
        />
        <GameIconButton
          type="button"
          aria-label={t('Increase {label}', { label })}
          disabled={value >= maximum}
          onClick={() => {
            updateValue(value + 1);
            playSfx('ChangeTab');
          }}
          sx={{ width: 34, height: 34, p: 0, borderRadius: 1 }}
        >
          <Add />
        </GameIconButton>
      </Box>
    </Box>
  );
};

const ServiceForm: React.FC<{ tab: ServiceTab }> = ({ tab }) => {
  const inlineStyleTheme = useTheme();

  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const player = useSelector((root: RootState) => root.player.player);
  const { flags } = useGameFlags();
  const breakthrough = useSelector((root: RootState) => root.breakthrough);
  const sect = useSelector((root: RootState) => root.sect);
  const sectRank = sect.rank;
  const year = useSelector((root: RootState) => root.calendar.year);
  const month = useSelector((root: RootState) => root.calendar.month);
  const day = useSelector((root: RootState) => root.calendar.day);
  const inventoryRecipes = useSelector((root: RootState) => root.inventory.recipes);
  const inventoryItems = useSelector((root: RootState) => root.inventory.items);
  const favour = useSelector((root: RootState) => root.inventory.favour);
  const playerRealm = player.realmOverride ?? player.realm;
  const discoveredMaterialNames = useMemo(
    () =>
      getDiscoveredMaterialNames(
        { items: inventoryItems, recipes: inventoryRecipes },
        playerRealm,
        flags,
      ),
    [inventoryItems, inventoryRecipes, playerRealm, flags],
  );
  const materialItems = useMemo(
    () => getSectMaterialRequestOptions('coreDisciple', discoveredMaterialNames),
    [discoveredMaterialNames],
  );
  const knownRecipes = useMemo(
    () =>
      inventoryRecipes
        .map((recipe) => itemMap[recipe.name])
        .filter((recipe): recipe is RecipeItem => recipe?.kind === 'recipe'),
    [inventoryRecipes],
  );
  const reforgeItems = useMemo(
    () =>
      inventoryItems
        .filter((item) => (item.hiddenPotential ?? 0) > 0 && Boolean(itemMap[item.name]))
        .map((item) => getFullItem({ ...item, stacks: 1 }))
        .filter((item) => item.realm !== 'any'),
    [inventoryItems],
  );
  const availableMaterials = materialItems.filter((item) =>
    canRankAccessRealm(sectRank, getSectServiceItemRealm(item)),
  );
  const availableRecipes = knownRecipes.filter((recipe) =>
    canRankAccessRealm(sectRank, getSectServiceItemRealm(recipe)),
  );
  const availableReforgeItems = reforgeItems.filter((item) =>
    canRankAccessRealm(sectRank, getSectServiceItemRealm(item)),
  );
  const [materialName, setMaterialName] = useState(availableMaterials[0]?.name ?? '');
  const [quantity, setQuantity] = useState(1);
  const [recipeName, setRecipeName] = useState(availableRecipes[0]?.name ?? '');
  const [attempts, setAttempts] = useState(1);
  const [reforgeKey, setReforgeKey] = useState('');
  const [placedOrder, setPlacedOrder] = useState<{
    order: SectServiceOrder;
    item: Item;
    label: string;
    delivery: string;
    openTotal?: number;
  }>();
  const openAmounts = useMemo(
    () => getOpenSectServiceAmounts(sect.services ?? []),
    [sect.services],
  );

  const selectedMaterial = availableMaterials.find((item) => item.name === materialName);
  const ownedMaterialQuantity = selectedMaterial
    ? inventoryItems
        .filter((item) => item.name === selectedMaterial.name)
        .reduce((total, item) => total + item.stacks, 0)
    : 0;
  const selectedRecipe = availableRecipes.find((recipe) => recipe.name === recipeName);
  const selectedReforge = availableReforgeItems.find((item) => getItemKey(item) === reforgeKey);
  const commissionMaterialCosts = useMemo<ServiceCostEntry[]>(
    () =>
      selectedRecipe?.ingredients.map((ingredient) => ({
        item: ingredient.item,
        quantity: ingredient.quantity * attempts,
      })) ?? [],
    [attempts, selectedRecipe],
  );
  const reforgeMaterialCosts = useMemo<ServiceCostEntry[]>(
    () =>
      selectedReforge
        ? getReforgeMaterialCosts(selectedReforge, getSectServiceItemRealm(selectedReforge)).map(
            (cost) => ({
              item: getFullItem(cost),
              quantity: Math.max(1, Math.ceil((cost.stacks ?? 0) / 2)),
            }),
          )
        : [],
    [selectedReforge],
  );
  const selectedMaterialCosts =
    tab === 'commissionCrafting'
      ? commissionMaterialCosts
      : tab === 'reforge'
        ? reforgeMaterialCosts
        : [];
  const catalogueItems =
    tab === 'materialRequest'
      ? materialItems
      : tab === 'commissionCrafting'
        ? knownRecipes
        : reforgeItems;
  const catalogueGroups = groupSectServiceItems(catalogueItems, playerRealm).sort(
    (left, right) =>
      Number(!canRankAccessRealm(sectRank, left.realm)) -
      Number(!canRankAccessRealm(sectRank, right.realm)),
  );
  const hasLockedGroups = catalogueGroups.some(
    (group) => !canRankAccessRealm(sectRank, group.realm),
  );
  const pickerContent =
    catalogueGroups.length > 0 ? (
      catalogueGroups.flatMap((group) => {
        const locked = !canRankAccessRealm(sectRank, group.realm);
        return [
          <Box
            key={`${group.realm}-header`}
            sx={{
              gridColumn: "1 / -1",
              width: "100%"
            }}>
            <RealmGroupHeader realm={group.realm} />
            {locked && (
              <Typography
                variant="body1"
                sx={{
                  color: "#e7c96d",
                  textAlign: "center",
                  py: 0.5
                }}>
                {t('Higher realms require a higher sect rank. {rank} required.', {
                  rank: sectRankName(requiredSectRankForRealm(group.realm)),
                })}
              </Typography>
            )}
          </Box>,
          ...group.items.map((item) => (
            <ServiceItemCard
              key={tab === 'reforge' ? getItemKey(item) : item.name}
              item={item}
              iconItem={item.kind === 'recipe' ? getRecipeDisplayItem(item) : undefined}
              selected={
                tab === 'materialRequest'
                  ? item.name === materialName
                  : tab === 'commissionCrafting'
                    ? item.name === recipeName
                    : getItemKey(item) === reforgeKey
              }
              locked={locked}
              onSelect={() =>
                tab === 'materialRequest'
                  ? setMaterialName(item.name)
                  : tab === 'commissionCrafting'
                    ? setRecipeName(item.name)
                    : setReforgeKey(getItemKey(item))
              }
              player={player}
              breakthrough={breakthrough}
              secondaryText={
                tab === 'materialRequest' && openAmounts.materials[item.name]
                  ? t('Open: {quantity} units', {
                      quantity: openAmounts.materials[item.name],
                    })
                  : tab === 'commissionCrafting' && openAmounts.commissions[item.name]
                    ? t('Open: {attempts} attempts', {
                        attempts: openAmounts.commissions[item.name],
                      })
                    : tab === 'reforge'
                      ? t('{quantity} hidden potential', {
                          quantity: item.hiddenPotential ?? 0,
                        })
                      : undefined
              }
            />
          )),
        ];
      })
    ) : (
      <Typography
        sx={{
          color: "#c7b58a",
          m: 2,
          gridColumn: "1 / -1"
        }}>
        {tab === 'materialRequest'
          ? t('No discovered requestable materials.')
          : tab === 'commissionCrafting'
            ? t('You do not know any recipes the sect can commission.')
            : t('No item in your inventory has hidden potential.')}
      </Typography>
    );
  const hasRequiredMaterials = selectedMaterialCosts.every((cost) => {
    const owned = findMatchingItem({ ...cost.item, stacks: cost.quantity }, inventoryItems);
    return Boolean(owned && owned.stacks >= cost.quantity);
  });
  useEffect(() => {
    if (!selectedMaterial) setMaterialName(availableMaterials[0]?.name ?? '');
  }, [availableMaterials, selectedMaterial]);

  useEffect(() => {
    if (!selectedRecipe) setRecipeName(availableRecipes[0]?.name ?? '');
  }, [availableRecipes, selectedRecipe]);

  useEffect(() => {
    if (reforgeKey && !selectedReforge) setReforgeKey('');
  }, [reforgeKey, selectedReforge]);

  const cost =
    tab === 'materialRequest' && selectedMaterial
      ? getMaterialRequestCost(selectedMaterial, quantity, playerRealm)
      : tab === 'commissionCrafting' && selectedRecipe
        ? getCommissionCraftingCost(selectedRecipe, attempts)
        : tab === 'reforge' && selectedReforge
          ? getReforgeServiceCost(selectedReforge)
          : 0;

  const requestedAt = { year, month, day };
  const previewId = `sect-service-${(sect.nextServiceSequence ?? 0).toString().padStart(5, '0')}`;
  const previewOrder =
    tab === 'materialRequest' && selectedMaterial
      ? makeMaterialRequestService(previewId, requestedAt, selectedMaterial.name, quantity, cost)
      : tab === 'commissionCrafting' && selectedRecipe
        ? makeCommissionCraftingService(previewId, requestedAt, selectedRecipe, attempts, cost)
        : tab === 'reforge' && selectedReforge
          ? makeReforgeService(previewId, requestedAt, selectedReforge, cost, [])
          : undefined;
  const estimatedDelivery = previewOrder
    ? estimateSectServiceDelivery(sect, requestedAt, previewOrder)
    : undefined;
  const available = isSectServiceAvailable(sectRank, tab);
  const canSubmit =
    available &&
    cost > 0 &&
    favour >= cost &&
    hasRequiredMaterials &&
    (tab !== 'materialRequest' || Boolean(selectedMaterial)) &&
    (tab !== 'commissionCrafting' || Boolean(selectedRecipe)) &&
    (tab !== 'reforge' || Boolean(selectedReforge));

  const submit = () => {
    if (!canSubmit || !previewOrder) return;
    let placed = false;
    let displayItem: Item | undefined;
    let label = '';
    let openTotal: number | undefined;
    if (tab === 'materialRequest' && selectedMaterial) {
      placed = dispatch(requestSectMaterial(selectedMaterial.name, quantity));
      displayItem = selectedMaterial;
      label = t(selectedMaterial.displayName ?? selectedMaterial.name);
      openTotal = (openAmounts.materials[selectedMaterial.name] ?? 0) + quantity;
    } else if (tab === 'commissionCrafting' && selectedRecipe) {
      placed = dispatch(commissionSectCrafting(selectedRecipe.name, attempts));
      displayItem = getRecipeDisplayItem(selectedRecipe);
      label = t(selectedRecipe.name.replace(' Recipe', ''));
      openTotal = (openAmounts.commissions[selectedRecipe.name] ?? 0) + attempts;
    } else if (tab === 'reforge' && selectedReforge) {
      placed = dispatch(requestSectReforge(selectedReforge));
      displayItem = selectedReforge;
      label = t(selectedReforge.displayName ?? selectedReforge.name);
    }
    if (placed && displayItem) {
      playSfx('Confirm');
      setPlacedOrder({
        order: previewOrder,
        item: displayItem,
        label,
        delivery: estimatedDelivery
          ? formatServiceDeliveryEstimate(estimatedDelivery, { year, month })
          : t('Awaiting an available disciple'),
        openTotal,
      });
    }
  };

  if (!available) {
    return (
      <Typography sx={{
        color: "#c7b58a"
      }}>{t('This service unlocks at a higher sect rank.')}</Typography>
    );
  }

  const selectionContent =
    tab === 'materialRequest' ? (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%"
        }}>
        <Box
          sx={{
            width: 108,
            height: 108,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed rgba(212, 175, 55, 0.55)',
            borderRadius: 1,
            background: 'rgba(0, 0, 0, 0.28)',
          }}
        >
          {selectedMaterial ? (
            <ItemComponent item={{ ...selectedMaterial, stacks: 0 }} equipped={false} size="94px" />
          ) : (
            <Inventory2 sx={{ fontSize: 54, color: 'rgba(212, 175, 55, 0.45)' }} />
          )}
        </Box>
        <Typography
          sx={{
            mt: 1,
            textAlign: "center",
            fontWeight: 700,
            color: "#fff0bc",
            lineHeight: 1.2
          }}>
          {selectedMaterial
            ? t(selectedMaterial.displayName ?? selectedMaterial.name)
            : t('Choose a material')}
        </Typography>
        {selectedMaterial && (
          <Typography
            variant="body2"
            sx={{
              mt: 0.5,
              textAlign: "center",
              color: "#e7c96d",
              fontWeight: 700
            }}>
            {t('Open requests: {quantity} units', {
              quantity: openAmounts.materials[selectedMaterial.name] ?? 0,
            })}
          </Typography>
        )}
        {selectedMaterial && (
          <Typography
            variant="body2"
            sx={{
              mt: 0.25,
              textAlign: 'center',
              color: '#c7b58a',
            }}
          >
            {t('Owned: {quantity} units', { quantity: ownedMaterialQuantity })}
          </Typography>
        )}
        <Box sx={{
          mt: 1
        }}>
          <ServiceCounter
            label={t('Quantity')}
            value={quantity}
            minimum={1}
            maximum={1000}
            onChange={setQuantity}
          />
        </Box>
        {selectedMaterial?.name === enhancementDust.name && (
          <Typography
            variant="body2"
            sx={{
              mt: 1,
              textAlign: 'center',
              color: '#c7b58a',
            }}
          >
            {t('Current unit rate: {favour} Sect Favour', {
              favour: (cost / quantity).toLocaleString(undefined, { maximumFractionDigits: 2 }),
            })}
          </Typography>
        )}
      </Box>
    ) : tab === 'commissionCrafting' ? (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%"
        }}>
        <Box
          sx={{
            width: 108,
            height: 108,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed rgba(212, 175, 55, 0.55)',
            borderRadius: 1,
            background: 'rgba(0, 0, 0, 0.28)',
          }}
        >
          {selectedRecipe ? (
            <ItemComponent
              item={{ ...getRecipeDisplayItem(selectedRecipe), stacks: 0 }}
              equipped={false}
              size="94px"
            />
          ) : (
            <Build sx={{ fontSize: 54, color: 'rgba(212, 175, 55, 0.45)' }} />
          )}
        </Box>
        <Typography
          sx={{
            mt: 1,
            textAlign: "center",
            fontWeight: 700,
            color: "#fff0bc",
            lineHeight: 1.2
          }}>
          {selectedRecipe ? t(selectedRecipe.name.replace(' Recipe', '')) : t('Choose a recipe')}
        </Typography>
        {selectedRecipe && (
          <Typography
            variant="body2"
            sx={{
              mt: 0.5,
              textAlign: "center",
              color: "#e7c96d",
              fontWeight: 700
            }}>
            {t('Open commissions: {attempts} attempts', {
              attempts: openAmounts.commissions[selectedRecipe.name] ?? 0,
            })}
          </Typography>
        )}
        <Box sx={{
          mt: 1
        }}>
          <ServiceCounter
            label={t('Attempts')}
            value={attempts}
            minimum={1}
            maximum={20}
            onChange={setAttempts}
          />
        </Box>
      </Box>
    ) : (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%"
        }}>
        <Box
          sx={{
            width: 108,
            height: 108,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed rgba(212, 175, 55, 0.55)',
            borderRadius: 1,
            background: 'rgba(0, 0, 0, 0.28)',
          }}
        >
          {selectedReforge ? (
            <ItemComponent item={{ ...selectedReforge, stacks: 0 }} equipped={false} size="94px" />
          ) : (
            <AutoFixHigh sx={{ fontSize: 54, color: 'rgba(212, 175, 55, 0.45)' }} />
          )}
        </Box>
        <Typography
          sx={{
            mt: 1,
            textAlign: "center",
            fontWeight: 700,
            color: "#fff0bc",
            lineHeight: 1.2
          }}>
          {selectedReforge
            ? t(selectedReforge.displayName ?? selectedReforge.name)
            : t('Choose an item')}
        </Typography>
      </Box>
    );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minWidth: 0,
        flexGrow: 1,
        minHeight: 0
      }}>
      <GameFlowBinding flow={() => defineGameFlow(
        z.discriminatedUnion('action', [
          z.object({ action: z.literal('prepare'), item: z.string(), count: z.number().int().min(1).max(1000).default(1) }).strict(),
          z.object({ action: z.literal('submit'), maxFavour: z.number().nonnegative() }).strict(),
        ]),
        {
          name: 'sect_service_order',
          description: 'Prepare a complete service order by item and quantity, then inspect its cost and delivery estimate and submit with a favour ceiling. Uses the normal order queue and validation.',
          priority: 0,
          state: { service: tab, materialName, quantity, recipeName, attempts, reforgeKey, cost, favour, canSubmit, estimatedDelivery },
          options: tab === 'materialRequest' ? availableMaterials.map(item => ({ id: item.name, name: item.name })) : tab === 'commissionCrafting' ? availableRecipes.map(item => ({ id: item.name, name: item.name })) : availableReforgeItems.map(item => ({ id: getItemKey(item), name: item.name })),
          plan(input) {
            if (input.action === 'submit') {
              if (!canSubmit || cost > input.maxFavour) throw new Error('Order unavailable, missing materials or favour ceiling exceeded.');
              return { summary: { cost, estimatedDelivery }, commit: submit };
            }
            if (tab === 'materialRequest') {
              if (!availableMaterials.some(item => item.name === input.item)) throw new Error('Material unavailable.');
              return { summary: input, commit: () => { setMaterialName(input.item); setQuantity(input.count); } };
            }
            if (tab === 'commissionCrafting') {
              if (input.count > 20 || !availableRecipes.some(item => item.name === input.item)) throw new Error('Recipe unavailable or attempt limit exceeded.');
              return { summary: input, commit: () => { setRecipeName(input.item); setAttempts(input.count); } };
            }
            if (input.count !== 1 || !availableReforgeItems.some(item => getItemKey(item) === input.item)) throw new Error('Choose one available reforge item.');
            return { summary: input, commit: () => setReforgeKey(input.item) };
          },
        },
      )} />
      <Box
        sx={{
          display: "grid",
          width: "100%",
          minWidth: 0,
          flexGrow: 1,
          minHeight: 0,
          gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(260px, 280px)' },
          gap: 1.5,
          alignItems: "stretch"
        }}>
        <Box
          sx={{
            p: 1,
            minWidth: 0,
            minHeight: 0,
            height: '100%',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            border: '1px solid rgba(168, 137, 80, 0.55)',
            borderRadius: 1,
            background: 'rgba(9, 7, 5, 0.58)',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: "#f4e4bc",
              fontWeight: 700,
              mb: 0.75
            }}>
            {tab === 'materialRequest'
              ? t('Available materials')
              : tab === 'commissionCrafting'
                ? t('Recipe catalogue')
                : t('Items with hidden potential')}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              alignItems: 'stretch',
              alignContent: 'start',
              justifyItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              p: 1,
            }}
            style={{
              marginRight: inlineStyleTheme.spacing(-1.5),
            }}
          >
            {pickerContent}
            {!hasLockedGroups && (sectRank === 'outerDisciple' || sectRank === 'innerDisciple') && (
              <Typography
                variant="body1"
                sx={{
                  color: "#e7c96d",
                  gridColumn: "1 / -1",
                  textAlign: "center",
                  py: 1
                }}>
                {t('Higher realms require a higher sect rank. {rank} unlocks the next realms.', {
                  rank: sectRankName(
                    sectRank === 'outerDisciple' ? 'innerDisciple' : 'coreDisciple',
                  ),
                })}
              </Typography>
            )}
          </Box>
        </Box>
        <Box
          sx={{
            width: '100%',
            minWidth: 0,
            minHeight: 0,
            height: '100%',
            boxSizing: 'border-box',
            p: 1.25,
            display: 'flex',
            flexDirection: 'column',
            border: '1px solid rgba(168, 137, 80, 0.55)',
            borderRadius: 1,
            background: 'linear-gradient(180deg, rgba(38, 27, 16, 0.7), rgba(10, 8, 6, 0.9))',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: "#f4e4bc",
              fontWeight: 700,
              mb: 0.75
            }}>
            {serviceTitle(tab)}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "center"
            }}>
            {selectionContent}
            {(tab === 'commissionCrafting' || tab === 'reforge') && (
              <ServiceCostList
                costs={selectedMaterialCosts}
                player={player}
                breakthrough={breakthrough}
              />
            )}
          </Box>
          <Box sx={{
            flexShrink: 0
          }}>
            <Divider sx={{ borderColor: 'rgba(168, 137, 80, 0.45)', my: 1.5 }} />
            {previewOrder && (
              <Box sx={{
                mb: 1
              }}>
                <Typography variant="body2" sx={{
                  color: "#c7b58a"
                }}>
                  {t('Estimated delivery')}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: "#e7c96d",
                    fontWeight: 700
                  }}>
                  {estimatedDelivery
                    ? formatServiceDeliveryEstimate(estimatedDelivery, {
                        year,
                        month,
                      })
                    : t('Awaiting an available disciple')}
                </Typography>
              </Box>
            )}
            <Typography
              variant="overline"
              sx={{
                color: "#c7b58a",
                textTransform: "uppercase",
                letterSpacing: "0.08em"
              }}>
              {t('Favour cost')}
            </Typography>
            <Typography
              variant="h5"
              sx={{
                color: "#f2ce6b",
                fontWeight: 700,
                lineHeight: 1.1
              }}>
              {cost.toLocaleString()}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#c7b58a",
                mb: 1
              }}>
              {t('Available: {favour}', { favour: favour.toLocaleString() })}
            </Typography>
            <GameButton
              fancyBorder
              disabled={!canSubmit}
              onClick={submit}
              sx={{ width: '100%', py: 0.8 }}
            >
              {t('Request')}
            </GameButton>
          </Box>
        </Box>
      </Box>
      {placedOrder && (
        <GameDialog
          id="sect-service-order-placed"
          title={t('Order Placed')}
          width="sm"
          height="45vh"
          showBackdrop
          closeSfx="DialogClose"
          onClose={() => setPlacedOrder(undefined)}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.5,
              flexGrow: 1,
              minHeight: 0,
              textAlign: "center"
            }}>
            <ItemComponent item={{ ...placedOrder.item, stacks: 0 }} equipped={false} size="76px" />
            <Typography
              variant="h6"
              sx={{
                color: "#fff0bc",
                fontWeight: 700
              }}>
              {placedOrder.label}
            </Typography>
            <Typography variant="body1" sx={{
              color: "#f4e4bc"
            }}>
              {placedOrder.order.kind === 'materialRequest'
                ? t('{quantity} requested', {
                    quantity: placedOrder.order.requestedQuantity,
                  })
                : placedOrder.order.kind === 'commissionCrafting'
                  ? t('{attempts} crafting attempts requested', {
                      attempts: placedOrder.order.attempts,
                    })
                  : t('Reforge requested')}
            </Typography>
            {placedOrder.openTotal !== undefined && (
              <Typography variant="body1" sx={{
                color: "#e7c96d"
              }}>
                {placedOrder.order.kind === 'materialRequest'
                  ? t('{quantity} units in open orders', {
                      quantity: placedOrder.openTotal,
                    })
                  : t('{attempts} attempts in open orders', {
                      attempts: placedOrder.openTotal,
                    })}
              </Typography>
            )}
            <Typography variant="body1" sx={{
              color: "#c7b58a"
            }}>
              {t('Estimated delivery: {delivery}', {
                delivery: placedOrder.delivery,
              })}
            </Typography>
            <Typography variant="body1" sx={{
              color: "#c7b58a"
            }}>
              {t('Favour spent: {cost}', {
                cost: placedOrder.order.cost.toLocaleString(),
              })}
            </Typography>
            <GameButton
              onClick={() => {
                setPlacedOrder(undefined);
                playSfx('DialogClose');
              }}
              sx={{ mt: 1 }}
            >
              {t('Done')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};

export const CurrentOrdersPanel: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const [collectedOrders, setCollectedOrders] = useState<SectServiceOrder[]>([]);
  const sect = useSelector((root: RootState) => root.sect);
  const serviceHistory = sect.serviceHistory;
  const year = useSelector((root: RootState) => root.calendar.year);
  const month = useSelector((root: RootState) => root.calendar.month);
  const orders = useSelector(selectSectServices);
  const readyOrders = useSelector(selectReadySectServices);
  const activeOrders = orders.filter((order) => order.status !== 'collected');
  const collectedOrder = collectedOrders.length === 1 ? collectedOrders[0] : undefined;
  const collectedItems = groupedCollectionItems(
    collectedOrders.flatMap(getSectServiceCollectionItems),
  );

  useEffect(() => {
    dispatch(resumeFailedSectMaterialRequests());
  }, [dispatch]);

  const collect = (order: SectServiceOrder) => {
    if (dispatch(collectSectService(order.id))) {
      playSfx('TakeItem');
      setCollectedOrders([order]);
    }
  };

  const collectAll = () => {
    const collected: SectServiceOrder[] = [];
    for (const order of readyOrders) {
      if (dispatch(collectSectService(order.id))) collected.push(order);
    }
    if (collected.length > 0) {
      playSfx('TakeItem');
      setCollectedOrders(collected);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        p: 1.5,
        flexGrow: 1,
        minHeight: 0,
        overflow: "auto"
      }}>
      <Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            gap: 2,
            flexWrap: "wrap"
          }}>
          <Box>
            <Typography variant="h6" sx={{
              color: "#f4e4bc"
            }}>
              {t('Current Orders')}
            </Typography>
            <Typography variant="body1" sx={{
              color: "#c7b58a"
            }}>
              {t('Follow every commission from assignment through delivery.')}
            </Typography>
          </Box>
          {readyOrders.length > 0 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 0.5
              }}>
              <Typography variant="body2" sx={{
                color: "#d8bd76"
              }}>
                {t('{count} ready to collect', { count: readyOrders.length })}
              </Typography>
              <GameButton onClick={collectAll}>{t('Collect All')}</GameButton>
            </Box>
          )}
        </Box>
        {activeOrders.length === 0 ? (
          <Typography
            sx={{
              color: "#c7b58a",
              mt: 2
            }}>
            {t('No outstanding orders.')}
          </Typography>
        ) : (
          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                sm: 'repeat(auto-fill, minmax(270px, 1fr))',
              },

              gap: 1.25,
              mt: 1.5
            }}>
            {activeOrders.map((order) => (
              <Box
                key={order.id}
                style={{
                  borderLeft: `4px solid ${serviceOrderAppearance[order.kind].accent}`,
                  background: serviceOrderAppearance[order.kind].background,
                }}
                sx={{
                  minWidth: 0,
                  p: 1.25,
                  border: "1px solid rgba(168, 137, 80, 0.5)",
                  borderRadius: 1
                }}>
                <Box
                  style={{
                    color: serviceOrderAppearance[order.kind].accent,
                  }}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.75,
                    mb: 0.75
                  }}>
                  {serviceTabIcon(order.kind)}
                  <Typography variant="body2" sx={{
                    fontWeight: 700
                  }}>
                    {serviceTitle(order.kind)}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    minWidth: 0
                  }}>
                  <Box sx={{
                    flexShrink: 0
                  }}>
                    <ItemComponent
                      item={{ ...orderDisplayItem(order), stacks: 0 }}
                      equipped={false}
                      size="64px"
                    />
                  </Box>
                  <Box sx={{
                    minWidth: 0
                  }}>
                    <Typography
                      variant="body1"
                      sx={{
                        color: "#f4e4bc",
                        fontWeight: 700,
                        lineHeight: 1.2,
                        overflowWrap: 'anywhere'
                      }}>
                      {orderCardTitle(order)}
                    </Typography>
                    {orderCardAmount(order) && (
                      <Typography
                        variant="body2"
                        style={{
                          color: serviceOrderAppearance[order.kind].accent,
                        }}
                        sx={{
                          fontWeight: 700,
                          mt: 0.25
                        }}>
                        {orderCardAmount(order)}
                      </Typography>
                    )}
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#c7b58a",
                        mt: 0.5
                      }}>
                      {getServiceProgressLabel(order, { year, month })}
                      {order.assignedDiscipleName ? ` · ${order.assignedDiscipleName}` : ''}
                    </Typography>
                    {order.status === 'active' &&
                      !order.resolvesAt &&
                      (() => {
                        const estimate = estimateSectServiceDelivery(sect, { year, month }, order);
                        return estimate ? (
                          <Typography
                            variant="body2"
                            sx={{
                              color: "#e7c96d",
                              mt: 0.5
                            }}>
                            {t('Estimated delivery: {delivery}', {
                              delivery: formatServiceDeliveryEstimate(estimate, { year, month }),
                            })}
                          </Typography>
                        ) : null;
                      })()}
                  </Box>
                </Box>
                {order.status === 'ready' && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 0.75,
                      mt: 1
                    }}>
                    <Typography
                      variant="body1"
                      sx={{
                        color: "#d8bd76",
                        width: "100%",
                        fontSize: { xs: '1rem', lg: '1.125rem' },
                        overflowWrap: 'anywhere'
                      }}>
                      {orderOutcome(order)}
                    </Typography>
                    <GameButton
                      onClick={() => collect(order)}
                      sx={{ width: '9rem', fontSize: '1rem', py: 0.25, whiteSpace: 'normal' }}
                    >
                      {t('Collect')}
                    </GameButton>
                  </Box>
                )}
              </Box>
            ))}
          </Box>
        )}
      </Box>
      <Divider sx={{ borderColor: '#795f36' }} />
      <Box>
        <Typography variant="h6" sx={{
          color: "#f4e4bc"
        }}>
          {t('Sect Service History')}
        </Typography>
        <Box
          sx={{
            mt: 1,
            display: "flex",
            flexDirection: "column",
            gap: 0.75
          }}>
          {!serviceHistory?.length ? (
            <Typography
              sx={{
                textAlign: "center",
                color: "#c7b58a",
                py: 4
              }}>
              {t('No sect service history has been recorded yet.')}
            </Typography>
          ) : (
            [...serviceHistory]
              .reverse()
              .map((entry) => (
                <ServiceHistoryRow
                  key={entry.id}
                  entry={entry}
                  order={orders.find((order) => order.id === entry.serviceId)}
                />
              ))
          )}
        </Box>
      </Box>
      {collectedOrders.length > 0 && (
        <GameDialog
          id="sect-service-collected"
          title={collectedOrder ? t('Service Collected') : t('Services Collected')}
          width="sm"
          height="45vh"
          showBackdrop
          closeSfx="DialogClose"
          onClose={() => setCollectedOrders([])}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flexGrow: 1,
              minHeight: 0,
              gap: 1.5,
              py: 1
            }}>
            {collectedOrder ? (
              <>
                <Box
                  style={{
                    color: serviceOrderAppearance[collectedOrder.kind].accent,
                  }}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 0.75
                  }}>
                  {serviceTabIcon(collectedOrder.kind)}
                  <Typography variant="body1" sx={{
                    fontWeight: 700
                  }}>
                    {serviceTitle(collectedOrder.kind)}
                  </Typography>
                </Box>
                {(collectedOrder.kind === 'commissionCrafting' || collectedItems.length === 0) && (
                  <Typography
                    variant="h6"
                    sx={{
                      color: "#fff0bc",
                      fontWeight: 700,
                      textAlign: "center",
                      overflowWrap: 'anywhere'
                    }}>
                    {orderCardTitle(collectedOrder)}
                  </Typography>
                )}
              </>
            ) : null}
            <Typography
              variant="body1"
              sx={{
                color: "#d8bd76",
                textAlign: "center"
              }}>
              {collectedOrder
                ? collectedOrderSummary(collectedOrder)
                : t('{count} service results collected.', {
                    count: collectedOrders.length,
                  })}
            </Typography>
            {collectedItems.length === 0 ? (
              <Typography
                variant="body1"
                sx={{
                  color: "#c7b58a",
                  textAlign: "center"
                }}>
                {t('No items were delivered.')}
              </Typography>
            ) : (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 190px))",
                  alignContent: "start",
                  justifyContent: "center",
                  width: "100%",
                  gap: 1,
                  minHeight: 0,
                  overflowY: 'auto'
                }}>
                {collectedItems.map(({ key, item, quantity }) => (
                  <Box
                    key={key}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 0.5,
                      p: 1,
                      textAlign: "center",
                      border: "1px solid rgba(168, 137, 80, 0.5)",
                      borderRadius: 1,
                      background: 'rgba(12, 9, 7, 0.7)'
                    }}>
                    <ItemComponent item={{ ...item, stacks: 0 }} equipped={false} size="76px" />
                    <Typography
                      variant="body1"
                      sx={{
                        color: "#f4e4bc",
                        fontWeight: 700,
                        overflowWrap: 'anywhere'
                      }}>
                      {t(item.displayName ?? item.name)}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: "#e7c96d",
                        fontWeight: 700
                      }}>
                      ×{quantity}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                flexShrink: 0
              }}>
              <GameButton
                onClick={() => {
                  setCollectedOrders([]);
                  playSfx('DialogClose');
                }}
              >
                {t('Done')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};

export const SectFavourServices: React.FC = () => {
  const playSfx = usePlaySfx();
  const favour = useSelector((root: RootState) => root.inventory.favour);
  const [tab, setTab] = useState<ServiceTab>('materialRequest');
  const contentRef = useRef<HTMLDivElement>(null);
  useGameFlow(contentRef, () => choiceFlow('sect_service', tab, serviceTabs.map(service => ({ id: service, label: serviceTitle(service), select: () => setTab(service) }))));


  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, left: 0 });
  }, [tab]);

  return (
    <Box
      ref={contentRef}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
        px: 1.5,
        pb: 1.5,
        flexGrow: 1,
        minHeight: 0,
        minWidth: 0,
        width: "100%",
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          minWidth: 0
        }}>
        <ScrollableTabs
          controllerButtons="triggers"
          value={tab}
          onChange={(_event, value: ServiceTab) => {
            setTab(value);
            playSfx('ChangeTab');
          }}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ flex: 1, minWidth: 0, minHeight: 44 }}
        >
          {serviceTabs.map((service) => (
            <Tab
              key={service}
              value={service}
              icon={serviceTabIcon(service)}
              iconPosition="start"
              label={serviceTitle(service)}
              sx={{ minHeight: 44, fontWeight: 700 }}
            />
          ))}
        </ScrollableTabs>
        <Box
          sx={{
            textAlign: "right",
            flexShrink: 0
          }}>
          <Typography
            variant="overline"
            sx={{
              color: "#c7b58a",
              textTransform: "uppercase",
              letterSpacing: "0.08em"
            }}>
            {t('Available favour')}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: "#f2ce6b",
              fontWeight: 700
            }}>
            {favour.toLocaleString()}
          </Typography>
        </Box>
      </Box>
      <ServiceForm tab={tab} />
    </Box>
  );
};
