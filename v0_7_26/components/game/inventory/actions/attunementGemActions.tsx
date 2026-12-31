import type { ItemActionHandler } from '../itemAction';
import { hasApplicableAttunementGem } from '../../../../util/attunementGems';
import { t } from '../../../../util/translation';
import { AttunementGemDialog } from '../dialogs/AttunementGemDialog';

export const handleAttunementGemActions: ItemActionHandler = ({
  item,
  setResult,
  setClicked,
}) => {
  if (!item.attunementGem) return { groups: [] };
  return {
    groups: [
      {
        id: 'attunement-gem',
        buttons: [
          {
            label: t('Apply attunement gem'),
            onClick: () => {
              setClicked(false);
              setResult(<AttunementGemDialog gem={item} onClose={() => setResult(undefined)} />);
            },
          },
        ],
      },
    ],
  };
};

export const handleEquipmentGemActions: ItemActionHandler = ({
  inventory,
  item,
  setResult,
  setClicked,
}) => {
  if (!hasApplicableAttunementGem(item, inventory.items)) return { groups: [] };
  return {
    groups: [
      {
        id: 'equipment-gem',
        buttons: [
          {
            label: t('Apply attunement gem'),
            onClick: () => {
              setClicked(false);
              setResult(
                <AttunementGemDialog equipment={item} onClose={() => setResult(undefined)} />,
              );
            },
          },
        ],
      },
    ],
  };
};
