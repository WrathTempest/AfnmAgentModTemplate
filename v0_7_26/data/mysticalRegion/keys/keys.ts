import { MysticalKeyItem } from '../../../types/item';
import { ancientRelicKeys } from './ancientRelicKeys';
import { attunementKeys } from './attunementKeys';
import { chaoxiKeys } from './chaoxiKey';
import { corruptKeys } from './corruptKey';
import { decreeKey } from './decreeKey';
import { destructionKeys } from './destructionCycleKey';
import { directiveKeys } from './directiveKey';
import { edictKeys } from './edictKey';
import { fireWaterCycleKey } from './fireWaterCycleKey';
import { fiveColourKey, fiveColourVKey } from './fiveColourKey';
import { gangtieKeys } from './gangtieKey';
import { huoKeys } from './huoKey';
import { jinKeys } from './jinKey';
import { linKeys } from './linKey';
import { mandateKey } from './mandateKey';
import { muKeys } from './muKey';
import { protectionKeys } from './protectionCycleKey';
import { riZhuKeys } from './riZhuKey';
import { shuiKeys } from './shuiKey';
import { tuKeys } from './tuKey';
import { voidKeys } from './voidKey';

export const mysticalRegionKeys: MysticalKeyItem[] = [
  ...jinKeys,
  ...huoKeys,
  ...tuKeys,
  ...muKeys,
  ...shuiKeys,
  ...corruptKeys,
  ...voidKeys,
  ...chaoxiKeys,
  ...gangtieKeys,
  ...riZhuKeys,
  fiveColourKey,
  fiveColourVKey,
  ...linKeys,
  fireWaterCycleKey,
  ...destructionKeys,
  ...protectionKeys,
  ...ancientRelicKeys,
  decreeKey,
  mandateKey,
  ...attunementKeys,
  ...edictKeys,
  ...directiveKeys,
];
