import React from 'react';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { CraftingTechniqueTooltip } from '../../components/tooltip/CraftingTechniqueTooltip';
import {
  defaultRecipeStats,
  defaultProgressState,
} from '../../components/tooltip/defaultCraftingState';
import { DestinyTooltip } from '../../components/tooltip/DestinyTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { AuctionAbilityTooltip } from '../../components/tooltip/AuctionAbilityTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { destiniesMap } from '../../data/destinies/destinies';
import { questMap } from '../../data/quests/quests';
import { techniqueMap } from '../../data/techniques/techniques';
import { auctionAbilityMap } from '../../data/auction/abilities/auctionAbilities';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import useEventData from './useEventData';
import type { HistoryItem } from '../../types/reduxState';
import { ManualTooltip } from '../../components/tooltip/ManualTooltip';
import { manualsMap } from '../../data/manuals/manuals';
import { unknownItem } from '../../data/items/unknownItem';
import { t } from '../../util/translation';
import type { Item, ItemDesc } from '../../types/item';
import { itemMap } from '../../data/items/items';
import type { ReactNode } from 'react';

interface EventTooltipWrapperProps {
  children: React.ReactElement;
  historyItem: HistoryItem;
}

const getComparisonItems = (historyItem: HistoryItem, items: Item[]): Item[] => {
  if (historyItem.compareItems?.length) {
    return historyItem.compareItems
      .map((desc) => getFullItem(desc))
      .filter((item) => item !== unknownItem);
  }

  // Older saves recorded only the new item for replaceItem history. The event
  // line still contains both item names, so recover the previous base item for
  // those saves and keep the comparison available after importing them.
  const itemNames = [...t(historyItem.text).matchAll(/<itm>(.*?)<\/itm>/g)].map((match) =>
    match[1].trim(),
  );
  if (itemNames.length !== 2) return [];

  const targetName = itemNames[1];
  const previousName = itemNames[0];
  const targetMatches = (item: Item, name: string): boolean =>
    item.name === name || t(item.displayName ?? item.name) === name;
  if (!items.some((item) => targetMatches(item, targetName))) return [];

  const previousItem = Object.values(itemMap).find(
    (item) => item.kind === items[0]?.kind && targetMatches(item, previousName),
  );
  if (!previousItem) return [];

  const previousDesc: ItemDesc = { name: previousItem.name };
  return [getFullItem(previousDesc)];
};

const getNodeText = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (!React.isValidElement<{ children?: ReactNode }>(node)) return '';

  return getNodeText(node.props.children);
};

const EventTooltipWrapper: React.FC<EventTooltipWrapperProps> = ({ children, historyItem }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const { player, breakthrough } = useEventData();

  if (!historyItem) {
    return children;
  }

  if (historyItem.buff) {
    return (
      <GameTooltip
        provider={() => (
          <BuffTooltip
            buff={historyItem.buff!}
            entity={getPlayerCombatEntity()}
          />
        )}
      >
        {children}
      </GameTooltip>
    );
  } else if (historyItem.destiny) {
    const destiny = destiniesMap[historyItem.destiny];
    return (
      <GameTooltip
        provider={() => (
          <DestinyTooltip destiny={destiny} player={player} breakthrough={breakthrough} />
        )}
      >
        {children}
      </GameTooltip>
    );
  } else if (historyItem.quest) {
    const quest = questMap[historyItem.quest];
    return (
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <TooltipLine>{quest?.description ? t(quest.description) : ''}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        {children}
      </GameTooltip>
    );
  } else if (historyItem.craftingTechnique) {
    const craftingTechnique = craftingTechniqueMap[historyItem.craftingTechnique];
    return (
      <GameTooltip
        provider={() => (
          <CraftingTechniqueTooltip
            technique={craftingTechnique}
            entity={getPlayerCraftingEntity()}
            recipe={defaultRecipeStats}
            progressState={defaultProgressState}
          />
        )}
      >
        {children}
      </GameTooltip>
    );
  } else if (historyItem.technique) {
    const technique = techniqueMap[historyItem.technique];
    return (
      <GameTooltip
        provider={() => (
          <TechniqueTooltip
            technique={technique}
            opponent={undefined}
            entity={getPlayerCombatEntity()}
          />
        )}
      >
        {children}
      </GameTooltip>
    );
  } else if (historyItem.auctionAbility) {
    const auctionAbility = auctionAbilityMap[historyItem.auctionAbility];
    return (
      <GameTooltip
        provider={() => (
          <AuctionAbilityTooltip
            ability={auctionAbility}
            player={player}
            breakthrough={breakthrough}
          />
        )}
      >
        {children}
      </GameTooltip>
    );
  } else if (historyItem.manual) {
    const manual = manualsMap[historyItem.manual];
    return (
      <GameTooltip
        provider={() => (
          <ManualTooltip manual={manual} player={player} breakthrough={breakthrough} />
        )}
      >
        {children}
      </GameTooltip>
    );
  } else if (historyItem.items && historyItem.items.length > 0) {
    const fullItems = historyItem.items
      .map((desc) => getFullItem(desc))
      .filter((item) => item !== unknownItem);
    const comparisonItems = getComparisonItems(historyItem, fullItems);
    if (fullItems.length > 0) {
      const combatEntity = getPlayerCombatEntity();
      const craftingEntity = getPlayerCraftingEntity();
      const wrapItemNames = (node: ReactNode): ReactNode => {
        if (
          !React.isValidElement<{ children?: ReactNode; className?: string }>(node)
        ) {
          return node;
        }

        const props = node.props;
        if (props.className?.split(/\s+/).includes('tooltip-item')) {
          const itemName = getNodeText(props.children).trim();
          const item = fullItems.find(
            (candidate) =>
              candidate.name === itemName ||
              t(candidate.displayName ?? candidate.name).replaceAll('_', ' ') === itemName,
          );
          if (item) {
            const compareItem = comparisonItems.find((previous) => previous.kind === item.kind);
            return (
              <GameTooltip
                key={node.key ?? item.name}
                provider={() => (
                  <>
                    <ItemTooltip
                      item={item}
                      equipped={undefined}
                      entity={combatEntity}
                      craftingEntity={craftingEntity}
                      player={player}
                      compareItem={compareItem}
                    />
                    {compareItem && (
                      <ItemTooltip
                        item={compareItem}
                        equipped={undefined}
                        entity={combatEntity}
                        craftingEntity={craftingEntity}
                        player={player}
                        isAux
                      />
                    )}
                  </>
                )}
              >
                {node}
              </GameTooltip>
            );
          }
        }

        if (props.children === undefined) return node;
        return React.cloneElement(
          node,
          undefined,
          React.Children.map(props.children, wrapItemNames),
        );
      };

      return wrapItemNames(children) ?? children;
    }
  }

  return children;
};

export default EventTooltipWrapper;
