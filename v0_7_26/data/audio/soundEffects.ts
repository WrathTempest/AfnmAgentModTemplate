import { SoundEffectName } from '../../types/audio';
import type { SfxPlaybackOptions } from '../../types/combatAudio';
import { combatHit } from './combat/hit';
import buff from '../../assets/soundEffect/combat/Buff.ogg';
import death from '../../assets/soundEffect/combat/Death.ogg';
import debuff from '../../assets/soundEffect/combat/Debuff.ogg';
import heal from '../../assets/soundEffect/combat/Heal.ogg';
import selectStance from '../../assets/soundEffect/combat/SelectStance.ogg';
import spawnImpact from '../../assets/soundEffect/combat/SpawnImpact.ogg';
import craftingBuff from '../../assets/soundEffect/crafting/Buff.ogg';
import craftFail from '../../assets/soundEffect/crafting/CraftFail.ogg';
import craftSuccess from '../../assets/soundEffect/crafting/CraftSuccess.ogg';
import fuse from '../../assets/soundEffect/crafting/Fuse.ogg';
import perfectCraft from '../../assets/soundEffect/crafting/PerfectCraft.ogg';
import pool from '../../assets/soundEffect/crafting/Pool.ogg';
import refine from '../../assets/soundEffect/crafting/Refine.ogg';
import stabilize from '../../assets/soundEffect/crafting/Stabilize.ogg';
import takeItem from '../../assets/soundEffect/crafting/TakeItem.ogg';
import buySell from '../../assets/soundEffect/BuySell.ogg';
import equip from '../../assets/soundEffect/Equip_2.ogg';
import crystal from '../../assets/soundEffect/UI/Crystal.ogg';
import drink from '../../assets/soundEffect/UI/Drink.ogg';
import eat from '../../assets/soundEffect/UI/Eat.ogg';
import learn from '../../assets/soundEffect/UI/Learn.ogg';
import buildingEnter from '../../assets/soundEffect/UI/BuildingEnter.ogg';
import buildingLeave from '../../assets/soundEffect/UI/BuildingLeave.ogg';
import cancel from '../../assets/soundEffect/UI/Cancel.ogg';
import changeTab from '../../assets/soundEffect/UI/ChangeTab.ogg';
import confirm from '../../assets/soundEffect/UI/Confirm.ogg';
import dialogClose from '../../assets/soundEffect/UI/DialogClose.ogg';
import failed from '../../assets/soundEffect/UI/Failed.ogg';
import healer from '../../assets/soundEffect/UI/Healer.ogg';
import hover from '../../assets/soundEffect/UI/Hover.ogg';
import masteryUnveil from '../../assets/soundEffect/UI/MasteryUnveil.ogg';
import openEquip from '../../assets/soundEffect/UI/OpenEquip.ogg';
import removeItem from '../../assets/soundEffect/UI/RemoveItem.ogg';
import select from '../../assets/soundEffect/UI/Select.ogg';
import selectItem from '../../assets/soundEffect/UI/SelectItem.ogg';
import bottleneckBreakthrough from '../../assets/soundEffect/UI/BottleneckBreakthrough.ogg';
import breakthroughItemRemove from '../../assets/soundEffect/UI/BreakthroughItemRemove.ogg';
import breakthroughItemSet from '../../assets/soundEffect/UI/BreakthroughItemSet.ogg';
import breakthroughLightning from '../../assets/soundEffect/UI/BreakthroughLightning.ogg';
import crystalCrack from '../../assets/soundEffect/UI/CrystalCrack.ogg';
import crystalCrackBg from '../../assets/soundEffect/UI/CrystalCrackBg.ogg';
import crystalCrackOpen from '../../assets/soundEffect/UI/CrystalCrackOpen.ogg';
import destiny from '../../assets/soundEffect/event/Destiny.ogg';
import favour from '../../assets/soundEffect/event/Favour.ogg';
import location from '../../assets/soundEffect/event/Location.ogg';
import money from '../../assets/soundEffect/event/Money.ogg';
import qi from '../../assets/soundEffect/event/Qi.ogg';
import reputation from '../../assets/soundEffect/event/Reputation.ogg';
import speech from '../../assets/soundEffect/event/Speech.ogg';
import text from '../../assets/soundEffect/event/Text.ogg';
import fly from '../../assets/soundEffect/UI/Fly.ogg';
import footstep from '../../assets/soundEffect/UI/Footstep.ogg';
import collect from '../../assets/soundEffect/herbField/Collect.ogg';
import plant from '../../assets/soundEffect/herbField/Plant.ogg';
import unplant from '../../assets/soundEffect/herbField/Unplant.ogg';
import dig from '../../assets/soundEffect/mine/Dig.ogg';
import growlBark from '../../assets/soundEffect/roar/GrowlBark.ogg';
import growlChirp from '../../assets/soundEffect/roar/GrowlChirp.ogg';
import growlDeep from '../../assets/soundEffect/roar/GrowlDeep.ogg';
import growlDrone from '../../assets/soundEffect/roar/GrowlDrone.ogg';
import growlFrog from '../../assets/soundEffect/roar/GrowlFrog.ogg';
import growlGrind from '../../assets/soundEffect/roar/GrowlGrind.ogg';
import growlHigh from '../../assets/soundEffect/roar/GrowlHigh.ogg';
import growlLoud from '../../assets/soundEffect/roar/GrowlLoud.ogg';
import growlMinotaur from '../../assets/soundEffect/roar/GrowlMinotaur.ogg';
import growlRumble from '../../assets/soundEffect/roar/GrowlRumble.ogg';
import growlScreech from '../../assets/soundEffect/roar/GrowlScreech.ogg';
import growlSlow from '../../assets/soundEffect/roar/GrowlSlow.ogg';
import growlSnuffle from '../../assets/soundEffect/roar/GrowlSnuffle.ogg';
import satisfaction from '../../assets/soundEffect/satisfaction.ogg';
import gong from '../../assets/soundEffect/gong.ogg';
import crowdCheer from '../../assets/soundEffect/crowdCheer.ogg';
import walla1 from '../../assets/soundEffect/walla1.ogg';
import walla2 from '../../assets/soundEffect/walla2.ogg';
import walla3 from '../../assets/soundEffect/walla3.ogg';
import walla4 from '../../assets/soundEffect/walla4.ogg';
import walla5 from '../../assets/soundEffect/walla5.ogg';
import walla6 from '../../assets/soundEffect/walla6.ogg';
import cloudAttack from '../../assets/soundEffect/combat/CloudAttack.ogg';
import blossomAttack from '../../assets/soundEffect/combat/BlossomAttack.ogg';
import fistAttack from '../../assets/soundEffect/combat/FistAttack.ogg';
import weaponAttack from '../../assets/soundEffect/combat/WeaponAttack.ogg';
import bloodAttack from '../../assets/soundEffect/combat/BloodAttack.ogg';
import celestialAttack from '../../assets/soundEffect/combat/CelestialAttack.ogg';

