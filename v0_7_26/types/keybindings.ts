// Keybinding categories for organizing controls
export type KeybindingCategory =
  | 'general'
  | 'navigation'
  | 'ui'
  | 'world'
  | 'combat'
  | 'crafting'
  | 'dialogs'
  | 'pillarGrid'
  | 'gamepad';

// Keybinding action identifiers
export type KeybindingAction =
  // General actions
  | 'confirm'
  | 'cancel'
  | 'pause'
  | 'alternateConfirm'
  | 'openBugReport'
  // Navigation
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  // UI shortcuts
  | 'openInventory'
  | 'openQuests'
  | 'openWorldEvents'
  | 'openCharacterStats'
  | 'openTechniques'
  | 'openCalendar'
  | 'lockTooltip'
  | 'toggleTooltipAutoLock'
  // World actions
  | 'openWorldMap'
  | 'openSoulWorld'
  | 'mapPanUp'
  | 'mapPanDown'
  | 'mapPanLeft'
  | 'mapPanRight'
  // Combat actions
  | 'combatSelectStance0'
  | 'combatSelectStance1'
  | 'combatSelectStance2'
  | 'combatSelectStance3'
  | 'combatSelectStance4'
  | 'combatSelectStance5'
  | 'combatSelectStance6'
  | 'combatSelectStance7'
  | 'combatSelectStance8'
  | 'combatSelectStance9'
  | 'combatToggleSpeed'
  | 'combatIncreaseSpeed'
  | 'combatDecreaseSpeed'
  | 'combatToggleLog'
  | 'combatShowStats'
  | 'combatAutoBattle'
  | 'combatUseItem'
  | 'combatCancel'
  // Crafting actions (1-10 base, 11-50 unlockable)
  | 'craftingAction1'
  | 'craftingAction2'
  | 'craftingAction3'
  | 'craftingAction4'
  | 'craftingAction5'
  | 'craftingAction6'
  | 'craftingAction7'
  | 'craftingAction8'
  | 'craftingAction9'
  | 'craftingAction10'
  | 'craftingAction11'
  | 'craftingAction12'
  | 'craftingAction13'
  | 'craftingAction14'
  | 'craftingAction15'
  | 'craftingAction16'
  | 'craftingAction17'
  | 'craftingAction18'
  | 'craftingAction19'
  | 'craftingAction20'
  | 'craftingAction21'
  | 'craftingAction22'
  | 'craftingAction23'
  | 'craftingAction24'
  | 'craftingAction25'
  | 'craftingAction26'
  | 'craftingAction27'
  | 'craftingAction28'
  | 'craftingAction29'
  | 'craftingAction30'
  | 'craftingAction31'
  | 'craftingAction32'
  | 'craftingAction33'
  | 'craftingAction34'
  | 'craftingAction35'
  | 'craftingAction36'
  | 'craftingAction37'
  | 'craftingAction38'
  | 'craftingAction39'
  | 'craftingAction40'
  | 'craftingAction41'
  | 'craftingAction42'
  | 'craftingAction43'
  | 'craftingAction44'
  | 'craftingAction45'
  | 'craftingAction46'
  | 'craftingAction47'
  | 'craftingAction48'
  | 'craftingAction49'
  | 'craftingAction50'
  // Event/Dialog choices (1-9)
  | 'dialogChoice1'
  | 'dialogChoice2'
  | 'dialogChoice3'
  | 'dialogChoice4'
  | 'dialogChoice5'
  | 'dialogChoice6'
  | 'dialogChoice7'
  | 'dialogChoice8'
  | 'dialogChoice9'
  | 'toggleSkipSeenDialogue'
  | 'dialogSkipHeld'
  // Pillar Grid
  | 'toggleBeamGridAutoRotate'
  | 'mirrorFormationNode'
  // Gamepad (not rebindable)
  | 'gamepadConfirm'
  | 'gamepadCancel'
  | 'gamepadUp'
  | 'gamepadDown'
  | 'gamepadLeft'
  | 'gamepadRight';

// Metadata about each keybinding action
export interface KeybindingDefinition {
  action: KeybindingAction | string;
  category: KeybindingCategory;
  displayName: string;
  description: string;
  defaultKey: string;
  allowRebind: boolean;
  modName?: string;
}

// User's custom keybindings mapping action to key
export type KeybindingsMap = Record<KeybindingAction | string, string>;

