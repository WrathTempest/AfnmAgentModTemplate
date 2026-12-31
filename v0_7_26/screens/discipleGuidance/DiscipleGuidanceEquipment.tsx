import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { equipmentFlow } from '../../mcp/equipmentFlow';
import { useMemo } from 'react';
import { EquipmentComponent } from '../../components/game/EquipmentComponent';
import { itemsMatch } from '../../util/itemMatching';
import type { Item, ItemKind } from '../../types/item';
import type { SectDisciple } from '../../types/sect';
import { makeGuidanceBreakthrough, makeGuidanceFighter } from './guidanceData';

type GuidanceProfile = NonNullable<SectDisciple['guidance']>;

export const DiscipleGuidanceEquipment = ({
  disciple,
  guidance,
  onChange,
}: {
  disciple: SectDisciple;
  guidance: GuidanceProfile;
  onChange: (guidance: GuidanceProfile) => void;
}) => {
  const player = useMemo(() => makeGuidanceFighter(disciple, guidance), [disciple, guidance]);
  const breakthrough = useMemo(
    () => makeGuidanceBreakthrough(disciple, guidance),
    [disciple, guidance],
  );
  const equip = (kind: ItemKind, index: number, item: Item | undefined) => {
    const desc = item ? guidance.equipmentPool?.find((entry) => itemsMatch(entry, item)) : undefined;
    const equipment = guidance.equipment;
    if ((item && !desc) || !equipment) return;
    const next = { ...equipment };
    if (kind === 'clothing' || kind === 'mount') next[kind] = desc;
    else if (kind === 'talisman' || kind === 'artefact') {
      const key = kind === 'talisman' ? 'talismans' : 'artefacts';
      next[key] = [...equipment[key]];
      if (desc) next[key][Math.min(index, next[key].length)] = desc;
      else next[key].splice(index, 1);
    } else return;
    onChange({ ...guidance, equipment: next });
  };
  return (
    <>
      <GameFlowBinding
        flow={() =>
          equipmentFlow({
            player,
            inventory: (guidance.equipmentPool ?? []).map((item) => ({
              ...item,
              stacks: item.stacks ?? 1,
            })),
            reusablePool: true,
            combatOnly: true,
            commit: (_name, equipment) => {
              onChange({
                ...guidance,
                equipment: {
                  clothing: equipment.clothing,
                  mount: equipment.mount,
                  talismans: equipment.talismans.filter(
                    (item): item is NonNullable<typeof item> => !!item,
                  ),
                  artefacts: equipment.artefacts.filter(
                    (item): item is NonNullable<typeof item> => !!item,
                  ),
                },
              });
            },
          })
        }
      />
      <EquipmentComponent
        editor={{ player, breakthrough, items: guidance.equipmentPool ?? [], onChange: equip }}
      />
    </>
  );
};