interface SoundEffectDesc {
  file: string;
  variants?: string[];
  randomiseRate: boolean;
  volume: number;
  playback?: SfxPlaybackOptions;
}

export const soundEffectMap: Record<SoundEffectName, SoundEffectDesc> = {
  TechniqueFailed: {
    file: failed,
    randomiseRate: true,
    volume: 0.3,
    playback: {
      bus: 'combat',
      group: 'combat:failed',
      minInterval: 0.25,
    },
  },
  Hit: {
    file: combatHit.file,
    randomiseRate: true,
    volume: combatHit.volume,
    playback: {
      bus: 'combat',
      group: 'combat:hit',
      offset: combatHit.onset,
      contactAt: 0,
    },
  },
  Buff: {
    file: buff,
    randomiseRate: true,
    volume: 0.5,
  },
  Debuff: {
    file: debuff,
    randomiseRate: true,
    volume: 0.5,
  },
  Heal: {
    file: heal,
    randomiseRate: true,
    volume: 1,
  },
  Death: {
    file: death,
    randomiseRate: true,
    volume: 0.38,
    playback: {
      bus: 'combat',
      group: 'combat:death',
      importance: 1,
      minInterval: 0.12,
    },
  },
  Fuse: {
    file: fuse,
    randomiseRate: true,
    volume: 1,
  },
  Refine: {
    file: refine,
    randomiseRate: true,
    volume: 1,
  },
  Stabilize: {
    file: stabilize,
    randomiseRate: true,
    volume: 1,
  },
  Equip: {
    file: equip,
    randomiseRate: true,
    volume: 1,
  },
  Drink: {
    file: drink,
    randomiseRate: true,
    volume: 1,
  },
  Eat: {
    file: eat,
    randomiseRate: true,
    volume: 1,
  },
  Learn: {
    file: learn,
    randomiseRate: true,
    volume: 1,
  },
  Crystal: {
    file: crystal,
    randomiseRate: true,
    volume: 1,
  },
  BuySell: {
    file: buySell,
    randomiseRate: true,
    volume: 1,
  },
  Select: {
    file: select,
    randomiseRate: true,
    volume: 1,
  },
  Confirm: {
    file: confirm,
    randomiseRate: true,
    volume: 0.8,
  },
  Hover: {
    file: hover,
    randomiseRate: true,
    volume: 1,
  },
  Cancel: {
    file: cancel,
    randomiseRate: true,
    volume: 0.8,
  },
  OpenEquip: {
    file: openEquip,
    randomiseRate: true,
    volume: 1,
  },
  PlayerDialogOpen: {
    file: learn,
    randomiseRate: true,
    volume: 1,
  },
  CrystalCrack: {
    file: crystalCrack,
    randomiseRate: false,
    volume: 1,
  },
  CrystalCrackOpen: {
    file: crystalCrackOpen,
    randomiseRate: false,
    volume: 1,
  },
  CrystalCrackBg: {
    file: crystalCrackBg,
    randomiseRate: false,
    volume: 1,
  },
  ChangeTab: {
    file: changeTab,
    randomiseRate: true,
    volume: 0.7,
  },
  Failed: {
    file: failed,
    randomiseRate: true,
    volume: 1,
  },
  MasteryUnveil: {
    file: masteryUnveil,
    randomiseRate: false,
    volume: 1,
  },
  BuildingEnter: {
    file: buildingEnter,
    randomiseRate: true,
    volume: 1,
  },
  Talk: {
    file: changeTab,
    randomiseRate: true,
    volume: 1,
  },
  Healer: {
    file: healer,
    randomiseRate: true,
    volume: 0.7,
  },
  DialogClose: {
    file: dialogClose,
    randomiseRate: true,
    volume: 0.7,
  },
  BuildingLeave: {
    file: buildingLeave,
    randomiseRate: true,
    volume: 1,
  },
  SelectItem: {
    file: selectItem,
    randomiseRate: true,
    volume: 1,
  },
  RemoveItem: {
    file: removeItem,
    randomiseRate: true,
    volume: 1,
  },
  BottleneckBreakthrough: {
    file: bottleneckBreakthrough,
    randomiseRate: false,
    volume: 1,
  },
  BreakthroughLightning: {
    file: breakthroughLightning,
    randomiseRate: true,
    volume: 1,
  },
  Pool: {
    file: pool,
    randomiseRate: true,
    volume: 1,
  },
  CraftingBuff: {
    file: craftingBuff,
    randomiseRate: true,
    volume: 1,
  },
  CraftFail: {
    file: craftFail,
    randomiseRate: false,
    volume: 1,
  },
  CraftSuccess: {
    file: craftSuccess,
    randomiseRate: false,
    volume: 1,
  },
  PerfectCraft: {
    file: perfectCraft,
    randomiseRate: true,
    volume: 1,
  },
  TakeItem: {
    file: takeItem,
    randomiseRate: true,
    volume: 1,
  },
  Text: {
    file: text,
    randomiseRate: true,
    volume: 1,
  },
  Speech: {
    file: speech,
    randomiseRate: true,
    volume: 1,
  },
  Destiny: {
    file: destiny,
    randomiseRate: true,
    volume: 1,
  },
  Money: {
    file: money,
    randomiseRate: true,
    volume: 1,
  },
  Favour: {
    file: favour,
    randomiseRate: true,
    volume: 1,
  },
  Reputation: {
    file: reputation,
    randomiseRate: true,
    volume: 1,
  },
  Qi: {
    file: qi,
    randomiseRate: true,
    volume: 1,
  },
  Location: {
    file: location,
    randomiseRate: true,
    volume: 1,
  },
  BreakthroughItemSet: {
    file: breakthroughItemSet,
    randomiseRate: true,
    volume: 1,
  },
  BreakthroughItemRemove: {
    file: breakthroughItemRemove,
    randomiseRate: true,
    volume: 1,
  },
  Footstep: {
    file: footstep,
    randomiseRate: false,
    volume: 1,
  },
  Fly: {
    file: fly,
    randomiseRate: true,
    volume: 0.5,
  },
  SpawnImpact: {
    file: spawnImpact,
    randomiseRate: true,
    volume: 0.45,
    playback: {
      bus: 'combat',
      group: 'combat:spawn',
      importance: 0.8,
      minInterval: 0.15,
    },
  },
  SelectStance: {
    file: selectStance,
    randomiseRate: true,
    volume: 1,
  },
  Plant: {
    file: plant,
    randomiseRate: true,
    volume: 1,
  },
  Unplant: {
    file: unplant,
    randomiseRate: true,
    volume: 1,
  },
  Collect: {
    file: collect,
    randomiseRate: true,
    volume: 1,
  },
  Dig: {
    file: dig,
    randomiseRate: true,
    volume: 1,
  },
  GrowlBark: {
    file: growlBark,
    randomiseRate: true,
    volume: 1,
  },
  GrowlChirp: {
    file: growlChirp,
    randomiseRate: true,
    volume: 1,
  },
  GrowlDeep: {
    file: growlDeep,
    randomiseRate: true,
    volume: 1,
  },
  GrowlDrone: {
    file: growlDrone,
    randomiseRate: true,
    volume: 1,
  },
  GrowlFrog: {
    file: growlFrog,
    randomiseRate: true,
    volume: 1,
  },
  GrowlGrind: {
    file: growlGrind,
    randomiseRate: true,
    volume: 1,
  },
  GrowlHigh: {
    file: growlHigh,
    randomiseRate: true,
    volume: 1,
  },
  GrowlLoud: {
    file: growlLoud,
    randomiseRate: true,
    volume: 1,
  },
  GrowlMinotaur: {
    file: growlMinotaur,
    randomiseRate: true,
    volume: 1,
  },
  GrowlRumble: {
    file: growlRumble,
    randomiseRate: true,
    volume: 1,
  },
  GrowlScreech: {
    file: growlScreech,
    randomiseRate: true,
    volume: 1,
  },
  GrowlSlow: {
    file: growlSlow,
    randomiseRate: true,
    volume: 1,
  },
  GrowlSnuffle: {
    file: growlSnuffle,
    randomiseRate: true,
    volume: 1,
  },
  Satisfaction: {
    file: satisfaction,
    randomiseRate: true,
    volume: 1,
  },
  CloudAttack: {
    file: cloudAttack,
    randomiseRate: true,
    volume: 0.158,
    playback: { bus: 'combat', group: 'combat:cloud', minInterval: 0.08 },
  },
  BlossomAttack: {
    file: blossomAttack,
    randomiseRate: true,
    volume: 0.45,
    playback: { bus: 'combat', group: 'combat:blossom', minInterval: 0.08 },
  },
  FistAttack: {
    file: fistAttack,
    randomiseRate: true,
    volume: 0.147,
    playback: { bus: 'combat', group: 'combat:fist', minInterval: 0.08 },
  },
  WeaponAttack: {
    file: weaponAttack,
    randomiseRate: true,
    volume: 0.077,
    playback: { bus: 'combat', group: 'combat:weapon', minInterval: 0.08 },
  },
  BloodAttack: {
    file: bloodAttack,
    randomiseRate: true,
    volume: 0.216,
    playback: { bus: 'combat', group: 'combat:blood', minInterval: 0.08 },
  },
  CelestialAttack: {
    file: celestialAttack,
    randomiseRate: true,
    volume: 0.114,
    playback: { bus: 'combat', group: 'combat:celestial', minInterval: 0.08 },
  },
  Gong: {
    file: gong,
    randomiseRate: false,
    volume: 1,
  },
  Cheer: {
    file: crowdCheer,
    randomiseRate: true,
    volume: 1,
  },
  // One voice out of the stands, under a chatter bubble. These are background texture rather
  // than events, and one lands every few seconds for a whole tournament, so they are authored
  // well down: the bed briefly resolving into a voice, not somebody talking to the player.
  Walla1: { file: walla1, randomiseRate: true, volume: 0.2 },
  Walla2: { file: walla2, randomiseRate: true, volume: 0.2 },
  Walla3: { file: walla3, randomiseRate: true, volume: 0.2 },
  Walla4: { file: walla4, randomiseRate: true, volume: 0.4 },
  Walla5: { file: walla5, randomiseRate: true, volume: 0.4 },
  Walla6: { file: walla6, randomiseRate: true, volume: 0.4 },
};

/** The walla variants, for a caller that wants one at random. Kept beside the entries so it
 *  cannot fall out of step with what is actually registered. */
export const WALLA_SFX: SoundEffectName[] = [
  'Walla1',
  'Walla2',
  'Walla3',
  'Walla4',
  'Walla5',
  'Walla6',
];

/** The variants used when the crowd is answering the announcer rather than talking amongst
 *  itself. */
export const WALLA_HYPE_SFX: SoundEffectName[] = ['Walla1', 'Walla2', 'Walla3'];
