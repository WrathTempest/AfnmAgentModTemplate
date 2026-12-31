import { BossTile, ChallengeTile, CombatTile } from '../../../../types/expedition';
import { eschewingViceGem } from '../../../items/pillarShards/pc/absorbers/expedition/eschewingViceGem';
import { immortalityShadeShard } from '../../../items/pillarShards/pc/absorbers/expedition/immortalityShadeShard';
import { inscriptionMasteryGem } from '../../../items/pillarShards/pc/absorbers/expedition/inscriptionMasteryGem';
import { pinpointBrutalityGem } from '../../../items/pillarShards/pc/absorbers/expedition/pinpointBrutalityGem';
import { sixfoldAttunementShard } from '../../../items/pillarShards/pc/absorbers/expedition/sixfoldAttunementShard';
import { trueVastnessGem } from '../../../items/pillarShards/pc/absorbers/expedition/trueVastnessGem';
import {
  reforgingArrayName,
  echoingCallName,
  foldingCoreQiName,
  formationWorkshopName,
  oozingVitalityName,
  vastQitherName,
} from './taiKongLocations/taiKongLocationNames';
import combatIcon from '../../../../assets/expedition/combat.png';
import bossIcon from '../../../../assets/expedition/boss.png';
import challengeIcon from '../../../../assets/expedition/challenge.png';

import vastnessIcon from '../../../../assets/expedition/vastQither.png';
import echoingIcon from '../../../../assets/expedition/echoingCall.png';
import formationIcon from '../../../../assets/expedition/formationWorkshop.png';
import oozingIcon from '../../../../assets/expedition/oozingVitality.png';
import reforgingIcon from '../../../../assets/expedition/reforgingArray.png';
import iconAsset from '../../../../assets/expedition/foldingCore.png';

import vastBG from '../../../../assets/expedition/backgrounds/vastQitherBG.png';
import foldingBG from '../../../../assets/expedition/backgrounds/foldingCoreBG.png';
import echoingBG from '../../../../assets/expedition/backgrounds/echoingCallBG.png';
import formationBG from '../../../../assets/expedition/backgrounds/formationWorkshopBG.png';
import oozingBG from '../../../../assets/expedition/backgrounds/oozingVitalityBG.png';
import reforgingBG from '../../../../assets/expedition/backgrounds/reforgingArrayBG.png';
import feralHerdBG from '../../../../assets/expedition/backgrounds/feralHerdBG.png';
import abhorrentBG from '../../../../assets/expedition/backgrounds/abhorrentBG.png';
import challengeBG from '../../../../assets/expedition/backgrounds/unmatchedPresenceBG.png';

import {
  feralHerdName,
  stiflingAbhorrentName,
  unmatchedPresenceName,
} from '../universalLocations/universalNames';
import { marbledClaw } from '../../../items/material/claw';
import { orichalcumShard } from '../../../items/material/orichalcumShard';
import { ancientHealingPillMap } from '../../../items/pills/combatPills/healingPill';
import { spiritCoreMap } from '../../../items/material/spiritCore';

export const vastnessCombatTile: CombatTile = {
  kind: 'combat',
  name: vastQitherName,
  icon: vastnessIcon,
  bg: vastBG,
  description: 'An oppressive qi eminates from deep within this mountain range.',
  rarity: 'resplendent',
  modifier: 1.3,
  intro: [
    {
      kind: 'text',
      text: `The energies swirling about this mountain range resonate with your soul so you begin ascending in an attempt to discover what could hold such sway over you.`,
    },
    {
      kind: 'text',
      text: `As you climb to the peak of one of the mountains you feel the intensity increase from the opposite valley. Looking down you see a horde of strange creatures huddled around something. Whatever it is, that's whats been calling you to this location.`,
    },
    {
      kind: 'text',
      text: `After preparing yourself you rush down to clear the valley.`,
    },
  ],
  items: [
    {
      item: { name: trueVastnessGem.name },
      count: 1,
    },
  ],
};

