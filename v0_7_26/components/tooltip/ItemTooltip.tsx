import { craftingAttunementGem } from '../../data/items/attunementGems';
import { AttunementSection } from './AttunementSection';
import { Box, Typography } from '@mui/material';
import { BattleTreasureTooltip } from './BattleTreasureTooltip';
import React, { ReactNode, useContext } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { CombatEntity, CraftingEntity } from '../../types/entity';
import {
  Item,
  itemKindToName,
  RecipeItem,
  ClothingItem,
  TalismanItem,
  ArtefactItem,
  CauldronItem,
  FlameItem,
  MountItem,
} from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import {
  deriveRecipeDifficulty,
  applyRecipeIngredientsHook,
} from '../../util/deriveRecipeDifficulty';
import { ArtefactTooltip } from './ArtefactTooltip';
import { ClothingTooltip } from './ClothingTooltip';
import { CondensationArtTooltip } from './CondensationArtTooltip';
import { CraftingActionItemTooltip } from './CraftingActionItemTooltip';
import { CraftingEquipmentTooltip } from './CraftingEquipmentTooltip';
import { ElixirTooltip } from './ElixirTooltip';
import { EnchantmentItemTooltip } from './EnchantmentItemTooltip';
import { FruitTooltip } from './FruitTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { MountTooltip } from './MountTooltip';
import { MysticalKeyTooltip } from './MysticalKeyTooltip';
import { PillTooltip } from './PillTooltip';
import { PillarShardTooltip } from './PillarShardTooltip';
import { TalismanTooltip } from './TalismanTooltip';
import { TechniqueCrystalTooltip } from './TechniqueCrystalTooltip';
import { TechniqueItemTooltip } from './TechniqueItemTooltip';
import { TechniqueShardTooltip } from './TechniqueShardTooltip';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { BlueprintTooltip } from './BlueprintTooltip';
import { QiDensityFormationTooltip } from './QiDensityFormationTooltip';
import { ConcoctionTooltip } from './ConcoctionTooltip';
import { defaultProgressState, defaultRecipeStats } from './defaultCraftingState';
import { t } from '../../util/translation';
import { formatNumber } from '../../util/formatNumber';
import { CombatConsumableTooltip } from './CombatConsumableTooltip';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { CraftingReagentTooltip } from './CraftingReagentTooltip';
import { useGameFlags } from '../hooks/useGameFlags';
import { isItemInEquipmentLoadout } from '../../util/isItemInEquipmentLoadout';
import { DeviceTooltip } from './DeviceTooltip';
import { OreExtractorTooltip } from './OreExtractorTooltip';
import { ManualTooltip } from './ManualTooltip';
import { LifeEssenceTooltip } from './LifeEssenceTooltip';
import { PillarPatternTooltip } from './PillarPatternTooltip';
import { getRecipeDisplayItem } from '../../util/recipeDisplayItem';
import { isUnidentifiedRelic } from '../../util/relics';
import { LocalMapTooltip } from './LocalMapTooltip';
import type { ItemTooltipProps } from '../../types/components';

