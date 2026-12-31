import { Character } from '../../types/character';
import { celadonFlameBrewersName } from '../locations/locationNames';

// Art prompt: 1man, solo male character, only one person, mature xianxia flame keeper, natural adult proportions, lean weathered build, bronze skin, long greying hair beneath a deep blue hood, lined face, quiet watchful expression, relaxed idle pose with one palm cradling a small controlled ember, layered smoke-blue and rust-orange ritual robes, cream inner sleeves, copper clasps, fire-pattern sash, wrapped sandals
import image from '../../assets/npc/flameKeeper.png';
import flameKeeperExaminingPose from '../../assets/npc/flameKeeper-examining.png';
import flameKeeperOfferingPose from '../../assets/npc/flameKeeper-offering.png';
import flameKeeperPointingPose from '../../assets/npc/flameKeeper-pointing.png';
import flameKeeperSmilingPose from '../../assets/npc/flameKeeper-smiling.png';
import flameKeeperStartledPose from '../../assets/npc/flameKeeper-startled.png';
import flameKeeperThoughtfulPose from '../../assets/npc/flameKeeper-thoughtful.png';
import flameKeeperWearyPose from '../../assets/npc/flameKeeper-weary.png';
import flameKeeperWorriedPose from '../../assets/npc/flameKeeper-worried.png';
import portrait from '../../assets/npc/flameKeeperPortrait.png';

export const flameKeeper: Character = {
  gender: 'male',
  name: 'Flame Keeper',
  allegiance: celadonFlameBrewersName,
  bio: '',
  condition: '0',
  definitions: [],
  portrait,
  image,
  poses: {
    examining: flameKeeperExaminingPose,
    offering: flameKeeperOfferingPose,
    pointing: flameKeeperPointingPose,
    smiling: flameKeeperSmilingPose,
    startled: flameKeeperStartledPose,
    thoughtful: flameKeeperThoughtfulPose,
    weary: flameKeeperWearyPose,
    worried: flameKeeperWorriedPose,
  },
};