export const sixfoldChallengeTile: ChallengeTile = {
  kind: 'challenge',
  name: foldingCoreQiName,
  icon: iconAsset,
  bg: foldingBG,
  description:
    'The core disciplines of the world are coalescing in a frightening condensation of energy atop this mountain',
  rarity: 'transcendent',
  modifier: 1.5,
  intro: [
    {
      kind: 'text',
      text: `The energy emanating from this mountain is constantly shifting between familiar forms. Cloud centric, to the flowing of Fist, then the sharpness of Weapon.`,
    },
    {
      kind: 'text',
      text: `With each full rotation it finally shifts into a final, unrecognizable form before the cycle begins anew. With each passing cycle the condensed power grows marginally, barely perceptible to your senses.`,
    },
    {
      kind: 'text',
      text: `As you arrive at the peak of the mountain you find a disturbing creature sitting in the center of the cycle. As each energy converts to the next, as the cycle completes it flows into the creature and converts to the unknown energy.`,
    },
    {
      kind: 'text',
      text: `You quickly ready yourself as the beast rises and a beserk and furious look turns to you and rushes forth.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: sixfoldAttunementShard.name },
      count: 1,
    },
  ],
};

export const pinpointBossTile: BossTile = {
  kind: 'boss',
  name: echoingCallName,
  icon: echoingIcon,
  bg: echoingBG,
  description:
    'A foggy and forested landscape, with graves dotted intermittenly. The aura surrounding this area is unnaturally dense and foreboding.',
  rarity: 'incandescent',
  modifier: 1.4,
  intro: [
    {
      kind: 'text',
      text: `The fog surrounding you almost hangs on to you as you pass through it. Each passing gravestone appearing eerily and the trees in the distance leaveless and unnatural.`,
    },
    {
      kind: 'text',
      text: `Suddenly, the fog falls still, unmoving and sticky, before rushing inwards nearly knocking you forward. As you look back up, the fog is being evaporated away by a strange creature standing only five steps away from you.`,
    },
    {
      kind: 'text',
      text: `You quickly jump back and prepare for battle, before the beast rushes at you for disturbing it's rest.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: pinpointBrutalityGem.name },
      count: 1,
    },
  ],
};

export const inscriptionBossTile: BossTile = {
  kind: 'boss',
  name: formationWorkshopName,
  icon: formationIcon,
  bg: formationBG,
  description:
    "Ruins of a craftman's workshop. Tools are scattered about, ones previously used to inscribe delicate and precise formation lines.",
  rarity: 'incandescent',
  modifier: 1.4,
  intro: [
    {
      kind: 'text',
      text: `The crumbled walls and workstations of eons past are barely standing as you walk through the workshop. As you circle one of the final standing walls you come face to face with a strange creature curled over in a corner.`,
    },
    {
      kind: 'text',
      text: `Your approach startles the creature awake, and it roars while standing up and rushing at you.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: inscriptionMasteryGem.name },
      count: 1,
    },
  ],
};

export const immortalityChallengeTile: ChallengeTile = {
  kind: 'challenge',
  name: oozingVitalityName,
  icon: oozingIcon,
  bg: oozingBG,
  description:
    'A deep cave network from which dense vitality infused energy bursts from following a repeating pattern, almost as if breathing.',
  rarity: 'transcendent',
  modifier: 1.5,
  intro: [
    {
      kind: 'text',
      text: `You arrive at the cave mouth and feel the rippling vitality push forcefully out. With careful steps you begin exploring the sprawling cave system tracing the energy to its source.`,
    },
    {
      kind: 'text',
      text: `In the deepest depths you find a cavern with a singular beast resting within. The pressure overflowing from the beast is stifling and pressing down like nothing you've ever felt.`,
    },
    {
      kind: 'text',
      text: `As you notice the creature, it also notices you. It stands and its pressure begins to build even further, and you hurredly prepare yourself.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: immortalityShadeShard.name },
      count: 1,
    },
  ],
};

export const eschewingBossTile: BossTile = {
  kind: 'boss',
  name: reforgingArrayName,
  icon: reforgingIcon,
  bg: reforgingBG,
  description:
    'The building ruins of what appear to be an altar. From the remnants left behind, it seems like some sort of body modification was done here.',
  rarity: 'transcendent',
  modifier: 1.5,
  intro: [
    {
      kind: 'text',
      text: `The ruined courtyard you've stepped into has traces of body modification. Although the specifics are unclear, it seems masters would alter someone's physique as a service.`,
    },
    {
      kind: 'text',
      text: `You wander the attached rooms and halt as you sense an energy signature slowly begin to climb. It seems something has noticed you.`,
    },
    {
      kind: 'text',
      text: `You rush to the source and find a creature seated on one of the altars almost as if a forgotten customer. It begins to rise and you ready yourself for the worst.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: eschewingViceGem.name },
      count: 1,
    },
  ],
};