// Registered keybind with display text and event matching info
export interface RegisteredKeybind {
  displayText: string;
  code: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

// Complete keybinding definitions with metadata
export const keybindingDefinitions: KeybindingDefinition[] = [
  // General
  {
    action: 'confirm',
    category: 'general',
    displayName: 'Confirm',
    description: 'Confirm selection or advance dialog',
    defaultKey: 'Enter',
    allowRebind: true,
  },
  {
    action: 'alternateConfirm',
    category: 'general',
    displayName: 'Alternate Confirm',
    description: 'Alternative confirm button (Space also works as Enter)',
    defaultKey: ' ',
    allowRebind: true,
  },
  {
    action: 'cancel',
    category: 'general',
    displayName: 'Cancel / Back',
    description: 'Cancel action or close dialog',
    defaultKey: 'Escape',
    allowRebind: true,
  },
  {
    action: 'pause',
    category: 'general',
    displayName: 'Pause / Menu',
    description: 'Open pause menu or settings (not rebindable)',
    defaultKey: 'Escape',
    allowRebind: false,
  },
  {
    action: 'openBugReport',
    category: 'general',
    displayName: 'Send Feedback',
    description: 'Open the in-game feedback form from anywhere',
    defaultKey: 'F8',
    allowRebind: true,
  },
  // Navigation
  {
    action: 'moveUp',
    category: 'navigation',
    displayName: 'Navigate Up',
    description: 'Move selection up or scroll up',
    defaultKey: 'ArrowUp',
    allowRebind: true,
  },
  {
    action: 'moveDown',
    category: 'navigation',
    displayName: 'Navigate Down',
    description: 'Move selection down or scroll down',
    defaultKey: 'ArrowDown',
    allowRebind: true,
  },
  {
    action: 'moveLeft',
    category: 'navigation',
    displayName: 'Navigate Left',
    description: 'Move selection left or previous tab',
    defaultKey: 'ArrowLeft',
    allowRebind: true,
  },
  {
    action: 'moveRight',
    category: 'navigation',
    displayName: 'Navigate Right',
    description: 'Move selection right or next tab',
    defaultKey: 'ArrowRight',
    allowRebind: true,
  },
  // UI Shortcuts
  {
    action: 'openInventory',
    category: 'ui',
    displayName: 'Open Inventory',
    description: 'Open the inventory panel',
    defaultKey: 'i',
    allowRebind: true,
  },
  {
    action: 'openQuests',
    category: 'ui',
    displayName: 'Open Quests',
    description: 'Open the quests panel',
    defaultKey: 'q',
    allowRebind: true,
  },
  {
    action: 'openWorldEvents',
    category: 'ui',
    displayName: 'Open World Events',
    description: 'Open the World Events tab in the journal',
    defaultKey: 'v',
    allowRebind: true,
  },
  {
    action: 'openCharacterStats',
    category: 'ui',
    displayName: 'Open Character Stats',
    description: 'Open the character statistics panel',
    defaultKey: 'c',
    allowRebind: true,
  },
  {
    action: 'openTechniques',
    category: 'ui',
    displayName: 'Open Techniques',
    description: 'Open the techniques/stances panel',
    defaultKey: 's',
    allowRebind: true,
  },
  {
    action: 'openCalendar',
    category: 'ui',
    displayName: 'Open Calendar',
    description: 'Open the calendar panel',
    defaultKey: 'm',
    allowRebind: true,
  },
  {
    action: 'lockTooltip',
    category: 'ui',
    displayName: 'Lock Tooltip',
    description: 'Instantly lock the currently shown tooltip when it is overflowing',
    defaultKey: 'l',
    allowRebind: true,
  },
  {
    action: 'toggleTooltipAutoLock',
    category: 'ui',
    displayName: 'Toggle Tooltip Auto-Lock',
    description: 'Turn the tooltip lock timer on or off while the lock prompt is visible',
    defaultKey: 'a',
    allowRebind: true,
  },
  // World
  {
    action: 'openWorldMap',
    category: 'world',
    displayName: 'Open World Map',
    description: 'Open world map for travel from location screen',
    defaultKey: 't',
    allowRebind: true,
  },
  {
    action: 'openSoulWorld',
    category: 'world',
    displayName: 'Open Soul World',
    description: 'Open the Soul World or Soul Pillar grid from the radial menu',
    defaultKey: 'w',
    allowRebind: true,
  },
  {
    action: 'mapPanUp',
    category: 'world',
    displayName: 'Pan World Map Up',
    description: 'Pan the world/travel map upward',
    defaultKey: 'ArrowUp',
    allowRebind: true,
  },
  {
    action: 'mapPanDown',
    category: 'world',
    displayName: 'Pan World Map Down',
    description: 'Pan the world/travel map downward',
    defaultKey: 'ArrowDown',
    allowRebind: true,
  },
  {
    action: 'mapPanLeft',
    category: 'world',
    displayName: 'Pan World Map Left',
    description: 'Pan the world/travel map to the left',
    defaultKey: 'ArrowLeft',
    allowRebind: true,
  },
  {
    action: 'mapPanRight',
    category: 'world',
    displayName: 'Pan World Map Right',
    description: 'Pan the world/travel map to the right',
    defaultKey: 'ArrowRight',
    allowRebind: true,
  },
  // Combat Actions
  {
    action: 'combatSelectStance0',
    category: 'combat',
    displayName: 'Select Stance 0',
    description: 'Select stance at position 0 (current/repeat)',
    defaultKey: '0',
    allowRebind: true,
  },
  {
    action: 'combatAutoBattle',
    category: 'combat',
    displayName: 'Toggle Auto Battle',
    description: 'Enable or disable auto battle mode (Space also works)',
    defaultKey: 'Enter',
    allowRebind: true,
  },
  {
    action: 'combatUseItem',
    category: 'combat',
    displayName: 'Use Item',
    description: 'Open the use item dialog during combat',
    defaultKey: 'e',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance1',
    category: 'combat',
    displayName: 'Select Stance 1',
    description: 'Select first saved stance',
    defaultKey: '1',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance2',
    category: 'combat',
    displayName: 'Select Stance 2',
    description: 'Select second saved stance',
    defaultKey: '2',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance3',
    category: 'combat',
    displayName: 'Select Stance 3',
    description: 'Select third saved stance',
    defaultKey: '3',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance4',
    category: 'combat',
    displayName: 'Select Stance 4',
    description: 'Select fourth saved stance',
    defaultKey: '4',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance5',
    category: 'combat',
    displayName: 'Select Stance 5',
    description: 'Select fifth saved stance',
    defaultKey: '5',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance6',
    category: 'combat',
    displayName: 'Select Stance 6',
    description: 'Select sixth saved stance',
    defaultKey: '6',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance7',
    category: 'combat',
    displayName: 'Select Stance 7',
    description: 'Select seventh saved stance',
    defaultKey: '7',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance8',
    category: 'combat',
    displayName: 'Select Stance 8',
    description: 'Select eighth saved stance',
    defaultKey: '8',
    allowRebind: true,
  },
  {
    action: 'combatSelectStance9',
    category: 'combat',
    displayName: 'Select Stance 9',
    description: 'Select ninth saved stance',
    defaultKey: '9',
    allowRebind: true,
  },
  {
    action: 'combatToggleSpeed',
    category: 'combat',
    displayName: 'Toggle Combat Speed',
    description: 'Toggle between Manual and your previous combat speed',
    defaultKey: 'm',
    allowRebind: true,
  },
  {
    action: 'combatIncreaseSpeed',
    category: 'combat',
    displayName: 'Increase Combat Speed',
    description: 'Increase combat speed',
    defaultKey: '+',
    allowRebind: true,
  },
  {
    action: 'combatDecreaseSpeed',
    category: 'combat',
    displayName: 'Decrease Combat Speed',
    description: 'Decrease combat speed',
    defaultKey: '-',
    allowRebind: true,
  },
  {
    action: 'combatToggleLog',
    category: 'combat',
    displayName: 'Toggle Combat Log',
    description: 'Show/hide the combat log',
    defaultKey: 'l',
    allowRebind: true,
  },
  {
    action: 'combatShowStats',
    category: 'combat',
    displayName: 'Show Current Stats',
    description: 'Show detailed combat statistics',
    defaultKey: 's',
    allowRebind: true,
  },
  {
    action: 'combatCancel',
    category: 'combat',
    displayName: 'Cancel Auto Battle / Open Settings',
    description: 'Cancel auto battle or open settings menu',
    defaultKey: 'Escape',
    allowRebind: true,
  },
  // Crafting Actions (Number keys 1-9, then 0)
  {
    action: 'craftingAction1',
    category: 'crafting',
    displayName: 'Crafting Action 1',
    description: 'Execute first crafting technique',
    defaultKey: '1',
    allowRebind: true,
  },
  {
    action: 'craftingAction2',
    category: 'crafting',
    displayName: 'Crafting Action 2',
    description: 'Execute second crafting technique',
    defaultKey: '2',
    allowRebind: true,
  },
  {
    action: 'craftingAction3',
    category: 'crafting',
    displayName: 'Crafting Action 3',
    description: 'Execute third crafting technique',
    defaultKey: '3',
    allowRebind: true,
  },
  {
    action: 'craftingAction4',
    category: 'crafting',
    displayName: 'Crafting Action 4',
    description: 'Execute fourth crafting technique',
    defaultKey: '4',
    allowRebind: true,
  },
  {
    action: 'craftingAction5',
    category: 'crafting',
    displayName: 'Crafting Action 5',
    description: 'Execute fifth crafting technique',
    defaultKey: '5',
    allowRebind: true,
  },
  {
    action: 'craftingAction6',
    category: 'crafting',
    displayName: 'Crafting Action 6',
    description: 'Execute sixth crafting technique',
    defaultKey: '6',
    allowRebind: true,
  },
  {
    action: 'craftingAction7',
    category: 'crafting',
    displayName: 'Crafting Action 7',
    description: 'Execute seventh crafting technique',
    defaultKey: '7',
    allowRebind: true,
  },
  {
    action: 'craftingAction8',
    category: 'crafting',
    displayName: 'Crafting Action 8',
    description: 'Execute eighth crafting technique',
    defaultKey: '8',
    allowRebind: true,
  },
  {
    action: 'craftingAction9',
    category: 'crafting',
    displayName: 'Crafting Action 9',
    description: 'Execute ninth crafting technique',
    defaultKey: '9',
    allowRebind: true,
  },
  {
    action: 'craftingAction10',
    category: 'crafting',
    displayName: 'Crafting Action 10',
    description: 'Execute tenth crafting technique',
    defaultKey: '0',
    allowRebind: true,
  },
  // Crafting Actions 11-20 (Shift+1-0)
  {
    action: 'craftingAction11',
    category: 'crafting',
    displayName: 'Crafting Action 11',
    description: 'Execute crafting technique 11',
    defaultKey: 'Shift+1',
    allowRebind: true,
  },
  {
    action: 'craftingAction12',
    category: 'crafting',
    displayName: 'Crafting Action 12',
    description: 'Execute crafting technique 12',
    defaultKey: 'Shift+2',
    allowRebind: true,
  },
  {
    action: 'craftingAction13',
    category: 'crafting',
    displayName: 'Crafting Action 13',
    description: 'Execute crafting technique 13',
    defaultKey: 'Shift+3',
    allowRebind: true,
  },
  {
    action: 'craftingAction14',
    category: 'crafting',
    displayName: 'Crafting Action 14',
    description: 'Execute crafting technique 14',
    defaultKey: 'Shift+4',
    allowRebind: true,
  },
  {
    action: 'craftingAction15',
    category: 'crafting',
    displayName: 'Crafting Action 15',
    description: 'Execute crafting technique 15',
    defaultKey: 'Shift+5',
    allowRebind: true,
  },
  {
    action: 'craftingAction16',
    category: 'crafting',
    displayName: 'Crafting Action 16',
    description: 'Execute crafting technique 16',
    defaultKey: 'Shift+6',
    allowRebind: true,
  },
  {
    action: 'craftingAction17',
    category: 'crafting',
    displayName: 'Crafting Action 17',
    description: 'Execute crafting technique 17',
    defaultKey: 'Shift+7',
    allowRebind: true,
  },
  {
    action: 'craftingAction18',
    category: 'crafting',
    displayName: 'Crafting Action 18',
    description: 'Execute crafting technique 18',
    defaultKey: 'Shift+8',
    allowRebind: true,
  },
  {
    action: 'craftingAction19',
    category: 'crafting',
    displayName: 'Crafting Action 19',
    description: 'Execute crafting technique 19',
    defaultKey: 'Shift+9',
    allowRebind: true,
  },
  {
    action: 'craftingAction20',
    category: 'crafting',
    displayName: 'Crafting Action 20',
    description: 'Execute crafting technique 20',
    defaultKey: 'Shift+0',
    allowRebind: true,
  },
  // Crafting Actions 21-30 (Ctrl+1-0)
  {
    action: 'craftingAction21',
    category: 'crafting',
    displayName: 'Crafting Action 21',
    description: 'Execute crafting technique 21',
    defaultKey: 'Ctrl+1',
    allowRebind: true,
  },
  {
    action: 'craftingAction22',
    category: 'crafting',
    displayName: 'Crafting Action 22',
    description: 'Execute crafting technique 22',
    defaultKey: 'Ctrl+2',
    allowRebind: true,
  },
  {
    action: 'craftingAction23',
    category: 'crafting',
    displayName: 'Crafting Action 23',
    description: 'Execute crafting technique 23',
    defaultKey: 'Ctrl+3',
    allowRebind: true,
  },
  {
    action: 'craftingAction24',
    category: 'crafting',
    displayName: 'Crafting Action 24',
    description: 'Execute crafting technique 24',
    defaultKey: 'Ctrl+4',
    allowRebind: true,
  },
  {
    action: 'craftingAction25',
    category: 'crafting',
    displayName: 'Crafting Action 25',
    description: 'Execute crafting technique 25',
    defaultKey: 'Ctrl+5',
    allowRebind: true,
  },
  {
    action: 'craftingAction26',
    category: 'crafting',
    displayName: 'Crafting Action 26',
    description: 'Execute crafting technique 26',
    defaultKey: 'Ctrl+6',
    allowRebind: true,
  },
  {
    action: 'craftingAction27',
    category: 'crafting',
    displayName: 'Crafting Action 27',
    description: 'Execute crafting technique 27',
    defaultKey: 'Ctrl+7',
    allowRebind: true,
  },
  {
    action: 'craftingAction28',
    category: 'crafting',
    displayName: 'Crafting Action 28',
    description: 'Execute crafting technique 28',
    defaultKey: 'Ctrl+8',
    allowRebind: true,
  },
  {
    action: 'craftingAction29',
    category: 'crafting',
    displayName: 'Crafting Action 29',
    description: 'Execute crafting technique 29',
    defaultKey: 'Ctrl+9',
    allowRebind: true,
  },
  {
    action: 'craftingAction30',
    category: 'crafting',
    displayName: 'Crafting Action 30',
    description: 'Execute crafting technique 30',
    defaultKey: 'Ctrl+0',
    allowRebind: true,
  },
  // Crafting Actions 31-40 (Alt+1-0)
  {
    action: 'craftingAction31',
    category: 'crafting',
    displayName: 'Crafting Action 31',
    description: 'Execute crafting technique 31',
    defaultKey: 'Alt+1',
    allowRebind: true,
  },
  {
    action: 'craftingAction32',
    category: 'crafting',
    displayName: 'Crafting Action 32',
    description: 'Execute crafting technique 32',
    defaultKey: 'Alt+2',
    allowRebind: true,
  },
  {
    action: 'craftingAction33',
    category: 'crafting',
    displayName: 'Crafting Action 33',
    description: 'Execute crafting technique 33',
    defaultKey: 'Alt+3',
    allowRebind: true,
  },
  {
    action: 'craftingAction34',
    category: 'crafting',
    displayName: 'Crafting Action 34',
    description: 'Execute crafting technique 34',
    defaultKey: 'Alt+4',
    allowRebind: true,
  },
  {
    action: 'craftingAction35',
    category: 'crafting',
    displayName: 'Crafting Action 35',
    description: 'Execute crafting technique 35',
    defaultKey: 'Alt+5',
    allowRebind: true,
  },
  {
    action: 'craftingAction36',
    category: 'crafting',
    displayName: 'Crafting Action 36',
    description: 'Execute crafting technique 36',
    defaultKey: 'Alt+6',
    allowRebind: true,
  },
  {
    action: 'craftingAction37',
    category: 'crafting',
    displayName: 'Crafting Action 37',
    description: 'Execute crafting technique 37',
    defaultKey: 'Alt+7',
    allowRebind: true,
  },
  {
    action: 'craftingAction38',
    category: 'crafting',
    displayName: 'Crafting Action 38',
    description: 'Execute crafting technique 38',
    defaultKey: 'Alt+8',
    allowRebind: true,
  },
  {
    action: 'craftingAction39',
    category: 'crafting',
    displayName: 'Crafting Action 39',
    description: 'Execute crafting technique 39',
    defaultKey: 'Alt+9',
    allowRebind: true,
  },
  {
    action: 'craftingAction40',
    category: 'crafting',
    displayName: 'Crafting Action 40',
    description: 'Execute crafting technique 40',
    defaultKey: 'Alt+0',
    allowRebind: true,
  },
  // Crafting Actions 41-50 (Ctrl+Shift+1-0)
  {
    action: 'craftingAction41',
    category: 'crafting',
    displayName: 'Crafting Action 41',
    description: 'Execute crafting technique 41',
    defaultKey: 'Ctrl+Shift+1',
    allowRebind: true,
  },
  {
    action: 'craftingAction42',
    category: 'crafting',
    displayName: 'Crafting Action 42',
    description: 'Execute crafting technique 42',
    defaultKey: 'Ctrl+Shift+2',
    allowRebind: true,
  },
  {
    action: 'craftingAction43',
    category: 'crafting',
    displayName: 'Crafting Action 43',
    description: 'Execute crafting technique 43',
    defaultKey: 'Ctrl+Shift+3',
    allowRebind: true,
  },
  {
    action: 'craftingAction44',
    category: 'crafting',
    displayName: 'Crafting Action 44',
    description: 'Execute crafting technique 44',
    defaultKey: 'Ctrl+Shift+4',
    allowRebind: true,
  },
  {
    action: 'craftingAction45',
    category: 'crafting',
    displayName: 'Crafting Action 45',
    description: 'Execute crafting technique 45',
    defaultKey: 'Ctrl+Shift+5',
    allowRebind: true,
  },
  {
    action: 'craftingAction46',
    category: 'crafting',
    displayName: 'Crafting Action 46',
    description: 'Execute crafting technique 46',
    defaultKey: 'Ctrl+Shift+6',
    allowRebind: true,
  },
  {
    action: 'craftingAction47',
    category: 'crafting',
    displayName: 'Crafting Action 47',
    description: 'Execute crafting technique 47',
    defaultKey: 'Ctrl+Shift+7',
    allowRebind: true,
  },
  {
    action: 'craftingAction48',
    category: 'crafting',
    displayName: 'Crafting Action 48',
    description: 'Execute crafting technique 48',
    defaultKey: 'Ctrl+Shift+8',
    allowRebind: true,
  },
  {
    action: 'craftingAction49',
    category: 'crafting',
    displayName: 'Crafting Action 49',
    description: 'Execute crafting technique 49',
    defaultKey: 'Ctrl+Shift+9',
    allowRebind: true,
  },
  {
    action: 'craftingAction50',
    category: 'crafting',
    displayName: 'Crafting Action 50',
    description: 'Execute crafting technique 50',
    defaultKey: 'Ctrl+Shift+0',
    allowRebind: true,
  },
  // Dialog Choices (Number keys 1-9)
  {
    action: 'dialogChoice1',
    category: 'dialogs',
    displayName: 'Dialog Choice 1',
    description: 'Select first dialog option',
    defaultKey: '1',
    allowRebind: true,
  },
  {
    action: 'dialogChoice2',
    category: 'dialogs',
    displayName: 'Dialog Choice 2',
    description: 'Select second dialog option',
    defaultKey: '2',
    allowRebind: true,
  },
  {
    action: 'dialogChoice3',
    category: 'dialogs',
    displayName: 'Dialog Choice 3',
    description: 'Select third dialog option',
    defaultKey: '3',
    allowRebind: true,
  },
  {
    action: 'dialogChoice4',
    category: 'dialogs',
    displayName: 'Dialog Choice 4',
    description: 'Select fourth dialog option',
    defaultKey: '4',
    allowRebind: true,
  },
  {
    action: 'dialogChoice5',
    category: 'dialogs',
    displayName: 'Dialog Choice 5',
    description: 'Select fifth dialog option',
    defaultKey: '5',
    allowRebind: true,
  },
  {
    action: 'dialogChoice6',
    category: 'dialogs',
    displayName: 'Dialog Choice 6',
    description: 'Select sixth dialog option',
    defaultKey: '6',
    allowRebind: true,
  },
  {
    action: 'dialogChoice7',
    category: 'dialogs',
    displayName: 'Dialog Choice 7',
    description: 'Select seventh dialog option',
    defaultKey: '7',
    allowRebind: true,
  },
  {
    action: 'dialogChoice8',
    category: 'dialogs',
    displayName: 'Dialog Choice 8',
    description: 'Select eighth dialog option',
    defaultKey: '8',
    allowRebind: true,
  },
  {
    action: 'dialogChoice9',
    category: 'dialogs',
    displayName: 'Dialog Choice 9',
    description: 'Select ninth dialog option',
    defaultKey: '9',
    allowRebind: true,
  },
  {
    action: 'toggleSkipSeenDialogue',
    category: 'dialogs',
    displayName: 'Toggle Skip Seen Dialogue',
    description: 'Toggle the Skip Previously Read Dialogue setting while reading an event',
    defaultKey: 'k',
    allowRebind: true,
  },
  {
    action: 'dialogSkipHeld',
    category: 'dialogs',
    displayName: 'Hold to Skip Dialog',
    description:
      'Hold this key to flash-skip seen dialogue. Clear the binding to disable this shortcut entirely.',
    defaultKey: 'Ctrl',
    allowRebind: true,
  },
  // Pillar Grid
  {
    action: 'toggleBeamGridAutoRotate',
    category: 'pillarGrid',
    displayName: 'Toggle Auto-Rotate Held Shards',
    description:
      'Toggle auto-rotation of the held shard/node when hovering cells in Pillar Creation or Formation Puzzles',
    defaultKey: 'Shift+r',
    allowRebind: true,
  },
  {
    action: 'mirrorFormationNode',
    category: 'pillarGrid',
    displayName: 'Mirror Formation Node',
    description: 'Mirror the held node across its vertical axis in Formation Puzzles',
    defaultKey: 'f',
    allowRebind: true,
  },
  // Gamepad (not rebindable as they map to physical buttons)
  {
    action: 'gamepadConfirm',
    category: 'gamepad',
    displayName: 'Gamepad A Button',
    description: 'Gamepad confirmation button (maps to Enter)',
    defaultKey: 'Enter',
    allowRebind: false,
  },
  {
    action: 'gamepadCancel',
    category: 'gamepad',
    displayName: 'Gamepad B Button',
    description: 'Gamepad cancel button (maps to Escape)',
    defaultKey: 'Escape',
    allowRebind: false,
  },
  {
    action: 'gamepadUp',
    category: 'gamepad',
    displayName: 'Gamepad D-Pad Up',
    description: 'Gamepad up direction (maps to Arrow Up)',
    defaultKey: 'ArrowUp',
    allowRebind: false,
  },
  {
    action: 'gamepadDown',
    category: 'gamepad',
    displayName: 'Gamepad D-Pad Down',
    description: 'Gamepad down direction (maps to Arrow Down)',
    defaultKey: 'ArrowDown',
    allowRebind: false,
  },
  {
    action: 'gamepadLeft',
    category: 'gamepad',
    displayName: 'Gamepad D-Pad Left',
    description: 'Gamepad left direction (maps to Arrow Left)',
    defaultKey: 'ArrowLeft',
    allowRebind: false,
  },
  {
    action: 'gamepadRight',
    category: 'gamepad',
    displayName: 'Gamepad D-Pad Right',
    description: 'Gamepad right direction (maps to Arrow Right)',
    defaultKey: 'ArrowRight',
    allowRebind: false,
  },
];

// Category display names and descriptions
export const keybindingCategoryInfo: Record<
  KeybindingCategory,
  { name: string; description: string }
> = {
  general: {
    name: 'General',
    description: 'Common actions used throughout the game',
  },
  navigation: {
    name: 'Navigation',
    description: 'Movement and menu navigation controls',
  },
  ui: {
    name: 'UI Shortcuts',
    description: 'Quick access to game panels and menus',
  },
  world: {
    name: 'World',
    description: 'World map and location actions',
  },
  combat: {
    name: 'Combat',
    description: 'Combat-specific actions including stance selection',
  },
  crafting: {
    name: 'Crafting',
    description: 'Crafting technique hotkeys (visible on crafting screen)',
  },
  dialogs: {
    name: 'Dialogs & Events',
    description: 'Dialog choice hotkeys (visible on event screens)',
  },
  pillarGrid: {
    name: 'Pillar Grid',
    description:
      'Hotkeys active on the Pillar Creation / Soul Shard Delve / Formation Puzzle grids',
  },
  gamepad: {
    name: 'Gamepad',
    description: 'Gamepad button mappings (not rebindable)',
  },
};

// Default keybindings
export const defaultKeybindings: KeybindingsMap = Object.fromEntries(
  keybindingDefinitions.map((def) => [def.action, def.defaultKey]),
) as KeybindingsMap;

// Modifier key prefixes used in keybinding strings
export const MODIFIER_PREFIXES = {
  ctrl: 'Ctrl+',
  alt: 'Alt+',
  shift: 'Shift+',
} as const;

// Map from KeyboardEvent.code to base key name (for physical key identification)
const codeToBaseKey: Record<string, string> = {
  // Number row
  Digit0: '0',
  Digit1: '1',
  Digit2: '2',
  Digit3: '3',
  Digit4: '4',
  Digit5: '5',
  Digit6: '6',
  Digit7: '7',
  Digit8: '8',
  Digit9: '9',
  // Numpad numbers
  Numpad0: '0',
  Numpad1: '1',
  Numpad2: '2',
  Numpad3: '3',
  Numpad4: '4',
  Numpad5: '5',
  Numpad6: '6',
  Numpad7: '7',
  Numpad8: '8',
  Numpad9: '9',
  // Letters
  KeyA: 'a',
  KeyB: 'b',
  KeyC: 'c',
  KeyD: 'd',
  KeyE: 'e',
  KeyF: 'f',
  KeyG: 'g',
  KeyH: 'h',
  KeyI: 'i',
  KeyJ: 'j',
  KeyK: 'k',
  KeyL: 'l',
  KeyM: 'm',
  KeyN: 'n',
  KeyO: 'o',
  KeyP: 'p',
  KeyQ: 'q',
  KeyR: 'r',
  KeyS: 's',
  KeyT: 't',
  KeyU: 'u',
  KeyV: 'v',
  KeyW: 'w',
  KeyX: 'x',
  KeyY: 'y',
  KeyZ: 'z',
  // Punctuation
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Backquote: '`',
  Comma: ',',
  Period: '.',
  Slash: '/',
  // Special keys
  Space: ' ',
  Enter: 'Enter',
  Escape: 'Escape',
  Backspace: 'Backspace',
  Tab: 'Tab',
  Delete: 'Delete',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  // Function keys
  F1: 'F1',
  F2: 'F2',
  F3: 'F3',
  F4: 'F4',
  F5: 'F5',
  F6: 'F6',
  F7: 'F7',
  F8: 'F8',
  F9: 'F9',
  F10: 'F10',
  F11: 'F11',
  F12: 'F12',
};

// Build reverse lookup from base key to code for matching KeyboardEvent.code.
// Some physical keys share a base key (e.g. Digit1 and Numpad1), so keep the
// first code as the canonical code for that base key.
export const baseKeyToCode: Record<string, string> = {};
for (const [code, baseKey] of Object.entries(codeToBaseKey)) {
  baseKeyToCode[baseKey] ??= code;
}

// Get the base key from a keyboard event (uses code for consistent physical key)
export function getBaseKeyFromEvent(event: KeyboardEvent): string {
  // Try to get base key from code first (handles Shift+2 -> '2' instead of '!')
  const baseKey = codeToBaseKey[event.code];
  if (baseKey) {
    return baseKey;
  }
  // Fall back to event.key for unmapped keys
  return event.key;
}

// Build a keybinding string from a key and modifier state
export function buildKeybindingString(
  key: string,
  modifiers: { ctrl?: boolean; alt?: boolean; shift?: boolean },
): string {
  let result = '';
  if (modifiers.ctrl) result += MODIFIER_PREFIXES.ctrl;
  if (modifiers.alt) result += MODIFIER_PREFIXES.alt;
  if (modifiers.shift) result += MODIFIER_PREFIXES.shift;
  result += key;
  return result;
}

// Build a keybinding string directly from a keyboard event
export function buildPhysicalKeybindingFromEvent(event: KeyboardEvent): string {
  const baseKey = getBaseKeyFromEvent(event);
  return buildKeybindingString(baseKey, {
    ctrl: event.ctrlKey,
    alt: event.altKey,
    shift: event.shiftKey,
  });
}

// Shift can be part of typing the plus character, depending on keyboard layout.
function isPlusShortcut(event: KeyboardEvent): boolean {
  return event.key === '+' && !event.ctrlKey && !event.altKey;
}

export function buildKeybindingFromEvent(event: KeyboardEvent): string {
  return isPlusShortcut(event) ? '+' : buildPhysicalKeybindingFromEvent(event);
}

// Parse a keybinding string into its components
export function parseKeybindingString(keybinding: string | undefined | null): {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
} {
  if (!keybinding) {
    return { key: '', ctrl: false, alt: false, shift: false };
  }

  let remaining = keybinding;
  const ctrl = remaining.startsWith(MODIFIER_PREFIXES.ctrl);
  if (ctrl) remaining = remaining.slice(MODIFIER_PREFIXES.ctrl.length);

  const alt = remaining.startsWith(MODIFIER_PREFIXES.alt);
  if (alt) remaining = remaining.slice(MODIFIER_PREFIXES.alt.length);

  const shift = remaining.startsWith(MODIFIER_PREFIXES.shift);
  if (shift) remaining = remaining.slice(MODIFIER_PREFIXES.shift.length);

  return { key: remaining, ctrl, alt, shift };
}

// Check if a keyboard event matches a keybinding string
export function matchesKeybinding(event: KeyboardEvent, keybinding: string): boolean {
  if (keybinding === '+') return isPlusShortcut(event);
  const parsed = parseKeybindingString(keybinding);
  return (
    getBaseKeyFromEvent(event) === parsed.key &&
    event.ctrlKey === parsed.ctrl &&
    event.altKey === parsed.alt &&
    event.shiftKey === parsed.shift
  );
}

// Check if a keyboard event matches a registered keybind
export function matchKeybinding(event: KeyboardEvent, keybind: RegisteredKeybind): boolean {
  if (keybind.displayText === '+') return isPlusShortcut(event);
  return (
    event.code === keybind.code &&
    event.ctrlKey === keybind.ctrlKey &&
    event.altKey === keybind.altKey &&
    event.shiftKey === keybind.shiftKey
  );
}

const singleKeyDisplayNames: Record<string, string> = {
  Enter: 'Enter',
  Escape: 'Esc',
  ' ': 'Space',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Tab: 'Tab',
  Shift: 'Shift',
  Control: 'Ctrl',
  Alt: 'Alt',
  Backspace: 'Backspace',
  Delete: 'Delete',
  Home: 'Home',
  End: 'End',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
};

// Helper to get display name for a key (full version)
export function getKeyDisplayName(keybinding: string | RegisteredKeybind | undefined | null): string {
  const displayText = typeof keybinding === 'object' && keybinding !== null ? keybinding.displayText : keybinding;
  if (!displayText) return '';
  const parsed = parseKeybindingString(displayText);
  let result = '';
  if (parsed.ctrl) result += 'Ctrl+';
  if (parsed.alt) result += 'Alt+';
  if (parsed.shift) result += 'Shift+';
  result += singleKeyDisplayNames[parsed.key] || parsed.key?.toUpperCase();
  return result;
}

// Helper to get short display name for a key (compact version for UI previews)
export function getKeyShortDisplayName(keybinding: string | RegisteredKeybind | undefined | null): string {
  const displayText = typeof keybinding === 'object' && keybinding !== null ? keybinding.displayText : keybinding;
  if (!displayText) return '';
  const parsed = parseKeybindingString(displayText);
  let result = '';
  if (parsed.ctrl) result += 'C+';
  if (parsed.alt) result += 'A+';
  if (parsed.shift) result += 'S+';
  result += singleKeyDisplayNames[parsed.key] || parsed.key?.toUpperCase();
  return result;
}

// Check if a key is a modifier key (not allowed as standalone binding)
export function isModifierKey(key: string): boolean {
  return ['Shift', 'Control', 'Alt', 'Meta'].includes(key);
}

// Validate if a key is allowed for binding
export function isKeyAllowed(key: string): boolean {
  const disallowedKeys = [
    'F5', // Refresh
    'F11', // Fullscreen
    'F12', // Dev tools
    'Meta', // Windows/Cmd key
    'Shift', // Modifier keys alone not allowed
    'Control',
    'Alt',
  ];

  return !disallowedKeys.includes(key);
}

// Get all keybindings by category
export function getKeybindingsByCategory(category: KeybindingCategory): KeybindingDefinition[] {
  return keybindingDefinitions.filter((def) => def.category === category);
}
