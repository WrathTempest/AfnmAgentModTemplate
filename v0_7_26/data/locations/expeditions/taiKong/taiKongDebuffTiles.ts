import { Buff } from '../../../../types';
import { DebuffTile } from '../../../../types/expedition';
import {
  activeVolcanoZoneName,
  burningPlainsName,
  scorchedEarthName,
} from './taiKongLocations/taiKongLocationNames';

import restrictiveFlamesIcon from '../../../../assets/techniques/buffs/RestrictiveFlames.png';
import ashenCoatingIcon from '../../../../assets/techniques/buffs/ashenCoating.png';
import chaoticIcon from '../../../../assets/techniques/buffs/ChaoticInternalFlames.png';

import scorchedEarthIcon from '../../../../assets/expedition/scorchedEarthIcon.png';
import activeVolcanoIcon from '../../../../assets/expedition/activeVolcanoIcon.png';
import burningPlainsIcon from '../../../../assets/expedition/burningPlainsIcon.png';

import scorchedEarthBG from '../../../../assets/expedition/backgrounds/scorchedEarthBG.png';
import activeVolcanoBG from '../../../../assets/expedition/backgrounds/activeVolcanoBG.png';
import burningPlainsBG from '../../../../assets/expedition/backgrounds/burningPlainsBG.png';

const restrictiveFlames: Buff = {
  name: 'Restrictive Flames',
  icon: restrictiveFlamesIcon,
  canStack: true,
  stats: {
    dr: {
      value: -5,
      stat: undefined,
    },
    weakness: {
      value: 20,
      stat: undefined,
    },
    maxbarrier: {
      value: -0.15,
      stat: 'maxbarrier',
    },
  },
  onRoundEffects: [],
  stacks: 1,
  stacksAreDays: true,
};

const ashenCoating: Buff = {
  name: 'Ashen Coating',
  icon: ashenCoatingIcon,
  canStack: true,
  stats: {
    resistance: {
      value: -15,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'cleanseToxicity',
      amount: {
        value: -15,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  stacksAreDays: true,
};

const chaoticInternalFlame: Buff = {
  name: 'Chaotic Internal Flames',
  icon: chaoticIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.25,
      stat: 'power',
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'power',
      },
      damageType: 'true',
    },
  ],
  stacks: 1,
  stacksAreDays: true,
};

export const restrictiveDebuff: DebuffTile = {
  kind: 'debuff',
  name: scorchedEarthName,
  icon: scorchedEarthIcon,
  bg: scorchedEarthBG,
  description:
    'A region of low hanging fog that obscures all. Moments of clarity reveal a scorched black earth and naut else.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `A long day of wandering brings you to the edge of a fog drenched landscape. Even at the edge, you feel an eerie chill. A few steps in and you can no longer see here nor there. Where you can see the land beneath the fog, you spy blackened and scorched earth, dry, without pity for your growing weariness.`,
    },
    {
      kind: 'text',
      text: `Going around would take too long. You settle into forward motion, stepping through the blackened land. It\'s slow and annoying, and you find yourself tiring faster than expected. By the time the fog begins to tighten at your waist, you realize your mistake. The fog itself is sapping your energy.`,
    },
    {
      kind: 'text',
      text: `You draw in a breath and try to push the fog away with a surge of qi, but it proves ineffective. Try as you might, the fog sticks to your body with an unnatural will, robbing you of strength and leaving the flow of your qi stunted.`,
    },
    {
      kind: 'text',
      text: `By the time you make it to the other side of the dry, scorched lands, the fog has all but wrapped itself around your frame. Reciting your decision that this is still the faster route is all you can do as you look to make camp for the evening. When you wake on the morrow, the fog is still there, lingering on your body.`,
    },
    {
      kind: 'createBuff',
      buff: restrictiveFlames,
      amount: '240',
      debuff: true,
      persistBeyondEvent: true,
    },
  ],
};

export const ashenDebuff: DebuffTile = {
  kind: 'debuff',
  name: activeVolcanoZoneName,
  icon: activeVolcanoIcon,
  bg: activeVolcanoBG,
  description:
    'A volcanic region that has countless minor eruptions daily. While magma is not much of a concern, the ash is prolific and everywhere.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `Cresting the next rise, you spot a landscape painted black and grey. It stretches from one end of the horizon to the other, with no end in sight. You spot pools and rivers of cooling magma. Steeling yourself for the journey, you set out.`,
    },
    {
      kind: 'text',
      text: `The ground shakes for several moments. Plumes of smoke rise skyward, blotting out the horizon. Ash crunches beneath your feet. The hellish landscape rebukes your every effort. Even the air you breathe is toxic. Shallow breaths are all you can manage, forcing you to slow your pace.`,
    },
    {
      kind: 'text',
      text: `Each step grows ever more laboured. As you reach the far side of this barren, volcanic wasteland, you wonder how long it will take for the ash and soot to clear from your lungs. The toxicity of the land lingers within your qi, circulated with each breath. It will take some time to purge it, and medicine won\'t be as effective.`,
    },
    {
      kind: 'createBuff',
      buff: ashenCoating,
      amount: '240',
      debuff: true,
      persistBeyondEvent: true,
    },
  ],
};

export const chaoticDebuff: DebuffTile = {
  kind: 'debuff',
  name: burningPlainsName,
  icon: burningPlainsIcon,
  bg: burningPlainsBG,
  description:
    'An expanse of burning plains. Flames constantly alight and extinguish throughout, and the heat is intense. The path is dangerous with flare ups being a constant worry.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `Heat. That is the first sensation, before even laying eyes on this smouldering land. Everything radiates it like a furnace. The rocks burn flesh, the air scalds the mouth. The dirt is a bed of charcoal. Every step causes a cascade of embers to rise into the air.`,
    },
    {
      kind: 'text',
      text: `One step after another, the primordial essence fills your body, flaring with power. Your qi begins to flow with ease, each step lighter than the last, and yet your body slowly begins to heat up.`,
    },
    {
      kind: 'text',
      text: `You leave this place feeling equal parts invigorated and tormented. Sharp pangs that threaten to tear flesh as the power that has sunk into your bones tries to burn itself a way out. Only a shallow breathing technique can spare you the worst of it. At least the strength will be useful in a fight, if the pain doesn\'t get to you first.`,
    },
    {
      kind: 'createBuff',
      buff: chaoticInternalFlame,
      amount: '240',
      debuff: true,
      persistBeyondEvent: true,
    },
  ],
};

export const taiKongDebuffTiles: DebuffTile[] = [restrictiveDebuff, ashenDebuff, chaoticDebuff];