export const ItemTooltip: React.FC<ItemTooltipProps> = ({
  item,
  equipped,
  entity,
  craftingEntity,
  player,
  isAux,
  alreadyCreated = new Set<string>(),
  compareItem,
  isOwned = true,
}) => {
  const keystate = useContext(KeyStateContext);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  if (!keystate.keyDown.Control) {
    equipped = undefined; // Don't show equipped state if Ctrl is not pressed
  }
  // An explicit compareItem (e.g. the base item in the reforge screen) always drives the diff;
  // otherwise fall back to comparing against the equipped item while Ctrl is held.
  const otherItem = compareItem ?? equipped;

  const inLoadout = player ? isItemInEquipmentLoadout(item, player.storedEquipmentLoadouts) : false;

  if (isUnidentifiedRelic(item)) {
    return <GameTooltipBox isAux={isAux}>
      <ItemHeaderComponent item={item} />
      <Typography>{t('Identify this relic to reveal its equipment and attunements.')}</Typography>
    </GameTooltipBox>;
  }
  if (item.attunementGem) {
    return (
      <GameTooltipBox isAux={isAux}>
        <ItemHeaderComponent item={item} />
        <Typography>
          {item.name === craftingAttunementGem.name
            ? t('Apply to a cauldron or flame to replace its attunements. Consumed on use.')
            : t('Apply to clothing, a talisman, an artefact, or a mount to replace its attunements. Consumed on use.')}
        </Typography>
        <AttunementSection
          attunements={item.attunements}
          item={item}
          player={player}
          previewEquippedAttunements
        />
      </GameTooltipBox>
    );
  }
  if (item.kind === 'clothing') {
    return (
      <ClothingTooltip
        clothing={item}
        player={player}
        otherItem={otherItem as ClothingItem | undefined}
        entity={entity!}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
        inLoadout={inLoadout}
      />
    );
  } else if (item.kind === 'talisman') {
    return (
      <TalismanTooltip
        talisman={item}
        player={player}
        entity={entity!}
        otherItem={otherItem as TalismanItem | undefined}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
        inLoadout={inLoadout}
      />
    );
  } else if (item.kind === 'pill') {
    return (
      <PillTooltip
        pill={item}
        entity={entity!}
        craftingEntity={craftingEntity!}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
      />
    );
  } else if (item.kind === 'artefact') {
    return (
      <ArtefactTooltip
        artefact={item}
        player={player}
        otherItem={otherItem as ArtefactItem | undefined}
        entity={entity!}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
        inLoadout={inLoadout}
      />
    );
  } else if (item.kind === 'cauldron' || item.kind === 'flame') {
    return (
      <CraftingEquipmentTooltip
        crafting={item}
        player={player}
        combatEntity={entity}
        otherItem={otherItem as CauldronItem | FlameItem | undefined}
        isAux={isAux}
        entity={craftingEntity!}
        alreadyCreated={alreadyCreated}
        recipe={defaultRecipeStats}
        progressState={defaultProgressState}
        inLoadout={inLoadout}
      />
    );
  } else if (item.kind === 'fruit') {
    return <FruitTooltip fruit={item} player={player} isAux={isAux} />;
  } else if (item.kind === 'recipe') {
    return (
      <RecipeTooltip
        item={item}
        entity={entity}
        craftingEntity={craftingEntity}
        alreadyCreated={alreadyCreated}
      />
    );
  } else if (item.kind === 'mount') {
    return (
      <MountTooltip
        item={item}
        player={player}
        otherItem={otherItem as MountItem | undefined}
        isAux={isAux}
        inLoadout={inLoadout}
        entity={entity}
        alreadyCreated={alreadyCreated}
      />
    );
  } else if (item.kind === 'elixir') {
    return (
      <ElixirTooltip
        item={item}
        player={player}
        breakthrough={breakthrough}
        isAux={isAux}
      />
    );
  } else if (item.kind === 'technique' && item.subKind === 'crystal') {
    return <TechniqueCrystalTooltip item={item} player={player!} />;
  } else if (item.kind === 'technique' && item.subKind === 'shard') {
    return <TechniqueShardTooltip item={item} />;
  } else if (item.kind === 'technique' && item.subKind === 'technique') {
    return <TechniqueItemTooltip item={item} entity={entity!} />;
  } else if (item.kind === 'action') {
    return <CraftingActionItemTooltip item={item} entity={craftingEntity!} />;
  } else if (item.kind === 'technique' && item.subKind === 'enhance') {
    return (
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <ItemHeaderComponent item={item} />
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('Technique Enhancement')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
    );
  } else if (item.kind === 'enchantment') {
    return <EnchantmentItemTooltip item={item} alreadyCreated={alreadyCreated} entity={entity!} />;
  } else if (item.kind === 'condensation_art') {
    return (
      <CondensationArtTooltip
        item={item}
        entity={entity!}
        craftingEntity={craftingEntity!}
        isAux={isAux}
      />
    );
  } else if (item.kind === 'formation') {
    if (item.subkind === 'qiDensity') {
      return (
        <QiDensityFormationTooltip
          item={item}
          equipped={undefined}
          entity={entity!}
          alreadyCreated={alreadyCreated}
        />
      );
    }
  } else if (item.kind === 'mystical_key') {
    return (
      <MysticalKeyTooltip
        item={item}
        entity={entity!}
        alreadyCreated={alreadyCreated}
        isAux={isAux}
      />
    );
  } else if (item.kind === 'pillar_shard') {
    return <PillarShardTooltip item={item} isAux={isAux} />;
  } else if (item.kind === 'pillar_pattern') {
    return <PillarPatternTooltip item={item} isAux={isAux} isOwned={isOwned} />;
  } else if (item.kind === 'blueprint') {
    return (
      <BlueprintTooltip
        blueprint={item}
        entity={entity!}
        craftingEntity={craftingEntity!}
        alreadyCreated={alreadyCreated}
        isAux={isAux}
      />
    );
  } else if (item.kind === 'manual') {
    return (
      <ManualTooltip manual={item} player={player} entity={entity} isAux={isAux} breakthrough={breakthrough} />
    );
  } else if (item.kind === 'concoction') {
    return (
      <ConcoctionTooltip
        concoction={item}
        entity={entity!}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
      />
    );
  } else if (item.kind === 'consumable') {
    return (
      <CombatConsumableTooltip
        consumable={item}
        entity={entity!}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
      />
    );
  } else if (item.kind === 'treasure' && item.isCollectible) {
    return (
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {item.realm !== 'any' && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Typography>
                {t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}
              </Typography>
            </Box>
          )}
          <ItemHeaderComponent item={item} />
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('Collectible Treasure')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
    );
  } else if (item.kind === 'reagent') {
    return (
      <CraftingReagentTooltip
        item={item}
        craftingEntity={craftingEntity!}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
      />
    );
  } else if (item.kind === 'battle_treasure') {
    return (
      <BattleTreasureTooltip
        item={item}
        compareItem={otherItem?.kind === 'battle_treasure' ? otherItem : undefined}
        isAux={isAux}
      />
    );
  } else if (item.kind === 'local_map') {
    return <LocalMapTooltip item={item} isAux={isAux} />;
  } else if (item.kind === 'device') {
    return <DeviceTooltip device={item} isAux={isAux} />;
  } else if (item.kind === 'ore_extractor') {
    return <OreExtractorTooltip extractor={item} isAux={isAux} />;
  } else if (item.kind === 'life_essence') {
    return (
      <LifeEssenceTooltip
        item={item}
        entity={entity!}
        isAux={isAux}
        alreadyCreated={alreadyCreated}
      />
    );
  }

  return (
    <GameTooltipBox isAux={isAux}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {item.realm !== 'any' && (
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
          </Box>
        )}
        <ItemHeaderComponent item={item} />
        {item.kind === 'misc' && item.combine && (
          <TooltipLine>
            {parseTooltipLine(
              t('Combine <num>{amount}</num> to make <num>{quantity}</num> <name>{name}</name>.', {
                amount: item.combine.amount,
                quantity: item.combine.result.stacks ?? 1,
                name: t(item.combine.result.name),
              }),
            )}
          </TooltipLine>
        )}
        <Box
          sx={{
            display: 'flex',
            mt: 1,
          }}
        >
          <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              ml: 1,
            }}
          >
            {t(itemKindToName[item.kind], {}, 'itemKind')}
          </Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};

