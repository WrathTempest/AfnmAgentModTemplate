import { hammerOrder } from '../battleArts/weapon/puppetWrits/hammerOrder';
import { furnaceCommand } from '../battleArts/weapon/puppetWrits/specials/furnaceCommand';
import { unitedResolve } from '../battleArts/none/utility/unitedResolve';
import { adamantShell } from '../battleArts/weapon/finisher/adamantShell';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../types/character';

// Art prompt: 1spirit, solo male-coded spectral character, only one person, ancient xianxia forgelord soul echo, natural adult proportions, tall floating build, masked face and long pale hair, translucent ivory and muted-gold robes dissolving into violet forge mist, six curved furnace vanes behind the shoulders, calm suspended idle pose with both hands lowered, luminous casting seals, restrained spectral glow
import image from '../../assets/npc/forgelordSpirit.png';
import forgelordSpiritAngryPose from '../../assets/npc/forgelordSpirit-angry.png';
import forgelordSpiritBowingPose from '../../assets/npc/forgelordSpirit-bowing.png';
import forgelordSpiritShoutingPose from '../../assets/npc/forgelordSpirit-shouting.png';
import forgelordSpiritSmilingPose from '../../assets/npc/forgelordSpirit-smiling.png';
import forgelordSpiritWearyPose from '../../assets/npc/forgelordSpirit-weary.png';
import youngForgelordAngryPose from '../../assets/npc/youngForgelord-angry.png';
import youngForgelordLaughingPose from '../../assets/npc/youngForgelord-laughing.png';
import youngForgelordSternPose from '../../assets/npc/youngForgelord-stern.png';
import portrait from '../../assets/npc/forgelordSpiritPortrait.png';
// Art prompt: 1man, 1boy, solo male character, only one person, young adult xianxia forge cultivator, full body, natural adult proportions, tall athletic build, warm tan skin, short tousled black hair, intense amber eyes, guarded determined expression, relaxed idle stance with one hand near a tool belt, layered golden-yellow, ivory, and charcoal smithing robes, bronze shoulder armor, orange heatproof cords, heavy bracer on one arm, split coat, reinforced trousers, wrapped work boots
import imageYoung from '../../assets/npc/youngForgelord.png';
import portraitYoung from '../../assets/npc/YoungForgelordPortrait.png';
import { forgelordName } from './characterNames';
import { echoesOfTheForgeLordStep3Complete } from './piLip/piLipFlags';

export const forgelord: Character = {
  battleLoadout: {
    martial: hammerOrder,
    special: furnaceCommand,
    utility: unitedResolve,
    finisher: adamantShell,
    lifesaving: lastBreath,
  },
  gender: 'male',
  name: forgelordName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'elder',
    rankProgression: 'fixed',
    elderSeat: 4,
    initialStatus: 'absent',
    statusConditions: [
      { condition: `${echoesOfTheForgeLordStep3Complete} > 0`, status: 'dead' },
    ],
  },
  bio: "A master artefact craftsman and weapon arts cultivator, known as the Forgelord. Pi Lip's mentor before he vanished into the Northern Wastes pursuing a breakthrough that destroyed him.",
  condition: '0',
  definitions: [],
  portrait,
  image,
  poses: {
    angry: forgelordSpiritAngryPose,
    bowing: forgelordSpiritBowingPose,
    shouting: forgelordSpiritShoutingPose,
    smiling: forgelordSpiritSmilingPose,
    weary: forgelordSpiritWearyPose,
  },
};

export const forgelordYoung: Character = {
  gender: 'male',
  name: 'Young Forgelord',
  displayName: 'Cultivator',
  allegiance: 'Nine Mountains',
  bio: '',
  condition: '0',
  definitions: [],
  portrait: portraitYoung,
  image: imageYoung,
  poses: {
    angry: youngForgelordAngryPose,
    laughing: youngForgelordLaughingPose,
    stern: youngForgelordSternPose,
  },
};