export const combatTile: CombatTile = {
  kind: 'combat',
  name: feralHerdName,
  icon: combatIcon,
  bg: feralHerdBG,
  description:
    'Grotesque beasts lie ahead and your approach will alert them, so be prepared for a fight.',
  rarity: 'empowered',
  intro: [
    {
      kind: 'text',
      text: `You lay crouched at the crest of a hill. Down below lie a number of beasts idling as if soulless. They seem to only react when a certain level of qi comes within an indeterminate range.`,
    },
    {
      kind: 'text',
      text: `You begin adjusting your condition while watching the herd, before standing and rushing forward to clear the area.`,
    },
  ],
  items: [
    {
      item: { name: marbledClaw.name },
      count: 2,
    },
    {
      item: { name: orichalcumShard.name },
      count: 3,
    },
    {
      item: { name: ancientHealingPillMap.pillarCreation.name },
      count: 5,
    },
  ],
};

export const bossTile: BossTile = {
  kind: 'boss',
  name: stiflingAbhorrentName,
  icon: bossIcon,
  bg: abhorrentBG,
  description:
    'A unstable creature easily detected from afar. The undulations of power radiating from it can be felt from well beyond when it can be seen.',
  rarity: 'resplendent',
  modifier: 1.1,
  intro: [
    {
      kind: 'text',
      text: `You slowly assess your artefacts and equipment. The energy you feel is stifling, but after careful preparation you've come to eliminate this threat.`,
    },
    {
      kind: 'text',
      text: `With your final checks completed, you stand and rush forward to engage the fearsome beast.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: eschewingViceGem.name },
      count: 1,
    },
  ],
};

export const challengeTile: ChallengeTile = {
  kind: 'challenge',
  name: unmatchedPresenceName,
  icon: challengeIcon,
  bg: challengeBG,
  description:
    "Somewhere within this region lies a being that causes your blood to run cold just from feeling it's presence. Whatever is within, you must be prepared.",
  rarity: 'transcendent',
  modifier: 1.2,
  intro: [
    {
      kind: 'text',
      text: `Your time within this space has dragged on and you've come to realize that the energies at work here are not wholly ambient. As you've explored you discovered this specific region contains an overwhelming energy, one that feels both alive and dead.`,
    },
    {
      kind: 'text',
      text: `With each passing month you've become more aware of its presence, not by your choice however. It has slowly and continuously grown stronger and more robust while you've been here, so you have finally sought it out.`,
    },
    {
      kind: 'text',
      text: `Finishing one final assesment of your condition, you stand and charge forth. Whatever lies ahead will decide if you leave with a fortune, or are transported out early.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: immortalityShadeShard.name },
      count: 1,
    },
  ],
};

export const taiKongCombatTiles = [
  vastnessCombatTile,
  sixfoldChallengeTile,
  pinpointBossTile,
  inscriptionBossTile,
  immortalityChallengeTile,
  eschewingBossTile,
  combatTile,
  bossTile,
  challengeTile,
];
