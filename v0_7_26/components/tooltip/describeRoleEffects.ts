import { getRoleEffectiveness } from '../../screens/expedition/getRoleEffectiveness';
import { vitalSurgeBuffs } from '../../data/expedition/healerRestBuff';
import { MemberRole } from '../../types/expedition';
import { t } from '../../util/translation';

export const describeRoleEffects = (member: MemberRole): string => {
  switch (member.role) {
    case 'fighter':
      return t(
        'Reduce boss and challenge health by <num>{amount}</num> on combat start <muted>(Stackable)</muted>',
        {
          amount: getRoleEffectiveness(member) + '%',
        },
      );
    case 'healer':
      return t(
        'When resting, grants <buf>{buffName}</buf> for <num>{months}</num> [[{months} | 1 : month | months]] <muted>(stronger at higher tiers, +2 months per extra healer of this tier)</muted>',
        {
          buffName: t(vitalSurgeBuffs[member.rarity].name),
          months: 6,
        },
      );
    case 'archaeologist':
      return t('Increase number of found items by <num>{amount}</num> <muted>(Stackable)</muted>', {
        amount: getRoleEffectiveness(member),
      });
    case 'qiflow':
      return t(
        'Increase the duration of blessings by <num>{amount}</num> and reduce the duration of curses by <num>{amount}</num> <muted>(Stackable)</muted>',
        {
          amount: getRoleEffectiveness(member) + '%',
        },
      );
    case 'stabilizer':
      return t(
        'Reduces the negative effects of spatial destabilization by <num>{amount}</num> <muted>(Stackable)</muted>',
        {
          amount: getRoleEffectiveness(member) + '%',
        },
      );
    case 'surveyor':
      return t(
        'Decreases the chance of an ambush and the time spent travelling between tiles by <num>{amount}</num> <muted>(Stackable)</muted>',
        {
          amount: getRoleEffectiveness(member) + '%',
        },
      );
  }
};
