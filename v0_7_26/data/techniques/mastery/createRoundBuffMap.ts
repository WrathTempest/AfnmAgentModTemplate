import { TechniqueMastery, TechniqueMasteryRarityMap } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { Rarity } from '../../../types/rarity';
import { tr } from '../../../util/translation';

const buildChanceBuff = (
  buff: Buff,
  percentage: number,
  effectKind: 'buffSelf' | 'buffTarget' = 'buffSelf',
): TechniqueMastery => {
  if (percentage > 100) {
    return {
      tooltip: tr(
        'Gain <num>1</num> stack of <name>{buff_name}</name>, and <num>{calculated_value}%</num> chance to gain another.',
        { buff_name: buff.name, calculated_value: percentage - 100 },
      ),
      kind: 'effect',
      effects: [
        {
          kind: effectKind,
          buff: buff,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: effectKind,
          condition: {
            kind: 'chance',
            percentage: percentage - 100,
          },
          buff: buff,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    };
  } else if (percentage === 100) {
    return {
      kind: 'effect',
      effects: [
        {
          kind: effectKind,
          buff: buff,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    };
  } else {
    return {
      kind: 'effect',
      effects: [
        {
          kind: effectKind,
          condition: {
            kind: 'chance',
            percentage,
          },
          buff: buff,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    };
  }
};

export const createRoundBuffMap = (
  buff: Buff,
  rarity: Rarity,
  chanceStep: number,
  effectKind: 'buffSelf' | 'buffTarget' = 'buffSelf',
): TechniqueMasteryRarityMap => {
  return {
    rarity: rarity,
    mundane: buildChanceBuff(buff, chanceStep, effectKind),
    qitouched: buildChanceBuff(buff, chanceStep * 2, effectKind),
    empowered: buildChanceBuff(buff, chanceStep * 3, effectKind),
    resplendent: buildChanceBuff(buff, chanceStep * 4, effectKind),
    incandescent: buildChanceBuff(buff, chanceStep * 5, effectKind),
    transcendent: buildChanceBuff(buff, chanceStep * 6, effectKind),
  };
};