interface RecipeTooltipProps {
  item: RecipeItem;
  entity: CombatEntity | undefined;
  craftingEntity: CraftingEntity | undefined;
  alreadyCreated?: Set<string>;
}

function RecipeTooltip({
  item,
  entity,
  craftingEntity,
  alreadyCreated = new Set<string>(),
}: RecipeTooltipProps) {
  const { flags: gameFlags } = useGameFlags();
  const children: ReactNode[] = [];
  const pushAuxTooltip = (tooltipItem: Item) => (
    <ItemTooltip
      item={tooltipItem}
      equipped={undefined}
      entity={entity}
      craftingEntity={craftingEntity}
      isAux={true}
      player={undefined}
      alreadyCreated={alreadyCreated}
    />
  );

  children.push(pushAuxTooltip(getRecipeDisplayItem(item)));

  // Apply onModifyRecipeIngredients hook to allow mods to modify recipe ingredients
  const modifiedItem = applyRecipeIngredientsHook(item, gameFlags);
  const recipeStats = deriveRecipeDifficulty(modifiedItem, gameFlags);

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
          </Box>
          <ItemHeaderComponent item={item} />

          <TooltipLine
            sx={{
              mt: 3,
            }}
          >
            {parseTooltipLine(
              t('Complexity: <num>{value}</num>', { value: formatNumber(recipeStats.completion) }),
            )}
          </TooltipLine>

          <TooltipLine
            sx={{
              mt: 3,
            }}
          >
            {t('Ingredients')}:
          </TooltipLine>
          {modifiedItem.ingredients.map((e, i) => (
            <TooltipLine
              key={i}
              sx={{
                ml: 2,
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(
                t('{name} <num>x{qty}</num>', {
                  name: e.item.displayName ?? e.item.name,
                  qty: e.quantity,
                }),
              )}
            </TooltipLine>
          ))}

          <TooltipLine
            sx={{
              mt: 3,
            }}
          >
            {t('Produces')}:
          </TooltipLine>
          <TooltipLine
            sx={{
              ml: 2,
            }}
          >
            {parseTooltipLine(
              t('Normal: {name} (x<num>{stacks}</num>)', {
                name: item.baseItem.displayName ?? item.baseItem.name,
                stacks: item.baseItem.stacks,
              }),
            )}
          </TooltipLine>
          <TooltipLine
            sx={{
              ml: 2,
            }}
          >
            {parseTooltipLine(
              t('Perfect: {name} (x<num>{stacks}</num>)', {
                name: item.perfectItem.displayName ?? item.perfectItem.name,
                stacks: item.perfectItem.stacks,
              }),
            )}
          </TooltipLine>
          {item.sublimeItem && (
            <TooltipLine
              sx={{
                ml: 2,
              }}
            >
              {parseTooltipLine(
                t('Sublime: {name} (x<num>{stacks}</num>)', {
                  name: item.sublimeItem.displayName ?? item.sublimeItem.name,
                  stacks: item.sublimeItem.stacks,
                }),
              )}
            </TooltipLine>
          )}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('Recipe', undefined, 'itemKind')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {children}
    </>
  );
}
