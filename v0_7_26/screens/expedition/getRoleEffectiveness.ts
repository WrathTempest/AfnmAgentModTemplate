import { rarities } from '../../types';
import { MemberRole } from '../../types/expedition';

export function getRoleEffectiveness(member: MemberRole) {
  switch (member.role) {
    case 'fighter':
      return Math.floor((rarities.indexOf(member.rarity) + 1) * 10);
    case 'archaeologist':
      return rarities.indexOf(member.rarity) + 1;
    case 'healer':
      return Math.floor((rarities.indexOf(member.rarity) + 1) * 10);
    case 'qiflow':
      return Math.floor((rarities.indexOf(member.rarity) + 1) * 10);
    case 'stabilizer':
      return Math.floor((rarities.indexOf(member.rarity) + 1) * 15);
    case 'surveyor':
      return Math.floor((rarities.indexOf(member.rarity) + 1) * 10);
  }
}
