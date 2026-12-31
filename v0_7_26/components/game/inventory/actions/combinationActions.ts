import { addMetric } from '../../../../util/playerMetrics';
import { batchEditInventory } from '../../../../store/slices/inventorySlice';
import { itemsMatch } from '../../../../util/itemMatching';
import { t } from '../../../../util/translation';
import type { ItemActionHandler } from '../itemAction';

export const handleCombinationActions: ItemActionHandler = ({
  item,
  inventory,
  dispatch,
  setClicked,
  playSfx,
  usageRestricted,
}) => {
  if (item.kind !== 'misc' || !item.combine) return { groups: [] };
  const { amount, result } = item.combine;
  const held = inventory.items.find((entry) => itemsMatch(entry, item));
  return {
    groups: [
      {
        id: 'combine',
        buttons: [
          {
            key: 'combine',
            label: t('Combine {amount}', { amount }),
            subtitle: t('{name} x{amount}', { name: t(result.name), amount: result.stacks ?? 1 }),
            disabled: usageRestricted || (held?.stacks ?? 0) < amount,
            onClick: () => {
              dispatch((innerDispatch, getState) => {
                const current = getState().inventory.items.find((entry) => itemsMatch(entry, item));
                if (usageRestricted || !current || current.stacks < amount) return;
                innerDispatch(
                  batchEditInventory({
                    removeItems: [{ ...current, stacks: amount }],
                    addItems: [{ ...result, stacks: result.stacks ?? 1 }],
                  }),
                );
                addMetric('itemsCombinedInto/' + result.name, result.stacks ?? 1);
                addMetric('ingredientsCombined/' + current.name, amount);
                playSfx('Select');
                setClicked(false);
              });
            },
          },
        ],
      },
    ],
  };
};
