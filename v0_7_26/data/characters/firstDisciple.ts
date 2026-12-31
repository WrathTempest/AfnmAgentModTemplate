import { Character } from '../../types';

// Art prompt: 1man, solo male character, only one person, mature xianxia first disciple, natural adult proportions, tall lean build, light-medium skin, very long black hair secured with an antique gold hair clasp, severe calm face, authoritative idle pose with hands relaxed beside him, layered umber and antique-gold ceremonial robes, black-brown inner garment, circular sect medallion, broad sleeves, long split panels, dark brown cloth boots
import image from '../../assets/npc/firstDisciple.png';
import firstDiscipleAngryPose from '../../assets/npc/firstDisciple-angry.png';
import firstDiscipleBowingPose from '../../assets/npc/firstDisciple-bowing.png';
import firstDisciplePointingPose from '../../assets/npc/firstDisciple-pointing.png';
import firstDiscipleSmilingPose from '../../assets/npc/firstDisciple-smiling.png';
import firstDiscipleSternPose from '../../assets/npc/firstDisciple-stern.png';
import firstDiscipleWorriedPose from '../../assets/npc/firstDisciple-worried.png';
import portrait from '../../assets/npc/firstDisciplePortrait.png';

export const firstDisciple: Character = {
  gender: 'male',
  name: 'First Disciple',
  allegiance: undefined,
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'soulAscension',
      realmProgress: 'Late',
      stats: [],
      locations: [],
      encounters: [],
    },
  ],
  portrait: portrait,
  image: image,
  poses: {
    angry: firstDiscipleAngryPose,
    bowing: firstDiscipleBowingPose,
    pointing: firstDisciplePointingPose,
    smiling: firstDiscipleSmilingPose,
    stern: firstDiscipleSternPose,
    worried: firstDiscipleWorriedPose,
  },
};

export const youngFirstDisciple: Character = {
  ...firstDisciple,
  name: 'Young First Disciple',
  displayName: firstDisciple.name,
  definitions: [],
};
