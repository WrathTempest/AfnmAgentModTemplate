import { CombatEntity } from '../../types';
import { formatNumber } from '../../util/formatNumber';
import { CurrentCombatState } from '../../types/combat';
import { createLog } from '../utils';
import { consumeBuff } from './consumeBuff';
import { createBuff } from './createBuff';
import { tr, trTag } from '../../util/translation';
import { secondWindBuff } from '../../util/secondWindBuff';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { markStatSnapshotBoundary } from '../../util/statSnapshotScope';

export const endureDefeat = (
  source: CombatEntity,
  target: CombatEntity,
  combatState: CurrentCombatState,
  parentPath: string,
) => {
  const path = `${parentPath}.endure`;
  if (source.buffs) {
    for (const buff of source.buffs) {
      if (buff.endurePercent) {
        const restored = Math.floor(source.stats.maxhp * buff.endurePercent);
        mutateCombatEntity(source, (e) => {
          e.stats.hp = restored;
        });
        createLog({
          combatState,
          entity: source,
          path,
          message: tr(`{subject}. Health restored to {amount}`, {
            subject: trTag('itm', tr('Enemy endures')),
            amount: `<num>${formatNumber(restored)}</num>`,
          }),
        });
        consumeBuff(buff.name, 1, source, target, true, combatState, false, [], path);
        createBuff(
          // Hoisted into its own module so the fight bake can register the same
          // definition: the bake's walk only reaches buffs an effect references,
          // and this one is constructed at the moment it is applied.
          { ...secondWindBuff, icon: source.image },
          1,
          source,
          target,
          [],
          0,
          combatState,
          true,
          [],
          undefined,
          undefined,
          path,
        );
        // Second Wind grants 100% DR on a newly revived entity, so any
        // subsequent stat read in this technique must see the new buff. The
        // lazy stat memo freezes values within a generation; without this
        // boundary the next hit (e.g. Formation:Blade triggered damage from
        // the same technique) keeps reading the pre-revival dr and bypasses
        // Second Wind's reduction. See issue #10411.
        markStatSnapshotBoundary();
        if (buff.vfxRescue?.length)
          (source.vfxCues ??= []).push({
            technique: {
              name: `${buff.name} rescue`,
              icon: buff.icon,
              type: buff.type ?? 'none',
              vfx: buff.vfxRescue,
              effects: [{ kind: 'heal', amount: { value: 0, stat: undefined } }],
            },
            attack: false,
            outcome: 'rescue',
          });
        return true;
      }
    }
  }
};
