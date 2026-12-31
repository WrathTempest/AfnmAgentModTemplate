import { CraftingBuff, CraftingReagentItem, Realm, realms, realmToTier } from '../../../../types';
import { flag } from '../../../../util/flag';
import { getToxicity } from '../../../../util/getToxicity';
import iconAsset from '../../../../assets/item/reagents/rigidWaxReagent.png';
import counterIcon from '../../../../assets/techniques/buffs/WanderingFlame.png';

const heatCounter: CraftingBuff = {
  name: 'Flame Intensity',
  icon: counterIcon,
  canStack: true,
  stats: undefined,
  effects: [],
  stacks: 1,
  displayLocation: 'avatar',
  tooltip: `Used to gauge the intensity of crafting actions.`,
  maxStacks: 5,
};

export const taiKongReagents: CraftingReagentItem[] = realms.map((e) => ({
  toxicity: getToxicity(e, 0.35),
  effects: [
    {
      kind: 'createBuff',
      buff: {
        name: `Rigid Wax Reagent`,
        icon: iconAsset,
        canStack: true,
        statsTooltip: `Qi Cost Reduction: <num>15%</num> plus <num>3%</num> per stack of <name>Flame Intensity</name>, up to <num>30%</num>.`,
        tooltip: `On any action if <name>Flame Intensity</name> is equal to <num>1</num> restore stability by {stability.amount}.<br>On fusion actions gain <num>1</num> stack of <name>Flame Intensity</name>.<br>On refine actions lose <num>1</num> stack of <name>Flame Intensity</name>.<br>When <name>Flame Intensity</name> reaches <num>0</num>, remove this buff.`,
        stats: {
          qiCostReduction: {
            value: 1,
            stat: undefined,
            eqn: `15 + (${flag('Flame Intensity')} * 3)`,
          },
        },
        effects: [
          {
            kind: 'stability',
            amount: {
              value: realms.indexOf(e) * 2,
              stat: undefined,
            },
            condition: {
              kind: 'buff',
              buff: heatCounter,
              mode: 'equal',
              count: 1,
            },
          },
        ],
        onFusion: [
          {
            kind: 'createBuff',
            buff: heatCounter,
            stacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRefine: [
          {
            kind: 'createBuff',
            buff: heatCounter,
            stacks: {
              value: -1,
              stat: undefined,
            },
            condition: {
              kind: 'buff',
              buff: heatCounter,
              mode: 'more',
              count: 1,
            },
          },
          {
            kind: 'negate',
            condition: {
              kind: 'buff',
              buff: heatCounter,
              mode: 'less',
              count: 2,
            },
          },
        ],
        stacks: 1,
        displayLocation: 'none',
      },
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'createBuff',
      buff: heatCounter,
      stacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  kind: 'reagent',
  name: `Rigid Wax Reagent (${realmToTier[e]})`,
  description: `A material of wax like consistency that was used by a forgotten race to fill gaps in the user's control. While stiff, crafts would be less likely to destabilize and fail. Conversely, when heated it melts like wax and becomes reactive, turning into a layer that augments qi fed through it to reduce strain on the user. There are countless records that describe how Linghe was an endlessly diverse continent, with the variety of its inhabitants being too vast to accurately record. Many scholars question what has occurred for the world to have lost so many species in the current era.`,
  tooltip: `Gain <num>1</num> stack of <name>Rigid Wax Reagent</name>.`,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: e,
}));

export const taiKongReagentMap: Record<Realm, CraftingReagentItem> = taiKongReagents.reduce(
  (map, e) => {
    map[e.realm] = e;
    return map;
  },
  {},
) as Record<Realm, CraftingReagentItem>;
