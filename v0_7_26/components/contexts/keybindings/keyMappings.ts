/**
 * Mapping of semantic action names to their default keys.
 * Components register handlers with these semantic names,
 * and the KeybindingProvider translates user's custom keys to these names.
 */

import { KeybindingAction } from '../../../types/keybindings';

// Map semantic actions to their default keys
// This allows components to use semantic names like "ui.inventory" while
// the provider handles translating custom user keys
export const semanticKeyMap: Record<string, KeybindingAction> = {
  // General actions
  Enter: 'confirm',
  Escape: 'cancel',
  ' ': 'alternateConfirm',
  F8: 'openBugReport',

  // Navigation
  ArrowUp: 'moveUp',
  ArrowDown: 'moveDown',
  ArrowLeft: 'moveLeft',
  ArrowRight: 'moveRight',

  // UI shortcuts
  i: 'openInventory',
  q: 'openQuests',
  v: 'openWorldEvents',
  c: 'openCharacterStats',
  s: 'openTechniques',
  m: 'openCalendar',
  l: 'lockTooltip',
  a: 'toggleTooltipAutoLock',

  // World
  t: 'openWorldMap',
  w: 'openSoulWorld',

  // World map panning (with context prefix so map keys win over menu navigation)
  'worldMap.ArrowUp': 'mapPanUp',
  'worldMap.ArrowDown': 'mapPanDown',
  'worldMap.ArrowLeft': 'mapPanLeft',
  'worldMap.ArrowRight': 'mapPanRight',

  // Combat stances (with context prefix)
  'combat.0': 'combatSelectStance0',
  'combat.1': 'combatSelectStance1',
  'combat.2': 'combatSelectStance2',
  'combat.3': 'combatSelectStance3',
  'combat.4': 'combatSelectStance4',
  'combat.5': 'combatSelectStance5',
  'combat.6': 'combatSelectStance6',
  'combat.7': 'combatSelectStance7',
  'combat.8': 'combatSelectStance8',
  'combat.9': 'combatSelectStance9',

  // Combat actions (with context prefix to distinguish from crafting)
  'combat.m': 'combatToggleSpeed',
  'combat.+': 'combatIncreaseSpeed',
  'combat.-': 'combatDecreaseSpeed',
  'combat.l': 'combatToggleLog',
  'combat.s': 'combatShowStats',
  'combat.Enter': 'combatAutoBattle',
  'combat.e': 'combatUseItem',
  'combat.Escape': 'combatCancel',

  // Crafting actions (with context prefix)
  'crafting.1': 'craftingAction1',
  'crafting.2': 'craftingAction2',
  'crafting.3': 'craftingAction3',
  'crafting.4': 'craftingAction4',
  'crafting.5': 'craftingAction5',
  'crafting.6': 'craftingAction6',
  'crafting.7': 'craftingAction7',
  'crafting.8': 'craftingAction8',
  'crafting.9': 'craftingAction9',
  'crafting.10': 'craftingAction10',
  // Crafting actions 11-50 (unlockable via progression)
  'crafting.11': 'craftingAction11',
  'crafting.12': 'craftingAction12',
  'crafting.13': 'craftingAction13',
  'crafting.14': 'craftingAction14',
  'crafting.15': 'craftingAction15',
  'crafting.16': 'craftingAction16',
  'crafting.17': 'craftingAction17',
  'crafting.18': 'craftingAction18',
  'crafting.19': 'craftingAction19',
  'crafting.20': 'craftingAction20',
  'crafting.21': 'craftingAction21',
  'crafting.22': 'craftingAction22',
  'crafting.23': 'craftingAction23',
  'crafting.24': 'craftingAction24',
  'crafting.25': 'craftingAction25',
  'crafting.26': 'craftingAction26',
  'crafting.27': 'craftingAction27',
  'crafting.28': 'craftingAction28',
  'crafting.29': 'craftingAction29',
  'crafting.30': 'craftingAction30',
  'crafting.31': 'craftingAction31',
  'crafting.32': 'craftingAction32',
  'crafting.33': 'craftingAction33',
  'crafting.34': 'craftingAction34',
  'crafting.35': 'craftingAction35',
  'crafting.36': 'craftingAction36',
  'crafting.37': 'craftingAction37',
  'crafting.38': 'craftingAction38',
  'crafting.39': 'craftingAction39',
  'crafting.40': 'craftingAction40',
  'crafting.41': 'craftingAction41',
  'crafting.42': 'craftingAction42',
  'crafting.43': 'craftingAction43',
  'crafting.44': 'craftingAction44',
  'crafting.45': 'craftingAction45',
  'crafting.46': 'craftingAction46',
  'crafting.47': 'craftingAction47',
  'crafting.48': 'craftingAction48',
  'crafting.49': 'craftingAction49',
  'crafting.50': 'craftingAction50',

  // Dialog choices (with context prefix)
  'dialog.1': 'dialogChoice1',
  'dialog.2': 'dialogChoice2',
  'dialog.3': 'dialogChoice3',
  'dialog.4': 'dialogChoice4',
  'dialog.5': 'dialogChoice5',
  'dialog.6': 'dialogChoice6',
  'dialog.7': 'dialogChoice7',
  'dialog.8': 'dialogChoice8',
  'dialog.9': 'dialogChoice9',
  k: 'toggleSkipSeenDialogue',
  f: 'mirrorFormationNode',
};
