import {
  flattenTranslations,
  isRecord,
  parseLegacyKey,
  translationIdentity,
} from '../../../shared/translations/format';
import { exportTranslationFile, loadTranslationTemplate } from '../../util/translationFiles';
import { Adb } from '@mui/icons-material';
import { diaoGianLiangTiaoII } from '../../data/tournament/configs/diaoGianLiangTiaoII';
import {
  debugCraftingBracket,
  debugMixedBracket,
} from '../../data/tournament/configs/debugBrackets';
import { formationNodes, getNodeRole } from '../../data/formations/formationNodes';
import { FormationGlyphId, FormationNodeId } from '../../types/formation';
import { Box, IconButton, Popover, Portal, TextField, Typography } from '@mui/material';
import { PropsWithChildren, useContext, useEffect, useRef, useState } from 'react';
import { ReactReduxContext, useDispatch, useSelector } from 'react-redux';
import { craftingTechniques } from '../../data/crafting/allActions';

import { meridianCleansingNeedle } from '../../data/items/breakthrough/meridianOpening';
import { items } from '../../data/items/items';
import { recipes } from '../../data/items/recipes/recipes';

import { monsters } from '../../data/monsters/monsters';

import { techniques } from '../../data/techniques/techniques';
import { newGameTutorials, tutorials } from '../../data/tutorial/tutorials';
import type { AppDispatch, RootState } from '../../store';
import { initAuction, initAuctionItem } from '../../store/slices/auctionSlice';
import {
  clearAllIncursions,
  forgeStat,
  updateBreakthrough,
} from '../../store/slices/breakthroughSlice';
import { advanceDays } from '../../store/slices/calendarSlice';
import { addCharacterApproval, updateCharacters } from '../../store/slices/charactersSlice';
import { clearBattle } from '../../battle/progressionCommands';
import { cleanupCombat } from '../../store/slices/combatSlice';
import { clearCrafting } from '../../store/slices/crafting/craftingSlice';
import { endEvent, startEvent } from '../../store/slices/event/eventSlice';
import { markExploration, setFlag, setFlags } from '../../store/slices/gameDataSlice';
import {
  addFavour,
  addItem,
  addItemBatch,
  addMoney,
  addRecipeBatch,
  clearInvalidItems,
  clearInventory,
  removeItem,
} from '../../store/slices/inventorySlice';
import {
  recordAddBattlesense,
  recordAddCraftskill,
  recordAddFavour,
  recordAddMoney,
  recordAddQi,
} from '../../store/slices/monthSlice';
import {
  addCraftingTechnique,
  addCraftingTechniqueBatch,
  addTechnique,
  addTechniqueBatch,
  increasePhysicalStat,
  removeCraftingTechnique,
  removeTechnique,
  updatePlayer,
} from '../../store/slices/playerSlice';
import { addQuest } from '../../store/slices/questSlice';
import { replaceSectState } from '../../store/slices/sectSlice';
import { clearTutorial, resetTutorial } from '../../store/slices/tutorialSlice';
import { EnemyEntity, Stance } from '../../types/entity';
import { Technique } from '../../types/technique';
import { GameEvent } from '../../types/event';
import { reputationTierToReputation } from '../../types/stat';
import { isSectRank } from '../../types/sect';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';

import { evalExp } from '../../util/evalExpNoFloor';
import { attemptAddQi, getBreakthroughQi } from '../../util/getMaxQi';
import { getNumericReward } from '../../util/getNumericReward';
import { getExplorationUnlockFlag } from '../../util/locationUtils';
import { produceAuction } from '../../util/produceAuction';
import { resetPlayerHp } from '../../util/resetPlayerHp';
import { modTranslationsRegistry } from '../../mod/modTranslationsRegistry';
import { IsDebugContext } from '../contexts/isDebug/IsDebugContext';
import { GameButton } from '../mui/GameButton';
import { NumericField } from '../mui/NumericField';
import { SelectField } from '../mui/SelectField';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import { GameDialog } from './GameDialog';
import { cleanupTournament } from '../../store/slices/tournamentSlice';
import { characterMap } from '../../data/characters/characters';
import { locationMap, locations } from '../../data/locations/locations';
import { quests } from '../../data/quests/quests';
import { useGameFlags } from '../hooks/useGameFlags';
import { cleanupDualCultivation } from '../../store/slices/dualCultivationSlice';
import { guilds } from '../../data/guilds/guilds';
import { updateGuildState } from '../../store/slices/guildSlice';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { battleLengthToTTK, difficultyToDamage } from '../../util/battleLengthToTTK';
import { getExpectedBonusHp } from '../../util/battleLengthToTTK';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getScaledStat } from '../../util/entityUtils';
import { expectedDefensePerSkin, expectedHpPerFlesh } from '../../types/stat';
import { realms, realmProgress } from '../../types/realm';
import { PlayerEntity } from '../../types/entity';
import { advancingFist } from '../../data/techniques/fist/1/advancingFist';
import { getExpectedPlayerPower } from '../../util/getExpectedPlayerPower';
import { beginRound, advanceRound, initCombat } from '../../combat/combatActions';
import { CurrentCombatState } from '../../types/combat';
import { updateEnemyStance } from '../../combat/enemyBehaviour';
import { alpha, alphaPlus } from '../../util/alphaBuff';
import {
  advanceMysticalRegion,
  cleanupMysticalRegion,
} from '../../store/slices/mysticalRegionSlice';
import { sexes } from '../../types/entity';
import { getPlayerImageOptions } from '../../util/getPlayerImages';
import Prando from 'prando';
import { KeybindingContext, KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { CombatState } from '../../types/reduxState';
import { UIVisibilityContext } from '../contexts/uiVisibility/uiVisibilityContext';
import { GameSettings } from '../contexts/gameSettings/gameSettingsContext';
import { getDebugButtonPosition } from './debugButtonPosition';
import { t } from '../../util/translation';
import { useTranslation } from '../contexts/translation/useTranslation';
import { languageNames } from '../../util/languageNames';
import { realmbreaker } from '../../util/realmbreaker';
import { twisted } from '../../util/twisted';
import { cleanupExpedition } from '../../store/slices/expeditionSlice';
import { nineMountainSectName } from '../../data/locations/locationNames';
import { getDebugImmortal, setDebugImmortal } from '../../util/debugImmortal';
import { debugSkipRealms, skipToRealm } from './debugRealmSkip';
import { realmToName } from '../../types/realm';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';

const setNestedValue = (obj: unknown, path: ReadonlyArray<string>, value: unknown): unknown => {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const idx = Number(head);
    const next = [...obj];
    next[idx] = setNestedValue(obj[idx], rest, value);
    return next;
  }
  if (obj !== null && typeof obj === 'object') {
    const rec = obj as Record<string, unknown>;
    return { ...rec, [head]: setNestedValue(rec[head], rest, value) };
  }
  return value;
};

interface JsonNodeProps {
  keyName: string | null;
  value: unknown;
  depth: number;
  path: ReadonlyArray<string>;
  onUpdate: (path: ReadonlyArray<string>, value: unknown) => void;
}

const JsonNode: React.FC<JsonNodeProps> = ({ keyName, value, depth, path, onUpdate }) => {
  const [isCollapsed, setIsCollapsed] = useState(depth > 1);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');

  const keyEl = keyName !== null ? <span style={{ color: '#9cdcfe' }}>{keyName}: </span> : null;

  const commitEdit = () => {
    const trimmed = editText.trim();
    let newValue: unknown;
    if (trimmed === 'null') newValue = null;
    else if (trimmed === 'true') newValue = true;
    else if (trimmed === 'false') newValue = false;
    else if (trimmed !== '' && !isNaN(Number(trimmed))) newValue = Number(trimmed);
    else newValue = trimmed;
    onUpdate(path, newValue);
    setIsEditing(false);
  };

  const startEdit = (raw: unknown) => {
    setEditText(raw === null ? 'null' : typeof raw === 'string' ? raw : String(raw));
    setIsEditing(true);
  };

  const renderPrimitive = (color: string, display: string, raw: unknown) => {
    if (isEditing) {
      return (
        <div
          style={{
            paddingLeft: depth * 16,
          }}
        >
          {keyEl}
          <input
            autoFocus
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitEdit();
              }
              if (e.key === 'Escape') {
                e.preventDefault();
                setIsEditing(false);
              }
            }}
            style={{
              background: '#2d2d2d',
              color,
              border: '1px solid #777',
              fontFamily: 'monospace',
              fontSize: '12px',
              padding: '1px 4px',
              outline: 'none',
              minWidth: '80px',
              width: `${Math.max(editText.length + 2, 8)}ch`,
            }}
          />
        </div>
      );
    }
    return (
      <div
        style={{
          paddingLeft: depth * 16,
        }}
      >
        {keyEl}
        <span
          style={{
            color,
            cursor: 'text',
            borderBottom: '1px dotted #555',
          }}
          onClick={() => startEdit(raw)}
          title="Click to edit"
        >
          {display}
        </span>
      </div>
    );
  };

  if (value === null) return renderPrimitive('#569cd6', 'null', null);
  if (typeof value === 'boolean') return renderPrimitive('#569cd6', String(value), value);
  if (typeof value === 'number') return renderPrimitive('#b5cea8', String(value), value);
  if (typeof value === 'string') return renderPrimitive('#ce9178', `"${value}"`, value);

  if (Array.isArray(value)) {
    return (
      <div
        style={{
          paddingLeft: depth * 16,
        }}
      >
        <span
          onClick={() => setIsCollapsed((c) => !c)}
          style={{ cursor: 'pointer', userSelect: 'none', color: '#d4d4d4' }}
        >
          {keyEl}
          <span style={{ color: '#ffd700' }}>{isCollapsed ? '▶' : '▼'} </span>
          <span>[{isCollapsed ? ` ${value.length} items ` : ''}]</span>
        </span>
        {!isCollapsed &&
          value.map((item, i) => (
            <JsonNode
              key={i}
              keyName={String(i)}
              value={item}
              depth={depth + 1}
              path={[...path, String(i)]}
              onUpdate={onUpdate}
            />
          ))}
      </div>
    );
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value as Record<string, unknown>);
    return (
      <div
        style={{
          paddingLeft: depth * 16,
        }}
      >
        <span
          onClick={() => setIsCollapsed((c) => !c)}
          style={{ cursor: 'pointer', userSelect: 'none', color: '#d4d4d4' }}
        >
          {keyEl}
          <span style={{ color: '#ffd700' }}>{isCollapsed ? '▶' : '▼'} </span>
          <span>
            {'{'}
            {isCollapsed ? ` ${keys.length} keys ` : ''}
            {isCollapsed ? '}' : ''}
          </span>
        </span>
        {!isCollapsed &&
          keys.map((k) => (
            <JsonNode
              key={k}
              keyName={k}
              value={(value as Record<string, unknown>)[k]}
              depth={depth + 1}
              path={[...path, k]}
              onUpdate={onUpdate}
            />
          ))}
        {!isCollapsed && (
          <div
            style={{
              paddingLeft: depth * 16,
              color: '#d4d4d4',
            }}
          >
            {'}'}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        paddingLeft: depth * 16,
      }}
    >
      {keyEl}
      <span style={{ color: '#d4d4d4' }}>{String(value)}</span>
    </div>
  );
};

export const DebugComponent: React.FC<PropsWithChildren> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const ref = useRef<HTMLButtonElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [open, setOpen] = useState<boolean>(false);

  const keyState = useContext(KeyStateContext);
  const { hideUI } = useContext(UIVisibilityContext);
  const { hideBugReportButton } = useContext(GameSettings);
  const reduxContext = useContext(ReactReduxContext);
  const keybindingContext = useContext(KeybindingContext);
  const { availableLanguages } = useTranslation();

  const location = useSelector((state: RootState) => state.location);
  const player = useSelector((state: RootState) => state.player);
  const gameData = useSelector((state: RootState) => state.gameData);
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const charactersState = useSelector((state: RootState) => state.characters);
  const guild = useSelector((state: RootState) => state.guild);
  const sect = useSelector((state: RootState) => state.sect);
  const currentScreen = useSelector((state: RootState) => determineCurrentScreen(state));
  const isCombat = currentScreen === 'combat';
  const [battleDebugTarget, setBattleDebugTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (currentScreen !== 'battles') {
      setBattleDebugTarget(null);
      return;
    }
    const updateTarget = () =>
      setBattleDebugTarget(document.getElementById('battle-debug-control'));
    updateTarget();
    const observer = new MutationObserver(updateTarget);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [currentScreen]);

  /** Drops the player straight into a bracket, wrapped in the bare event a tournament
   *  step needs. Used for the content bracket and for the debug-only round-kind brackets. */
  const spawnTournament = (tournamentId: string) => {
    const event: GameEvent = {
      location: '',
      steps: [
        { kind: 'text', text: 'Begin tournament' },
        { kind: 'tournament', tournamentId, victory: [], defeat: [] },
      ],
    };
    dispatch(startEvent({ player: player.player, gameEvent: event }));
    setOpen(false);
  };

  const [showCalender, setShowCalender] = useState<boolean>(false);
  const [showSkipRealm, setShowSkipRealm] = useState(false);
  const [showProgression, setShowProgression] = useState<boolean>(false);
  const [showAddItem, setShowAddItem] = useState<boolean>(false);
  const [showTechs, setShowTechs] = useState<boolean>(false);
  const [showSpawnCombat, setShowSpawnCombat] = useState<boolean>(false);
  const [showSetFlag, setShowSetFlag] = useState<boolean>(false);
  const [showCharacter, setShowCharacter] = useState<boolean>(false);
  const [showQuest, setShowQuest] = useState<boolean>(false);
  const [showGuild, setShowGuild] = useState<boolean>(false);
  const [showMonsterTest, setShowMonsterTest] = useState<boolean>(false);
  const [showCombatFairnessTest, setShowCombatFairnessTest] = useState<boolean>(false);
  const [showStanceValidityTest, setShowStanceValidityTest] = useState<boolean>(false);
  const [showTranslations, setShowTranslations] = useState<boolean>(false);
  const [showGameState, setShowGameState] = useState<boolean>(false);
  const [showResetTutorial, setShowResetTutorial] = useState<boolean>(false);
  const [selectedTutorial, setSelectedTutorial] = useState<string | undefined>(undefined);
  const [gameStateEditObject, setGameStateEditObject] = useState<unknown>(null);
  const [gameStateEditError, setGameStateEditError] = useState<string | null>(null);

  const [selectedTranslationLang, setSelectedTranslationLang] = useState<string>('ru');
  const [selectedModForTranslation, setSelectedModForTranslation] = useState<string>('');
  const [selectedModTranslationLang, setSelectedModTranslationLang] = useState<string>('');

  const [selectedItem, setSelectedItem] = useState<string | undefined>(undefined);
  const [itemCount, setItemCount] = useState<number>(1);
  const [itemQuality, setItemQuality] = useState<number>(0);
  const [itemPotential, setItemPotential] = useState<number>(0);
  const [selectedTechnique, setSelectedTechnique] = useState<string | undefined>(undefined);
  const [selectedCraftingTechnique, setSelectedCraftingTechnique] = useState<string | undefined>(
    undefined,
  );

  const [selectedEnemy, setSelectedEnemy] = useState<string | undefined>(undefined);
  const [enemyCount, setEnemyCount] = useState<number>(1);
  const [selectedRealm, setSelectedRealm] = useState<string>('bodyForging');
  const [monsterTestMode, setMonsterTestMode] = useState<'single' | 'realm'>('single');
  const [monsterTestResults, setMonsterTestResults] = useState<
    Array<{
      name: string;
      ttk: number;
      expectedTtk: number;
      damage: number;
      expectedDamage: number;
    }>
  >([]);
  const [isTestingMonsters, setIsTestingMonsters] = useState<boolean>(false);
  const [monsterTestProgress, setMonsterTestProgress] = useState<{
    current: number;
    total: number;
  }>({ current: 0, total: 0 });
  const [fairnessTestResults, setFairnessTestResults] = useState<
    Array<{
      enemy1Name: string;
      enemy2Name: string;
      realm: string;
      realmProgress: string;
      fight1WinnerSide: 'player' | 'enemy' | 'timeout';
      fight1Rounds: number;
      fight1WinnerHpPercent: number;
      fight2WinnerSide: 'player' | 'enemy' | 'timeout';
      fight2Rounds: number;
      fight2WinnerHpPercent: number;
      isFair: boolean;
      issueType?: 'player-bias' | 'enemy-bias';
    }>
  >([]);
  const [isTestingFairness, setIsTestingFairness] = useState<boolean>(false);
  const [fairnessTestProgress, setFairnessTestProgress] = useState<{
    current: number;
    total: number;
  }>({ current: 0, total: 0 });
  const [stanceValidityResults, setStanceValidityResults] = useState<
    Array<{
      entityName: string;
      realm: string;
      realmProgress: string;
      failures: Array<{
        round: number;
        stanceName: string;
        techniqueName: string;
        error: string;
      }>;
    }>
  >([]);
  const [isTestingStanceValidity, setIsTestingStanceValidity] = useState<boolean>(false);
  const [stanceValidityProgress, setStanceValidityProgress] = useState<{
    current: number;
    total: number;
  }>({ current: 0, total: 0 });

  const [selectedQuest, setSelectedQuest] = useState<string | undefined>(undefined);
  const [selectedCharacter, setSelectedCharacter] = useState<string | undefined>(undefined);
  const [selectedGuild, setSelectedGuild] = useState<string | undefined>(undefined);

  const [flagName, setFlagName] = useState<string>('');
  const [flagValue, setFlagValue] = useState<string>('1');
  const [flagSearchFilter, setFlagSearchFilter] = useState<string>('');

  const [immortalEnabled, setImmortalEnabled] = useState<boolean>(getDebugImmortal());

  const isDev = useContext(IsDebugContext);

  const { flags } = useGameFlags();

  // Monster balance testing functions
  const setupCombatState = (enemy: EnemyEntity): CombatState => {
    const stance: string[] = [];
    for (let i = 0; i < getTechniqueSlots(enemy.realm); i++) {
      stance.push(advancingFist.name);
    }

    const playerEntity: PlayerEntity = {
      imageIndex: 0,
      realm: 'bodyForging',
      realmProgress: 'Early',
      qi: 0,
      hp: getScaledStat(enemy.realm, 'Early', expectedHpPerFlesh),
      sex: 'male',
      forename: '',
      surname: '',
      physicalStats: {
        eyes: 0,
        meridians: 10 + (realms.indexOf(enemy.realm) - 1) * 0.75,
        dantian: 10 + (realms.indexOf(enemy.realm) - 1) * 0.75,
        muscles: 10 + (realms.indexOf(enemy.realm) - 1) * 0.75,
        digestion: 10 + (realms.indexOf(enemy.realm) - 1) * 0.75,
        flesh: 10 + (realms.indexOf(enemy.realm) - 1) * 0.75,
      },
      socialStats: {
        battlesense: 0,
        craftskill: 0,
        age: 0,
        lifespan: 100,
        charisma: 0,
        artefactslots: 0,
        talismanslots: 0,
        condenseEfficiency: 0,
        pillsPerRound: 1,
        pillReplication: 0,
      },
      affinities: {
        weapon: 0,
        blood: 0,
        fist:
          (realms.indexOf(enemy.realm) - 1 + realmProgress.indexOf(enemy.realmProgress) / 3) * 20,
        celestial: 0,
        cloud: 0,
        blossom: 0,
        none: 0,
      },
      stances: [
        {
          name: 'attack',
          techniques: stance,
        },
      ],
      reputation: {},
      knownTechniques: [{ name: advancingFist.name }],
      clothing: undefined,
      talismans: [],
      artefacts: [],
      cauldron: undefined,
      flame: undefined,
      mount: undefined,
      craftingLoadout: [],
      craftingTechniques: [],
      destiny: [],
      background: [],
    };

    const playerCombatEntity = createPlayerCombatEntity(playerEntity, breakthrough);
    playerCombatEntity.stats.power = getExpectedPlayerPower(enemy.realm, enemy.realmProgress);
    playerCombatEntity.stats.maxhp =
      getScaledStat(enemy.realm, enemy.realmProgress, expectedHpPerFlesh) *
      getExpectedBonusHp(enemy.realm, enemy.realmProgress);
    playerCombatEntity.stats.hp = playerCombatEntity.stats.maxhp;
    playerCombatEntity.stats.defense = getScaledStat(
      enemy.realm,
      enemy.realmProgress,
      expectedDefensePerSkin,
    );
    playerCombatEntity.realm = enemy.realm;
    playerCombatEntity.realmProgress = enemy.realmProgress;

    const testTechnique: Technique = {
      name: 'Test Attack',
      icon: 'none',
      type: 'none',
      effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
    };
    const pureDamageSlot: Stance = {
      name: 'attack',
      techniques: Array.from({ length: getTechniqueSlots(enemy.realm) }, () => testTechnique),
    };
    playerCombatEntity.stance = pureDamageSlot;
    playerCombatEntity.stances = [pureDamageSlot];

    const enemyCombatState = createEnemyCombatEntity(enemy, flags);

    const combatState: CombatState = {
      player: playerEntity,
      playerState: playerCombatEntity,
      breakthrough: undefined,
      enemies: [enemy],
      enemyState: enemyCombatState,
      background: '',
      screenEffect: 'rain',
    };

    return combatState;
  };

  const executeRound = (
    combatState: CurrentCombatState,
  ): { playerDam: number; combatState: CurrentCombatState } => {
    combatState = beginRound(combatState);

    const initialPlayerHp = combatState.playerState!.stats.hp;
    while (combatState.roundState?.roundQueue?.length) {
      combatState = advanceRound(combatState);
    }

    const finalPlayerHp = combatState.playerState!.stats.hp;

    const resetState = { ...combatState };
    resetState.playerState = { ...combatState.playerState! };
    resetState.playerState.stats = { ...combatState.playerState!.stats };
    resetState.playerState.stats.hp = combatState.playerState!.stats.maxhp;

    return {
      playerDam: initialPlayerHp - finalPlayerHp,
      combatState: resetState,
    };
  };

  const testMonsterDifficulty = (enemy: EnemyEntity) => {
    // Validate stance rotation
    for (const stance of enemy.stanceRotation || []) {
      switch (stance.kind) {
        case 'single':
          if (!enemy.stances.find((e) => e.name === stance.stance)) {
            console.error(`${enemy.name} does not have a stance named ${stance.stance}`);
          }
          break;
        case 'random':
          for (const s of stance.stances) {
            if (!enemy.stances.find((e) => e.name === s)) {
              console.error(`${enemy.name} does not have a stance named ${s}`);
            }
            break;
          }
          break;
      }
    }

    // Validate rotation overrides
    for (const stance of enemy.rotationOverrides || []) {
      switch (stance.kind) {
        case 'single':
          if (!enemy.stances.find((e) => e.name === stance.stance)) {
            console.error(`${enemy.name} does not have a stance named ${stance.stance}`);
          }
          break;
      }
    }

    let combatState = initCombat(setupCombatState(enemy), {}, []);

    let totalPlayerDam = 0;
    let i = 0;
    for (; i < 30; i++) {
      const result = executeRound(combatState);
      combatState = result.combatState;

      totalPlayerDam += result.playerDam;

      if ((combatState.enemyState?.stats.hp ?? 0) <= 0) {
        break;
      }
    }

    const expectedTTK = battleLengthToTTK(enemy.battleLength || 'medium');
    const expectedDamage = difficultyToDamage(enemy.difficulty || 'medium');
    const actualDamage = totalPlayerDam / combatState.playerState!.stats.maxhp;

    return {
      name: enemy.name,
      realm: enemy.realm,
      realmProgress: enemy.realmProgress,
      expectedTtk: expectedTTK,
      ttk: i + 1,
      expectedDamage: Math.floor(expectedDamage * 100),
      damage: Math.floor(actualDamage * 100),
    };
  };

  const runMonsterBalanceTest = async () => {
    setIsTestingMonsters(true);
    setMonsterTestResults([]);

    try {
      // Build combined list of monsters and characters
      let allMonsters = [...monsters];
      for (const character of Object.values(characterMap)) {
        for (const def of character.definitions) {
          for (const stats of def.stats) {
            const enemy: EnemyEntity = {
              ...stats.stats,
              realm: def.realm,
              realmProgress: def.realmProgress,
              isCharacter: true,
              name: t(character.displayName ?? character.name),
              image: character.image,
              imageScale: character.imageScale ?? 1,
            };
            allMonsters.push(enemy);
          }
        }
      }

      let monstersToTest: EnemyEntity[] = [];

      if (monsterTestMode === 'single' && selectedEnemy) {
        const enemyObj = allMonsters.find(
          (m) => `${m.name}$$${m.realm}${m.realmProgress}` === selectedEnemy,
        );
        if (enemyObj) {
          monstersToTest = [enemyObj];
        }
      } else if (monsterTestMode === 'realm') {
        monstersToTest = allMonsters.filter((m) => m.realm === selectedRealm);
      }

      setMonsterTestProgress({ current: 0, total: monstersToTest.length });

      const results: ReturnType<typeof testMonsterDifficulty>[] = [];
      for (let i = 0; i < monstersToTest.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        const result = testMonsterDifficulty(monstersToTest[i]);
        results.push(result);
        setMonsterTestProgress({
          current: i + 1,
          total: monstersToTest.length,
        });
      }

      setMonsterTestResults(
        results.map((r) => ({
          name: r.name,
          ttk: r.ttk,
          expectedTtk: r.expectedTtk,
          damage: r.damage,
          expectedDamage: r.expectedDamage,
        })),
      );
    } finally {
      setIsTestingMonsters(false);
      setMonsterTestProgress({ current: 0, total: 0 });
    }
  };

  const setupEnemyVsEnemyCombat = (enemy1: EnemyEntity, enemy2: EnemyEntity): CombatState => {
    const playerEntity: PlayerEntity = {
      imageIndex: 0,
      realm: enemy1.realm,
      realmProgress: enemy1.realmProgress,
      qi: 0,
      hp: 10000,
      sex: 'male',
      forename: enemy1.name,
      surname: '',
      physicalStats: {
        eyes: 0,
        meridians: 10,
        dantian: 10,
        muscles: 10,
        digestion: 10,
        flesh: 10,
      },
      socialStats: {
        battlesense: 0,
        craftskill: 0,
        age: 0,
        lifespan: 100,
        charisma: 0,
        artefactslots: 0,
        talismanslots: 0,
        condenseEfficiency: 0,
        pillsPerRound: 1,
        pillReplication: 0,
      },
      affinities: {
        weapon: 0,
        blood: 0,
        fist: 0,
        celestial: 0,
        cloud: 0,
        blossom: 0,
        none: 0,
      },
      stances: [],
      reputation: {},
      knownTechniques: [],
      clothing: undefined,
      talismans: [],
      artefacts: [],
      cauldron: undefined,
      flame: undefined,
      mount: undefined,
      craftingLoadout: [],
      craftingTechniques: [],
      destiny: [],
      background: [],
    };

    const playerCombatEntity = createEnemyCombatEntity(enemy1, flags);
    const enemyCombatState = createEnemyCombatEntity(enemy2, flags);

    const combatState: CombatState = {
      player: playerEntity,
      playerState: playerCombatEntity,
      breakthrough: undefined,
      enemies: [enemy2],
      enemyState: enemyCombatState,
      background: '',
      screenEffect: 'rain',
    };

    return combatState;
  };

  const simulateCombat = (
    enemy1: EnemyEntity,
    enemy2: EnemyEntity,
  ): {
    winnerSide: 'player' | 'enemy' | 'timeout';
    rounds: number;
    winnerHpPercent: number;
  } => {
    let combatState = initCombat(setupEnemyVsEnemyCombat(enemy1, enemy2), {}, []);

    let rounds = 0;
    for (; rounds < 25; rounds++) {
      updateEnemyStance(enemy1, combatState.playerState!, combatState.enemyState!, combatState);
      updateEnemyStance(enemy2, combatState.enemyState!, combatState.playerState!, combatState);

      combatState = beginRound(combatState);

      while (combatState.roundState?.roundQueue?.length) {
        combatState = advanceRound(combatState);
      }

      if ((combatState.enemyState?.stats.hp ?? 0) <= 0) {
        return {
          winnerSide: 'player',
          rounds: rounds + 1,
          winnerHpPercent: Math.floor(
            ((combatState.playerState?.stats.hp ?? 0) /
              (combatState.playerState?.stats.maxhp ?? 1)) *
              100,
          ),
        };
      }

      if ((combatState.playerState?.stats.hp ?? 0) <= 0) {
        return {
          winnerSide: 'enemy',
          rounds: rounds + 1,
          winnerHpPercent: Math.floor(
            ((combatState.enemyState?.stats.hp ?? 0) / (combatState.enemyState?.stats.maxhp ?? 1)) *
              100,
          ),
        };
      }
    }

    return {
      winnerSide: 'timeout',
      rounds: 50,
      winnerHpPercent: 0,
    };
  };

  const runCombatFairnessTest = async () => {
    setIsTestingFairness(true);
    setFairnessTestResults([]);

    try {
      const results: Array<{
        enemy1Name: string;
        enemy2Name: string;
        realm: string;
        realmProgress: string;
        fight1WinnerSide: 'player' | 'enemy' | 'timeout';
        fight1Rounds: number;
        fight1WinnerHpPercent: number;
        fight2WinnerSide: 'player' | 'enemy' | 'timeout';
        fight2Rounds: number;
        fight2WinnerHpPercent: number;
        isFair: boolean;
        issueType?: 'player-bias' | 'enemy-bias';
      }> = [];

      const enemiesByRealm: Record<string, EnemyEntity[]> = {};
      for (const monster of monsters) {
        const key = `${monster.realm}-${monster.realmProgress}`;
        if (!enemiesByRealm[key]) {
          enemiesByRealm[key] = [];
        }
        if (monster.stances.length === 0) {
          continue;
        }
        enemiesByRealm[key].push(monster);
      }

      const testsToRun: Array<{ enemy1: EnemyEntity; enemy2: EnemyEntity }> = [];

      for (const [, enemiesInRealm] of Object.entries(enemiesByRealm)) {
        if (enemiesInRealm.length < 2) {
          continue;
        }

        const numTests = Math.min(
          5,
          Math.floor((enemiesInRealm.length * (enemiesInRealm.length - 1)) / 2),
        );

        const testedPairs = new Set<string>();
        let testsRun = 0;

        while (testsRun < numTests) {
          const idx1 = Math.floor(Math.random() * enemiesInRealm.length);
          let idx2 = Math.floor(Math.random() * enemiesInRealm.length);

          while (idx2 === idx1) {
            idx2 = Math.floor(Math.random() * enemiesInRealm.length);
          }

          const enemy1 = enemiesInRealm[idx1];
          const enemy2 = enemiesInRealm[idx2];

          const pairKey = [enemy1.name, enemy2.name].sort().join('-');
          if (testedPairs.has(pairKey)) {
            continue;
          }
          testedPairs.add(pairKey);

          testsToRun.push({ enemy1, enemy2 });
          testsRun++;
        }
      }

      setFairnessTestProgress({ current: 0, total: testsToRun.length });

      for (let i = 0; i < testsToRun.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 0));

        const { enemy1, enemy2 } = testsToRun[i];

        const fight1 = simulateCombat(enemy1, enemy2);
        const fight2 = simulateCombat(enemy2, enemy1);

        const bothWonAsPlayer = fight1.winnerSide === 'player' && fight2.winnerSide === 'player';
        const bothWonAsEnemy = fight1.winnerSide === 'enemy' && fight2.winnerSide === 'enemy';
        const hasTimeout = fight1.winnerSide === 'timeout' || fight2.winnerSide === 'timeout';

        const isFair = !hasTimeout && fight1.winnerSide !== fight2.winnerSide;

        let issueType: 'player-bias' | 'enemy-bias' | undefined;
        if (!hasTimeout && !isFair) {
          if (bothWonAsPlayer) {
            issueType = 'player-bias';
          } else if (bothWonAsEnemy) {
            issueType = 'enemy-bias';
          }
        }

        results.push({
          enemy1Name: enemy1.name,
          enemy2Name: enemy2.name,
          realm: enemy1.realm,
          realmProgress: enemy1.realmProgress,
          fight1WinnerSide: fight1.winnerSide,
          fight1Rounds: fight1.rounds,
          fight1WinnerHpPercent: fight1.winnerHpPercent,
          fight2WinnerSide: fight2.winnerSide,
          fight2Rounds: fight2.rounds,
          fight2WinnerHpPercent: fight2.winnerHpPercent,
          isFair,
          issueType,
        });

        setFairnessTestProgress({ current: i + 1, total: testsToRun.length });
      }

      setFairnessTestResults(results);
    } finally {
      setIsTestingFairness(false);
      setFairnessTestProgress({ current: 0, total: 0 });
    }
  };

  const runStanceValidityTest = async () => {
    setIsTestingStanceValidity(true);
    setStanceValidityResults([]);

    try {
      // Build combined list of monsters and characters
      const allEntities: EnemyEntity[] = [...monsters];
      for (const character of Object.values(characterMap)) {
        for (const def of character.definitions) {
          for (const stats of def.stats) {
            const enemy: EnemyEntity = {
              ...stats.stats,
              realm: def.realm,
              realmProgress: def.realmProgress,
              isCharacter: true,
              name: `${character.displayName ?? character.name} (${def.realmProgress})`,
              image: character.image,
              imageScale: character.imageScale ?? 1,
            };
            allEntities.push(enemy);
          }
        }
      }

      setStanceValidityProgress({ current: 0, total: allEntities.length });

      const results: Array<{
        entityName: string;
        realm: string;
        realmProgress: string;
        failures: Array<{
          round: number;
          stanceName: string;
          techniqueName: string;
          error: string;
        }>;
      }> = [];

      for (let entityIndex = 0; entityIndex < allEntities.length; entityIndex++) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        const entity = allEntities[entityIndex];

        const failures: Array<{
          round: number;
          stanceName: string;
          techniqueName: string;
          error: string;
        }> = [];

        try {
          let combatState = initCombat(setupCombatState(entity), {}, []);

          for (let round = 0; round < 15; round++) {
            // Clear combat log to detect new failures
            const logLengthBefore = combatState.combatLog.length;

            // Get current stance BEFORE beginRound (this is the stance used for this round's techniques)
            const currentStanceName = combatState.enemyState?.stance?.name ?? 'unknown';

            combatState = beginRound(combatState);

            while (combatState.roundState?.roundQueue?.length) {
              combatState = advanceRound(combatState);
            }

            // Check combat log for failure messages
            const newLogs = combatState.combatLog.slice(logLengthBefore);
            for (const logEntry of newLogs) {
              const log = t(logEntry.message);
              // Check for failure patterns
              const failurePatterns = [
                /Failed: Insufficient (.+)/,
                /Failed: Excessive (.+)/,
                /Failed: Invalid stance position/,
                /techniques disabled/,
              ];

              for (const pattern of failurePatterns) {
                if (pattern.test(log)) {
                  // Try to extract technique name from nearby log entries (only enemy techniques)
                  let techniqueName = 'unknown';
                  for (let i = newLogs.indexOf(logEntry) - 1; i >= 0; i--) {
                    const techMatch = t(newLogs[i].message).match(/Enemy used <itm>(.+?)<\/itm>/);
                    if (techMatch) {
                      techniqueName = techMatch[1];
                      break;
                    }
                  }

                  failures.push({
                    round: round + 1,
                    stanceName: currentStanceName,
                    techniqueName,
                    error: log
                      .replace(/&nbsp;/g, '')
                      .replace(/<[^>]+>/g, '')
                      .trim(),
                  });
                  break;
                }
              }
            }

            // Stop if enemy died
            if ((combatState.enemyState?.stats.hp ?? 0) <= 0) {
              break;
            }

            // Reset player HP for next round
            if (combatState.playerState) {
              mutateCombatEntity(combatState.playerState, (e) => {
                e.stats.hp = e.stats.maxhp;
              });
            }
          }
        } catch (e) {
          // If combat setup or execution fails entirely, log it
          failures.push({
            round: 0,
            stanceName: 'setup',
            techniqueName: 'N/A',
            error: `Combat error: ${e instanceof Error ? e.message : String(e)}`,
          });
        }

        if (failures.length > 0) {
          results.push({
            entityName: entity.name,
            realm: entity.realm,
            realmProgress: entity.realmProgress,
            failures,
          });
        }

        setStanceValidityProgress({
          current: entityIndex + 1,
          total: allEntities.length,
        });
      }

      setStanceValidityResults(results);
    } finally {
      setIsTestingStanceValidity(false);
      // Keep total so "All stances passed" message can show
    }
  };

  const getCombatFairnessTestDialog = () => {
    if (!showCombatFairnessTest) {
      return;
    }

    const fairResults = fairnessTestResults.filter((r) => r.isFair);
    const timeoutResults = fairnessTestResults.filter(
      (r) => r.fight1WinnerSide === 'timeout' || r.fight2WinnerSide === 'timeout',
    );
    const unfairResults = fairnessTestResults.filter(
      (r) => !r.isFair && r.fight1WinnerSide !== 'timeout' && r.fight2WinnerSide !== 'timeout',
    );

    const totalFights = fairnessTestResults.length * 2;
    const playerWins =
      fairnessTestResults.filter((r) => r.fight1WinnerSide === 'player').length +
      fairnessTestResults.filter((r) => r.fight2WinnerSide === 'player').length;
    const enemyWins =
      fairnessTestResults.filter((r) => r.fight1WinnerSide === 'enemy').length +
      fairnessTestResults.filter((r) => r.fight2WinnerSide === 'enemy').length;
    const timeoutCount =
      fairnessTestResults.filter((r) => r.fight1WinnerSide === 'timeout').length +
      fairnessTestResults.filter((r) => r.fight2WinnerSide === 'timeout').length;

    const decidedFights = totalFights - timeoutCount;
    const playerWinRate = decidedFights > 0 ? ((playerWins / decidedFights) * 100).toFixed(1) : '0';
    const enemyWinRate = decidedFights > 0 ? ((enemyWins / decidedFights) * 100).toFixed(1) : '0';

    const playerWinHps = fairnessTestResults
      .map((r) => [
        r.fight1WinnerSide === 'player' ? r.fight1WinnerHpPercent : null,
        r.fight2WinnerSide === 'player' ? r.fight2WinnerHpPercent : null,
      ])
      .flat()
      .filter((x) => x !== null) as number[];
    const enemyWinHps = fairnessTestResults
      .map((r) => [
        r.fight1WinnerSide === 'enemy' ? r.fight1WinnerHpPercent : null,
        r.fight2WinnerSide === 'enemy' ? r.fight2WinnerHpPercent : null,
      ])
      .flat()
      .filter((x) => x !== null) as number[];

    const avgPlayerHp =
      playerWinHps.length > 0
        ? (playerWinHps.reduce((a, b) => a + b, 0) / playerWinHps.length).toFixed(1)
        : '0';
    const avgEnemyHp =
      enemyWinHps.length > 0
        ? (enemyWinHps.reduce((a, b) => a + b, 0) / enemyWinHps.length).toFixed(1)
        : '0';

    const playerBiasCount = unfairResults.filter((r) => r.issueType === 'player-bias').length;
    const enemyBiasCount = unfairResults.filter((r) => r.issueType === 'enemy-bias').length;

    const realmStats: Record<
      string,
      {
        total: number;
        playerWins: number;
        enemyWins: number;
        fair: number;
        unfair: number;
      }
    > = {};

    for (const result of fairnessTestResults) {
      const key = `${result.realm} ${result.realmProgress}`;
      if (!realmStats[key]) {
        realmStats[key] = {
          total: 0,
          playerWins: 0,
          enemyWins: 0,
          fair: 0,
          unfair: 0,
        };
      }
      realmStats[key].total += 2;
      if (result.fight1WinnerSide === 'player') realmStats[key].playerWins++;
      if (result.fight1WinnerSide === 'enemy') realmStats[key].enemyWins++;
      if (result.fight2WinnerSide === 'player') realmStats[key].playerWins++;
      if (result.fight2WinnerSide === 'enemy') realmStats[key].enemyWins++;
      if (result.isFair) realmStats[key].fair++;
      else realmStats[key].unfair++;
    }

    return (
      <GameDialog
        id="debug-combat-fairness-test"
        onClose={() => setShowCombatFairnessTest(false)}
        width="lg"
        height="90vh"
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <Box>
            <Typography variant="h6">{t('Combat Fairness Testing')}</Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 1,
              }}
            >
              {t('Tests for side bias by having enemies fight with swapped positions.')}
            </Typography>
          </Box>

          <GameButton disabled={isTestingFairness} onClick={runCombatFairnessTest}>
            {isTestingFairness
              ? t('Testing... ({current}/{total})', {
                  current: fairnessTestProgress.current,
                  total: fairnessTestProgress.total,
                })
              : t('Run Fairness Test')}
          </GameButton>

          {fairnessTestResults.length > 0 && (
            <Box
              sx={{
                flexGrow: 1,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  overflowY: 'auto',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px',
                    p: 1,
                  }}
                >
                  <Box sx={{ bgcolor: '#f5f5f5', p: 2, borderRadius: 1 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 'bold',
                      }}
                    >
                      {t('OVERALL SUMMARY')}
                    </Typography>
                    <Box
                      sx={{
                        mt: 1,
                      }}
                    >
                      <Typography variant="body2">
                        {t('Tests: {pairs} pairs ({fights} fights)', {
                          pairs: fairnessTestResults.length,
                          fights: totalFights,
                        })}
                      </Typography>
                      <Typography variant="body2">
                        {t('Fair matchups: {count}', {
                          count: fairResults.length,
                        })}
                      </Typography>
                      <Typography variant="body2">
                        {t('Unfair matchups: {count}', {
                          count: unfairResults.length,
                        })}
                      </Typography>
                      <Typography variant="body2">
                        {t('Timeouts: {count}', {
                          count: timeoutResults.length,
                        })}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        mt: 2,
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('Side Bias Analysis:')}
                      </Typography>
                      <Typography variant="body2">
                        {t('Player-side wins: {wins}/{total} ({rate}%)', {
                          wins: playerWins,
                          total: decidedFights,
                          rate: playerWinRate,
                        })}
                      </Typography>
                      <Typography variant="body2">
                        {t('Enemy-side wins: {wins}/{total} ({rate}%)', {
                          wins: enemyWins,
                          total: decidedFights,
                          rate: enemyWinRate,
                        })}
                      </Typography>
                      {timeoutCount > 0 && (
                        <Typography variant="body2">
                          {t('Timeouts: {count}/{total}', {
                            count: timeoutCount,
                            total: totalFights,
                          })}
                        </Typography>
                      )}
                      <Typography
                        variant="body2"
                        sx={{
                          color:
                            Math.abs(parseFloat(playerWinRate) - 50) > 5
                              ? 'error.main'
                              : 'success.main',
                          fontWeight: 'bold',
                        }}
                      >
                        {t('Bias: {bias}% toward {side}-side {icon}', {
                          bias: (parseFloat(playerWinRate) - 50).toFixed(1),
                          side: parseFloat(playerWinRate) > 50 ? t('Player') : t('Enemy'),
                          icon: Math.abs(parseFloat(playerWinRate) - 50) > 5 ? '⚠' : '✓',
                        })}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        mt: 2,
                      }}
                    >
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('Average HP Remaining:')}
                      </Typography>
                      <Typography variant="body2">
                        {t('Player-side wins: {hp}%', { hp: avgPlayerHp })}
                      </Typography>
                      <Typography variant="body2">
                        {t('Enemy-side wins: {hp}%', { hp: avgEnemyHp })}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('HP Advantage: {advantage}% for Player-side', {
                          advantage: (parseFloat(avgPlayerHp) - parseFloat(avgEnemyHp)).toFixed(1),
                        })}
                      </Typography>
                    </Box>

                    {unfairResults.length > 0 && (
                      <Box
                        sx={{
                          mt: 2,
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 'bold',
                          }}
                        >
                          {t('Unfair Matchups ({count}):', {
                            count: unfairResults.length,
                          })}
                        </Typography>
                        <Typography variant="body2">
                          {t('Player-side advantage: {count}', {
                            count: playerBiasCount,
                          })}
                        </Typography>
                        <Typography variant="body2">
                          {t('Enemy-side advantage: {count}', {
                            count: enemyBiasCount,
                          })}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ bgcolor: '#f5f5f5', p: 2, borderRadius: 1 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 'bold',
                      }}
                    >
                      {t('BY REALM')}
                    </Typography>
                    {Object.entries(realmStats).map(([realm, stats]) => {
                      const pctPlayer = ((stats.playerWins / stats.total) * 100).toFixed(0);
                      const pctEnemy = ((stats.enemyWins / stats.total) * 100).toFixed(0);
                      return (
                        <Box
                          key={realm}
                          sx={{
                            mt: 1,
                            borderLeft: '3px solid #ddd',
                            pl: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 'bold',
                            }}
                          >
                            {realm}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '11px',
                            }}
                          >
                            {t('Player: {playerPct}% | Enemy: {enemyPct}% | Fair: {fair}/{total}', {
                              playerPct: pctPlayer,
                              enemyPct: pctEnemy,
                              fair: stats.fair,
                              total: stats.fair + stats.unfair,
                            })}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>

                  {unfairResults.length > 0 && (
                    <Box sx={{ bgcolor: '#ffebee', p: 2, borderRadius: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('UNFAIR MATCHUPS')}
                      </Typography>
                      {unfairResults.map((result, i) => (
                        <Box
                          key={i}
                          sx={{
                            mt: 1,
                            borderLeft: '3px solid #f44336',
                            pl: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 'bold',
                            }}
                          >
                            {t(`${result.realm} ${result.realmProgress}: {enemy1} vs {enemy2}`, {
                              enemy1: result.enemy1Name,
                              enemy2: result.enemy2Name,
                            })}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '11px',
                            }}
                          >
                            {t('Fight 1 ({name} as player): {winner} won, {rounds}rd, {hp}% HP', {
                              name: result.enemy1Name,
                              winner: result.fight1WinnerSide.toUpperCase(),
                              rounds: result.fight1Rounds,
                              hp: result.fight1WinnerHpPercent,
                            })}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '11px',
                            }}
                          >
                            {t('Fight 2 ({name} as player): {winner} won, {rounds}rd, {hp}% HP', {
                              name: result.enemy2Name,
                              winner: result.fight2WinnerSide.toUpperCase(),
                              rounds: result.fight2Rounds,
                              hp: result.fight2WinnerHpPercent,
                            })}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="error"
                            sx={{
                              fontSize: '11px',
                              fontWeight: 'bold',
                            }}
                          >
                            {t('Issue: {issue}', {
                              issue:
                                result.issueType === 'player-bias'
                                  ? t('Player-side always wins')
                                  : t('Enemy-side always wins'),
                            })}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}

                  {timeoutResults.length > 0 && (
                    <Box sx={{ bgcolor: '#fff3e0', p: 2, borderRadius: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 'bold',
                        }}
                      >
                        {t('TIMEOUTS ({count})', {
                          count: timeoutResults.length,
                        })}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: '11px',
                        }}
                      >
                        {t(
                          'These matchups had at least one fight reach the 50-round limit. May indicate overly defensive builds or insufficient damage output.',
                        )}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </GameDialog>
    );
  };

  const getStanceValidityTestDialog = () => {
    if (!showStanceValidityTest) {
      return;
    }

    const totalFailures = stanceValidityResults.reduce((sum, r) => sum + r.failures.length, 0);
    const entitiesWithFailures = stanceValidityResults.length;

    return (
      <GameDialog
        id="debug-stance-validity-test"
        onClose={() => setShowStanceValidityTest(false)}
        width="lg"
        height="90vh"
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <Box>
            <Typography variant="h6">{t('Stance Validity Testing')}</Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 1,
              }}
            >
              {t(
                'Tests all monster and character stances for 15 rounds to detect technique failures (missing resources, invalid stance positions, etc.).',
              )}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              gap: '10px',
            }}
          >
            <GameButton disabled={isTestingStanceValidity} onClick={runStanceValidityTest}>
              {isTestingStanceValidity
                ? t('Testing... ({current}/{total})', {
                    current: stanceValidityProgress.current,
                    total: stanceValidityProgress.total,
                  })
                : t('Run Stance Validity Test')}
            </GameButton>

            {stanceValidityResults.length > 0 && (
              <GameButton
                onClick={() => {
                  const lines: string[] = [
                    '# Stance Validity Test Results',
                    '',
                    '## Summary',
                    `- **Entities with failures:** ${stanceValidityResults.length}`,
                    `- **Total failures detected:** ${stanceValidityResults.reduce((sum, r) => sum + r.failures.length, 0)}`,
                    '',
                    '## Failures by Entity',
                    '',
                  ];

                  for (const result of stanceValidityResults) {
                    lines.push(`### ${result.entityName}`);
                    lines.push(`**Realm:** ${result.realm} ${result.realmProgress}`);
                    lines.push('');
                    lines.push('| Round | Stance | Technique | Error |');
                    lines.push('|-------|--------|-----------|-------|');
                    for (const failure of result.failures) {
                      lines.push(
                        `| ${failure.round} | ${failure.stanceName} | ${failure.techniqueName} | ${failure.error} |`,
                      );
                    }
                    lines.push('');
                  }

                  const markdown = lines.join('\n');
                  const blob = new Blob([markdown], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'stance-validity-results.md';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                {t('Export to Markdown')}
              </GameButton>
            )}
          </Box>

          {isTestingStanceValidity && (
            <Box
              sx={{
                width: '100%',
                bgcolor: '#e0e0e0',
                borderRadius: 1,
                height: 8,
              }}
            >
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  height: '100%',
                  borderRadius: 1,
                  transition: 'width 0.2s ease-in-out',
                }}
                style={{
                  width: `${(stanceValidityProgress.current / Math.max(stanceValidityProgress.total, 1)) * 100}%`,
                }}
              />
            </Box>
          )}

          {!isTestingStanceValidity &&
            stanceValidityResults.length === 0 &&
            stanceValidityProgress.total === 0 && (
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('Click the button above to run the stance validity test.')}
              </Typography>
            )}

          {!isTestingStanceValidity &&
            stanceValidityProgress.total > 0 &&
            stanceValidityResults.length === 0 && (
              <Box
                sx={{
                  bgcolor: 'rgba(50, 180, 50, 0.3)',
                  p: 2,
                  borderRadius: 1,
                  border: '1px solid #32b432',
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: 'bold',
                    color: '#6bff6b',
                  }}
                >
                  {t('All stances passed! No technique failures detected.')}
                </Typography>
              </Box>
            )}

          {stanceValidityResults.length > 0 && (
            <Box
              sx={{
                flexGrow: 1,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  overflowY: 'auto',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px',
                    p: 1,
                  }}
                >
                  <Box
                    sx={{
                      bgcolor: 'rgba(180, 50, 50, 0.3)',
                      p: 2,
                      borderRadius: 1,
                      border: '1px solid #b43232',
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 'bold',
                        color: '#ff6b6b',
                      }}
                    >
                      {t('SUMMARY')}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#fff' }}>
                      {t('Entities with failures: {count}', {
                        count: entitiesWithFailures,
                      })}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#fff' }}>
                      {t('Total failures detected: {count}', {
                        count: totalFailures,
                      })}
                    </Typography>
                  </Box>

                  {stanceValidityResults.map((result, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        bgcolor: 'rgba(40, 40, 40, 0.9)',
                        p: 2,
                        borderRadius: 1,
                        borderLeft: '4px solid #ffa726',
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 'bold',
                          color: '#ffa726',
                        }}
                      >
                        {result.entityName}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#aaa' }}>
                        {result.realm} {result.realmProgress}
                      </Typography>
                      <Box
                        sx={{
                          mt: 1,
                        }}
                      >
                        <table
                          style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontSize: '12px',
                            color: '#fff',
                          }}
                        >
                          <thead>
                            <tr
                              style={{
                                borderBottom: '1px solid #555',
                                textAlign: 'left',
                              }}
                            >
                              <th style={{ padding: '4px 8px', color: '#ccc' }}>
                                {t('Round', {}, 'combat')}
                              </th>
                              <th style={{ padding: '4px 8px', color: '#ccc' }}>
                                {t('Stance', undefined, 'combat')}
                              </th>
                              <th style={{ padding: '4px 8px', color: '#ccc' }}>
                                {t('Technique', undefined, 'itemKind')}
                              </th>
                              <th style={{ padding: '4px 8px', color: '#ccc' }}>{t('Error')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.failures.map((failure, fIdx) => (
                              <tr key={fIdx} style={{ borderBottom: '1px solid #333' }}>
                                <td style={{ padding: '4px 8px', color: '#fff' }}>
                                  {failure.round}
                                </td>
                                <td style={{ padding: '4px 8px', color: '#8cf' }}>
                                  {failure.stanceName}
                                </td>
                                <td style={{ padding: '4px 8px', color: '#fc8' }}>
                                  {failure.techniqueName}
                                </td>
                                <td
                                  style={{
                                    padding: '4px 8px',
                                    color: '#ff6b6b',
                                  }}
                                >
                                  {failure.error}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </GameDialog>
    );
  };

  const getTranslationsDialog = () => {
    if (!showTranslations) {
      return;
    }

    // Build available translations from the same list used in game options
    // Exclude 'en' since English is the source language
    const availableTranslations: Record<string, { name: string; lang: string }> = {};
    for (const lang of availableLanguages) {
      if (lang !== 'en') {
        availableTranslations[lang] = {
          name: languageNames[lang] || lang.toUpperCase(),
          lang,
        };
      }
    }

    // Fill template structure with translations from flattened map
    const fillTemplate = (
      template: Record<string, unknown>,
      flatTranslations: Record<string, string>,
      existing: Record<string, unknown> = {},
    ): Record<string, unknown> => {
      const result: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(template)) {
        if (typeof value === 'string') {
          const parsed = parseLegacyKey(key);
          const identity = translationIdentity(parsed.english, parsed.translationContext);
          const previous = existing[key];
          result[key] =
            flatTranslations[identity] ?? (typeof previous === 'string' ? previous : '');
        } else if (isRecord(value)) {
          const previous = existing[key];
          result[key] = fillTemplate(value, flatTranslations, isRecord(previous) ? previous : {});
        } else result[key] = value;
      }
      return result;
    };

    const exportTranslation = async (lang: string) => {
      try {
        const template = await loadTranslationTemplate();
        let baseTranslations: Record<string, unknown> = {};
        try {
          baseTranslations = await exportTranslationFile(lang);
        } catch {
          // A mod may introduce a language without a base-game translation.
        }

        // Get mod translations for this language
        const modTranslations = modTranslationsRegistry.getMergedTranslations(lang);

        const flatMod = modTranslations ? flattenTranslations(modTranslations) : {};
        const filledTemplate = fillTemplate(template, flatMod, baseTranslations);

        const content = JSON.stringify(filledTemplate, null, 2);
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${lang}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error(`Failed to export translation for ${lang}:`, error);
      }
    };

    const exportTemplate = async () => {
      try {
        const content = JSON.stringify(await loadTranslationTemplate(), null, 2);
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'template.json';
        a.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Failed to export template:', error);
      }
    };

    // --- Mod translation export ---
    const modsWithTranslations = modTranslationsRegistry.getRegisteredModNames();

    const modSelectValues: Record<string, { name: string; lang: string }> = {};
    for (const modName of modsWithTranslations) {
      modSelectValues[modName] = { name: modName, lang: modName };
    }

    const currentMod = selectedModForTranslation || modsWithTranslations[0] || '';
    const modLanguages = currentMod ? modTranslationsRegistry.getModLanguages(currentMod) : [];
    const currentModLang = selectedModTranslationLang || modLanguages[0] || '';

    const modLangSelectValues: Record<string, { name: string; lang: string }> = {};
    for (const lang of modLanguages) {
      modLangSelectValues[lang] = {
        name: languageNames[lang] || lang.toUpperCase(),
        lang,
      };
    }

    const exportModTemplate = () => {
      const template = modTranslationsRegistry.getModTemplate(currentMod);
      if (!template) {
        console.error(`No template found for mod: ${currentMod}`);
        return;
      }
      const content = JSON.stringify(template, null, 2);
      const blob = new Blob([content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentMod}-template.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    const exportModTranslation = (lang: string) => {
      const template = modTranslationsRegistry.getModTemplate(currentMod);
      const translations = modTranslationsRegistry.getModTranslations(currentMod, lang);
      if (!template) {
        console.error(`No template found for mod: ${currentMod}`);
        return;
      }
      if (!translations) {
        console.error(`No ${lang} translations found for mod: ${currentMod}`);
        return;
      }

      const flatTranslations = flattenTranslations(translations);
      const filledTemplate = fillTemplate(template, flatTranslations);

      const content = JSON.stringify(filledTemplate, null, 2);
      const blob = new Blob([content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentMod}-${lang}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <GameDialog
        id="debug-translations"
        onClose={() => setShowTranslations(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
            p: 2,
          }}
        >
          <Typography variant="h6">{t('Translation Export')}</Typography>
          <Typography variant="body2">
            {t('Export translation files for editing or distribution.')}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <Typography variant="subtitle2">{t('Export Existing Translation')}</Typography>
            <SelectField
              currentValue={selectedTranslationLang}
              onSelectionChanged={(newVal) => setSelectedTranslationLang(newVal)}
              values={availableTranslations}
            />
            <GameButton onClick={() => exportTranslation(selectedTranslationLang)}>
              {t('Export {lang}', {
                lang: selectedTranslationLang.toUpperCase(),
              })}
            </GameButton>
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              mt: 2,
            }}
          >
            <Typography variant="subtitle2">{t('Export Blank Template')}</Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
              }}
            >
              {t('Export the template.json file with all translatable strings (values are empty).')}
            </Typography>
            <GameButton onClick={exportTemplate}>{t('Export Template')}</GameButton>
          </Box>

          {modsWithTranslations.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                mt: 2,
              }}
            >
              <Typography variant="subtitle2">{t('Mod Translations')}</Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('Export translation templates or existing translations for loaded mods.')}
              </Typography>
              <SelectField
                currentValue={currentMod}
                onSelectionChanged={(newVal) => {
                  setSelectedModForTranslation(newVal);
                  const langs = modTranslationsRegistry.getModLanguages(newVal);
                  setSelectedModTranslationLang(langs[0] || '');
                }}
                values={modSelectValues}
              />
              {modTranslationsRegistry.getModTemplate(currentMod) && (
                <GameButton onClick={exportModTemplate}>{t('Export Mod Template')}</GameButton>
              )}
              {modLanguages.length > 0 && (
                <>
                  <SelectField
                    currentValue={currentModLang}
                    onSelectionChanged={(newVal) => setSelectedModTranslationLang(newVal)}
                    values={modLangSelectValues}
                  />
                  <GameButton onClick={() => exportModTranslation(currentModLang)}>
                    {t('Export {lang}', { lang: currentModLang.toUpperCase() })}
                  </GameButton>
                </>
              )}
            </Box>
          )}
        </Box>
      </GameDialog>
    );
  };

  const getGameStateDialog = () => {
    if (!showGameState) return null;

    const saveState = () => {
      try {
        reduxContext?.store.dispatch({
          type: 'RESTORE_STATE',
          payload: gameStateEditObject,
        });
        setShowGameState(false);
      } catch (e) {
        setGameStateEditError(e instanceof Error ? e.message : 'Failed to save state');
      }
    };

    const resetState = () => {
      setGameStateEditObject(reduxContext?.store.getState() as unknown);
      setGameStateEditError(null);
    };

    const handleUpdate = (path: ReadonlyArray<string>, value: unknown) => {
      setGameStateEditObject((prev) => setNestedValue(prev, path, value));
    };

    return (
      <GameDialog
        id="debug-game-state"
        onClose={() => setShowGameState(false)}
        width="lg"
        height="90vh"
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            height: '100%',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <GameButton onClick={saveState}>{t('Save State')}</GameButton>
            <GameButton onClick={resetState}>{t('Reset')}</GameButton>
            <GameButton
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(gameStateEditObject, null, 2));
              }}
            >
              {t('Copy JSON')}
            </GameButton>
          </Box>
          {gameStateEditError && (
            <Typography color="error" sx={{ fontSize: '12px', fontFamily: 'monospace' }}>
              {gameStateEditError}
            </Typography>
          )}
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                overflowY: 'auto',
                background: '#1e1e1e',
                fontFamily: 'monospace',
                fontSize: '12px',
                padding: '8px',
                boxSizing: 'border-box',
                userSelect: 'text',
              }}
            >
              <JsonNode
                keyName={null}
                value={gameStateEditObject}
                depth={0}
                path={[]}
                onUpdate={handleUpdate}
              />
            </Box>
          </Box>
        </Box>
      </GameDialog>
    );
  };

  const getMonsterTestDialog = () => {
    if (!showMonsterTest) {
      return;
    }

    let allMonsters = [...monsters];
    for (const character of Object.values(characterMap)) {
      for (const def of character.definitions) {
        for (const stats of def.stats) {
          const enemy: EnemyEntity = {
            ...stats.stats,
            realm: def.realm,
            realmProgress: def.realmProgress,
            isCharacter: true,
            name: t(character.displayName ?? character.name),
            image: character.image,
            imageScale: character.imageScale ?? 1,
          };
          allMonsters.push(enemy);
        }
      }
    }

    const lookup = allMonsters.reduce((map, monster) => {
      const key = `${monster.name}$$${monster.realm}${monster.realmProgress}`;
      map[key] = {
        name: monster.name,
        category: monster.realm + ' ' + monster.realmProgress,
        def: monster,
      };
      return map;
    }, {});

    return (
      <GameDialog
        id="debug-monster-test"
        onClose={() => setShowMonsterTest(false)}
        width="md"
        height="90vh"
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <Box>
            <Typography variant="h6">{t('Monster Balance Testing')}</Typography>
            <Box
              sx={{
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
                mt: 1,
              }}
            >
              <GameButton
                onClick={() => setMonsterTestMode('single')}
                variant={monsterTestMode === 'single' ? 'contained' : 'outlined'}
              >
                {t('Test Single Monster')}
              </GameButton>
              <GameButton
                onClick={() => setMonsterTestMode('realm')}
                variant={monsterTestMode === 'realm' ? 'contained' : 'outlined'}
              >
                {t('Test By Realm')}
              </GameButton>
            </Box>
          </Box>

          {monsterTestMode === 'single' ? (
            <SelectField
              currentValue={selectedEnemy ?? ''}
              onSelectionChanged={(newVal) => {
                setSelectedEnemy(newVal);
              }}
              values={lookup}
              virtualised
            />
          ) : (
            <SelectField
              currentValue={selectedRealm}
              onSelectionChanged={(newVal) => {
                setSelectedRealm(newVal);
              }}
              values={realms.reduce((map, realm) => {
                map[realm] = { name: realm };
                return map;
              }, {})}
            />
          )}

          <GameButton
            disabled={(monsterTestMode === 'single' && !selectedEnemy) || isTestingMonsters}
            onClick={runMonsterBalanceTest}
          >
            {isTestingMonsters
              ? t('Testing... ({current}/{total})', {
                  current: monsterTestProgress.current,
                  total: monsterTestProgress.total,
                })
              : t('Run Balance Test')}
          </GameButton>

          {monsterTestResults.length > 0 && (
            <Box
              sx={{
                flexGrow: 1,
                position: 'relative',
                mt: 2,
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  overflowY: 'auto',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr
                      style={{
                        borderBottom: '1px solid #ccc',
                        textAlign: 'left',
                      }}
                    >
                      <th style={{ padding: '8px' }}>{t('Monster')}</th>
                      <th style={{ padding: '8px' }}>{t('TTK')}</th>
                      <th style={{ padding: '8px' }}>{t('Expected TTK')}</th>
                      <th style={{ padding: '8px' }}>{t('Damage %')}</th>
                      <th style={{ padding: '8px' }}>{t('Expected Damage %')}</th>
                      <th style={{ padding: '8px' }}>{t('DPR')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monsterTestResults.map((result, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '8px' }}>{result.name}</td>
                        <td style={{ padding: '8px' }}>{result.ttk}</td>
                        <td style={{ padding: '8px' }}>{result.expectedTtk}</td>
                        <td style={{ padding: '8px' }}>{result.damage}%</td>
                        <td style={{ padding: '8px' }}>{result.expectedDamage}%</td>
                        <td style={{ padding: '8px' }}>
                          {Math.floor(result.damage / result.ttk)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            </Box>
          )}
        </Box>
      </GameDialog>
    );
  };

  const getProgressionDialog = () => {
    if (!showProgression) {
      return;
    }

    return (
      <GameDialog
        id="debug-progression"
        onClose={() => setShowProgression(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
            flexGrow: 1,
            overflowY: 'auto',
          }}
        >
          <SelectField
            id="debug-sect-rank"
            label={t('Sect Rank')}
            currentValue={sect.rank}
            onSelectionChanged={(rank) => {
              if (isSectRank(rank)) {
                dispatch(replaceSectState({ ...sect, rank }));
              }
            }}
            values={{
              outerDisciple: { name: t('Outer Disciple', undefined, 'sectRank') },
              innerDisciple: { name: t('Inner Disciple', undefined, 'sectRank') },
              coreDisciple: { name: t('Core Disciple', undefined, 'sectRank') },
              elder: { name: t('Elder', undefined, 'sectRank') },
            }}
            dontSort
          />

          <GameButton
            onClick={() => {
              for (let i = 0; i < 100; i++) {
                dispatch(markExploration({ location: location.current }));
              }
              setOpen(false);
            }}
          >
            {t('Explore location')}
          </GameButton>

          <GameButton
            onClick={() => {
              const newPlayer = { ...player.player };
              newPlayer.socialStats = { ...newPlayer.socialStats };
              newPlayer.socialStats.battlesense += 10;
              dispatch(updatePlayer(newPlayer));
              dispatch(recordAddBattlesense(10));
              setOpen(false);
            }}
          >
            {t('Add 10 Battlesense')}
          </GameButton>
          <GameButton
            onClick={() => {
              const newPlayer = { ...player.player };
              newPlayer.socialStats = { ...newPlayer.socialStats };
              newPlayer.socialStats.craftskill += 10;
              dispatch(updatePlayer(newPlayer));
              dispatch(recordAddCraftskill(10));
              setOpen(false);
            }}
          >
            {t('Add 10 craftskill')}
          </GameButton>
          <GameButton
            onClick={() => {
              const newPlayer = { ...player.player };
              newPlayer.socialStats = { ...newPlayer.socialStats };
              newPlayer.socialStats.craftskill += 100;
              dispatch(updatePlayer(newPlayer));
              dispatch(recordAddCraftskill(100));
              setOpen(false);
            }}
          >
            {t('Add 100 craftskill')}
          </GameButton>
          <GameButton
            onClick={() => {
              const newPlayer = { ...player.player };
              newPlayer.socialStats = { ...newPlayer.socialStats };
              newPlayer.socialStats.charisma += 25;
              dispatch(updatePlayer(newPlayer));
              setOpen(false);
            }}
          >
            {t('Add 25 charisma')}
          </GameButton>

          <GameButton
            onClick={() => {
              const currentLocation = locationMap[location.current];
              if (!currentLocation?.reputationName) {
                return;
              }

              const newPlayer = { ...player.player };
              newPlayer.reputation = { ...newPlayer.reputation };
              newPlayer.reputation[currentLocation.reputationName] = Math.min(
                (newPlayer.reputation[currentLocation.reputationName] ?? 0) + 1,
                reputationTierToReputation.exalted,
              );
              dispatch(updatePlayer(newPlayer));
              setOpen(false);
            }}
          >
            {t('Add local reputation')}
          </GameButton>

          <GameButton
            onClick={() => {
              const bt = { ...breakthrough };
              bt.meridianOpening = [];
              for (let i = 0; i < 24; i++) {
                bt.meridianOpening.push(meridianCleansingNeedle.name);
              }

              dispatch(updateBreakthrough(bt));

              setOpen(false);
            }}
          >
            {t('Set Meridian Opening Needles')}
          </GameButton>

          <GameButton
            onClick={() => {
              const newFlags = { ...gameData.flags };
              for (const location of locations) {
                for (const unlock of location.unlocks) {
                  if (unlock.exploration) {
                    newFlags[getExplorationUnlockFlag(location, unlock)] = 1;
                  }
                }
              }
              dispatch(setFlags(newFlags));
              setOpen(false);
            }}
          >
            {t('Explore whole map')}
          </GameButton>

          <GameButton
            onClick={() => {
              const newPlayer = { ...player.player };
              newPlayer.knownTechniques = newPlayer.knownTechniques.map((e) => ({ ...e }));
              for (const t of newPlayer.knownTechniques) {
                t.enhancement = undefined;
                t.mastery = undefined;
              }
              dispatch(updatePlayer(newPlayer));
              setOpen(false);
            }}
          >
            {t('Reset all technique improvements (enhancements + mastery)')}
          </GameButton>

          <GameButton
            onClick={() => {
              const newBreakthrough = { ...breakthrough };
              newBreakthrough.coreFormation = {
                ...(newBreakthrough.coreFormation ?? {}),
              };
              newBreakthrough.coreFormation.compressions =
                (newBreakthrough.coreFormation.compressions ?? 0) + 1;
              dispatch(updateBreakthrough(newBreakthrough));
              setOpen(false);
            }}
          >
            {t('Add compression')}
          </GameButton>

          <GameButton
            onClick={() => {
              const newBreakthrough = { ...breakthrough };
              newBreakthrough.coreFormation = {
                ...(newBreakthrough.coreFormation ?? {}),
              };
              newBreakthrough.coreFormation.compressions =
                (newBreakthrough.coreFormation.compressions ?? 0) - 1;
              dispatch(updateBreakthrough(newBreakthrough));
              setOpen(false);
            }}
          >
            {t('Remove compression')}
          </GameButton>

          <GameButton
            onClick={() => {
              const allAltarLocations = locations
                .filter((loc) => loc.buildings?.some((b) => b.kind === 'altar'))
                .map((loc) => loc.name);
              const newBreakthrough = { ...breakthrough };
              newBreakthrough.coreFormation = {
                ...(newBreakthrough.coreFormation ?? {}),
              };
              newBreakthrough.coreFormation.beatenAltars = allAltarLocations;
              dispatch(updateBreakthrough(newBreakthrough));
              setOpen(false);
            }}
          >
            {t('Mark all compression altars as compressed')}
          </GameButton>

          <GameButton
            onClick={() => {
              const newBreakthrough = { ...breakthrough };
              newBreakthrough.coreFormation = {
                ...(newBreakthrough.coreFormation ?? {}),
              };
              newBreakthrough.coreFormation.beatenAltars = [];
              dispatch(updateBreakthrough(newBreakthrough));
              setOpen(false);
            }}
          >
            {t('Clear all compressed altars')}
          </GameButton>

          <GameButton
            onClick={() => {
              dispatch(
                advanceMysticalRegion({
                  newCurses: [],
                  newBlessings: [],
                  newRewards: [],
                }),
              );
              setOpen(false);
            }}
          >
            {t('Advance mystical region')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  const getAddItemDialog = () => {
    if (!showAddItem) {
      return;
    }

    const scaledMoney = getNumericReward(1000, player.player.realm, player.player.realmProgress);
    const _scaledFavour = getNumericReward(1000, player.player.realm, player.player.realmProgress);
    const scaledQi = getBreakthroughQi(player.player.realm, player.player.realmProgress);

    return (
      <GameDialog
        id="debug-add-item"
        onClose={() => setShowAddItem(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              overflowY: 'auto',
            }}
          >
            <GameButton
              onClick={() => {
                dispatch(addMoney(scaledMoney * 10));
                dispatch(recordAddMoney(scaledMoney * 10));
              }}
            >
              {t('Add {amount} Spirit Stones', { amount: scaledMoney * 10 })}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(addFavour(scaledMoney * 10));
                dispatch(recordAddFavour(scaledMoney * 10));
              }}
            >
              {t('Add {amount} Sect Favour', { amount: scaledMoney * 10 })}
            </GameButton>

            <GameButton
              onClick={() => {
                const newPlayer = { ...player.player };
                const result = attemptAddQi(scaledQi, newPlayer);
                dispatch(updatePlayer(newPlayer));
                dispatch(recordAddQi(result.added));
              }}
            >
              {t('Add {amount} qi', { amount: scaledQi })}
            </GameButton>

            <GameButton
              onClick={() => {
                const newPlayer = { ...player.player };
                newPlayer.qiDroplets = (newPlayer.qiDroplets ?? 0) + 1;
                dispatch(updatePlayer(newPlayer));
              }}
            >
              {t('Add Qi Droplet')}
            </GameButton>

            <GameButton
              onClick={() => {
                const newPlayer = { ...player.player };
                newPlayer.qiDroplets = (newPlayer.qiDroplets ?? 0) - 1;
                dispatch(updatePlayer(newPlayer));
              }}
            >
              {t('Remove Qi Droplet')}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(
                  addTechniqueBatch(techniques.map((technique) => ({ name: technique.name }))),
                );

                setOpen(false);
              }}
            >
              {t('Add All techniques')}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(
                  addCraftingTechniqueBatch(craftingTechniques.map((technique) => technique.name)),
                );

                setOpen(false);
              }}
            >
              {t('Add All crafting actions')}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(addRecipeBatch(recipes.map((recipe) => recipe.name)));

                setOpen(false);
              }}
            >
              {t('Add All recipes')}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(
                  addItemBatch(
                    items
                      .filter((e) => e.kind !== 'trophy')
                      .map((e) => ({ name: e.name, stacks: 1 })),
                  ),
                );
                setOpen(false);
              }}
            >
              {t('Add All Items')}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(
                  addItemBatch(
                    items
                      .filter(
                        (e) =>
                          e.realm === player.player.realm &&
                          !(e.kind === 'technique' && e.subKind === 'technique') &&
                          e.kind !== 'action' &&
                          (e.kind !== 'enchantment' || e.rarity === 'incandescent') &&
                          e.kind !== 'recipe',
                      )
                      .map((e) => ({ name: e.name, stacks: 1 })),
                  ),
                );
                setOpen(false);
              }}
            >
              {t('Add Current Realm Items')}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(clearInventory());
                setOpen(false);
              }}
            >
              {t('Remove All Items')}
            </GameButton>

            <GameButton
              onClick={() => {
                dispatch(clearInvalidItems());
                setOpen(false);
              }}
            >
              {t('Remove Invalid Items')}
            </GameButton>

            <SelectField
              currentValue={selectedItem ?? ''}
              onSelectionChanged={(newVal) => {
                setSelectedItem(newVal);
              }}
              values={items.reduce((map, item) => {
                map[item.name] = {
                  name: item.name,
                  category: item.kind,
                  toolTip: () => (
                    <ItemTooltip
                      item={item}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player.player}
                    />
                  ),
                };
                return map;
              }, {})}
              virtualised
            />
            <NumericField
              label={t('Count')}
              currentValue={'' + itemCount}
              onNumericChange={(newVal) => setItemCount(parseInt(newVal))}
              numericType="integer"
            />
            <NumericField
              label={t('Quality')}
              currentValue={'' + itemQuality}
              onNumericChange={(newVal) => setItemQuality(parseInt(newVal))}
              numericType="integer"
            />
            <NumericField
              label={t('Potential')}
              currentValue={'' + itemPotential}
              onNumericChange={(newVal) => setItemPotential(parseInt(newVal))}
              numericType="integer"
            />

            <GameButton
              disabled={!selectedItem}
              onClick={() =>
                dispatch(
                  addItem({
                    name: selectedItem!,
                    stacks: itemCount,
                    dropQuality: itemQuality > 0 ? itemQuality : undefined,
                    hiddenPotential: itemPotential > 0 ? itemPotential : undefined,
                  }),
                )
              }
            >
              {t('Add {count} {item}', {
                count: itemCount,
                item: selectedItem ?? '',
              })}
            </GameButton>
            <GameButton
              disabled={!selectedItem}
              onClick={() =>
                dispatch(
                  removeItem({
                    name: selectedItem!,
                    stacks: itemCount,
                    dropQuality: itemQuality > 0 ? itemQuality : undefined,
                    hiddenPotential: itemPotential > 0 ? itemPotential : undefined,
                  }),
                )
              }
            >
              {t('REmove {count} {item}', {
                count: itemCount,
                item: selectedItem ?? '',
              })}
            </GameButton>
          </Box>
        </Box>
      </GameDialog>
    );
  };

  const getTechsDialog = () => {
    if (!showTechs) {
      return;
    }

    const knownCombat = new Set(player.player.knownTechniques.map((e) => e.name));
    const combatLookup = techniques.reduce<Record<string, { name: string; category: string }>>(
      (map, tech) => {
        map[tech.name] = {
          name: tech.name,
          category: knownCombat.has(tech.name) ? t('Known') : t('Available'),
        };
        return map;
      },
      {},
    );

    const knownCrafting = new Set(player.player.craftingTechniques.map((e) => e.technique));
    const craftingLookup = craftingTechniques.reduce<
      Record<string, { name: string; category: string }>
    >((map, tech) => {
      map[tech.name] = {
        name: tech.name,
        category: knownCrafting.has(tech.name) ? t('Known') : t('Available'),
      };
      return map;
    }, {});

    return (
      <GameDialog id="debug-techs" onClose={() => setShowTechs(false)} width="md" height="90vh">
        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              overflowY: 'auto',
            }}
          >
            <Box>
              <Typography variant="h6">{t('Combat Techniques')}</Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('Add or remove individual combat techniques for the player.')}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                gap: '10px',
              }}
            >
              <GameButton
                onClick={() => {
                  dispatch(
                    addTechniqueBatch(techniques.map((technique) => ({ name: technique.name }))),
                  );
                }}
              >
                {t('Add All Techniques')}
              </GameButton>
              <GameButton
                onClick={() => {
                  const newPlayer = { ...player.player };
                  newPlayer.knownTechniques = [];
                  if (newPlayer.stances) {
                    newPlayer.stances = newPlayer.stances.map((stance) => ({
                      ...stance,
                      techniques: [],
                    }));
                  }
                  if (newPlayer.currentStyle) {
                    newPlayer.currentStyle = {
                      ...newPlayer.currentStyle,
                      stances: newPlayer.currentStyle.stances.map((stance) => ({
                        ...stance,
                        techniques: [],
                      })),
                    };
                  }
                  if (newPlayer.storedStyles) {
                    newPlayer.storedStyles = newPlayer.storedStyles.map((style) => ({
                      ...style,
                      stances: style.stances.map((stance) => ({
                        ...stance,
                        techniques: [],
                      })),
                    }));
                  }
                  dispatch(updatePlayer(newPlayer));
                }}
              >
                {t('Remove All Techniques')}
              </GameButton>
            </Box>

            <SelectField
              currentValue={selectedTechnique ?? ''}
              onSelectionChanged={(newVal) => {
                setSelectedTechnique(newVal);
              }}
              values={combatLookup}
              virtualised
            />

            <Box
              sx={{
                display: 'flex',
                gap: '10px',
              }}
            >
              <GameButton
                disabled={!selectedTechnique}
                onClick={() => {
                  if (selectedTechnique) {
                    dispatch(addTechnique({ name: selectedTechnique }));
                  }
                }}
              >
                {t('Add {tech}', { tech: selectedTechnique ?? '' })}
              </GameButton>
              <GameButton
                disabled={!selectedTechnique}
                onClick={() => {
                  if (selectedTechnique) {
                    dispatch(removeTechnique(selectedTechnique));
                  }
                }}
              >
                {t('Remove {tech}', { tech: selectedTechnique ?? '' })}
              </GameButton>
            </Box>

            <Box>
              <Typography variant="h6">{t('Crafting Techniques')}</Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('Add or remove individual crafting techniques for the player.')}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                gap: '10px',
              }}
            >
              <GameButton
                onClick={() => {
                  dispatch(
                    addCraftingTechniqueBatch(
                      craftingTechniques.map((technique) => technique.name),
                    ),
                  );
                }}
              >
                {t('Add All Crafting Techniques')}
              </GameButton>
              <GameButton
                onClick={() => {
                  const newPlayer = { ...player.player };
                  newPlayer.craftingTechniques = [];
                  newPlayer.craftingLoadout = [];
                  if (newPlayer.storedCraftingLoadouts) {
                    newPlayer.storedCraftingLoadouts = newPlayer.storedCraftingLoadouts.map(
                      (loadout) => ({
                        ...loadout,
                        loadout: [],
                      }),
                    );
                  }
                  if (newPlayer.currentCraftingLoadout) {
                    newPlayer.currentCraftingLoadout = {
                      ...newPlayer.currentCraftingLoadout,
                      loadout: [],
                    };
                  }
                  dispatch(updatePlayer(newPlayer));
                }}
              >
                {t('Remove All Crafting Techniques')}
              </GameButton>
            </Box>

            <SelectField
              currentValue={selectedCraftingTechnique ?? ''}
              onSelectionChanged={(newVal) => {
                setSelectedCraftingTechnique(newVal);
              }}
              values={craftingLookup}
              virtualised
            />

            <Box
              sx={{
                display: 'flex',
                gap: '10px',
              }}
            >
              <GameButton
                disabled={!selectedCraftingTechnique}
                onClick={() => {
                  if (selectedCraftingTechnique) {
                    dispatch(addCraftingTechnique(selectedCraftingTechnique));
                  }
                }}
              >
                {t('Add {tech}', { tech: selectedCraftingTechnique ?? '' })}
              </GameButton>
              <GameButton
                disabled={!selectedCraftingTechnique}
                onClick={() => {
                  if (selectedCraftingTechnique) {
                    dispatch(removeCraftingTechnique(selectedCraftingTechnique));
                  }
                }}
              >
                {t('Remove {tech}', { tech: selectedCraftingTechnique ?? '' })}
              </GameButton>
            </Box>
          </Box>
        </Box>
      </GameDialog>
    );
  };

  const getCalenderDialog = () => {
    if (!showCalender) {
      return;
    }

    return (
      <GameDialog
        id="debug-calendar"
        onClose={() => setShowCalender(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <GameButton
            onClick={() => {
              for (let i = 0; i < 12; i++) {
                dispatch(advanceDays(30));
              }
              setOpen(false);
            }}
          >
            {t('Next year')}
          </GameButton>
          <GameButton
            onClick={() => {
              dispatch(advanceDays(30));
              setOpen(false);
            }}
          >
            {t('Next month')}
          </GameButton>
          <GameButton
            onClick={() => {
              dispatch(advanceDays(1));
              setOpen(false);
            }}
          >
            {t('Next Day')}
          </GameButton>
          <GameButton
            onClick={() => {
              const newPlayer = { ...player.player };
              newPlayer.socialStats = { ...newPlayer.socialStats };
              newPlayer.socialStats.age += 1;
              dispatch(updatePlayer(newPlayer));
              setOpen(false);
            }}
          >
            {t('Increase Age + 1')}
          </GameButton>
          <GameButton
            onClick={() => {
              const newPlayer = { ...player.player };
              newPlayer.socialStats = { ...newPlayer.socialStats };
              newPlayer.socialStats.age += 10;
              dispatch(updatePlayer(newPlayer));
              setOpen(false);
            }}
          >
            {t('Increase Age + 10')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  const getSpawnCombatDialog = () => {
    if (!showSpawnCombat) {
      return;
    }

    let allMonsters = [...monsters];

    allMonsters.forEach((enemy) => {
      allMonsters.push(alpha(enemy));
      allMonsters.push(alphaPlus(enemy));
      allMonsters.push(realmbreaker(enemy)[0]);
      allMonsters.push(twisted(enemy));
    });

    for (const character of Object.values(characterMap)) {
      for (const def of character.definitions) {
        for (const stats of def.stats) {
          const enemy: EnemyEntity = {
            ...stats.stats,
            realm: def.realm,
            realmProgress: def.realmProgress,
            isCharacter: true,
            name: t(character.displayName ?? character.name),
            image: character.image,
            imageScale: character.imageScale ?? 1,
          };
          allMonsters.push(enemy);
        }
      }
    }

    const lookup = allMonsters.reduce((map, monster) => {
      map[monster.name + '$$' + monster.realm + monster.realmProgress] = {
        name: monster.name,
        category: monster.realm + ' ' + monster.realmProgress,
        def: monster,
      };
      return map;
    }, {});

    const selectedEnemyName = selectedEnemy?.split('$$')[0] ?? '';

    return (
      <GameDialog
        id="debug-spawn-combat"
        onClose={() => setShowSpawnCombat(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <SelectField
            currentValue={selectedEnemy ?? ''}
            onSelectionChanged={(newVal) => {
              setSelectedEnemy(newVal);
            }}
            values={lookup}
            virtualised
          />
          <NumericField
            currentValue={'' + enemyCount}
            onNumericChange={(newVal) => setEnemyCount(parseInt(newVal))}
            numericType="integer"
          />

          <GameButton
            disabled={!selectedEnemy}
            onClick={() => {
              const monster = lookup[selectedEnemy!].def;

              const enemies: EnemyEntity[] = [];
              for (let i = 0; i < enemyCount; i++) {
                enemies.push(monster);
              }

              const event: GameEvent = {
                location: location.current,
                steps: [
                  {
                    kind: 'combat',
                    enemies: enemies,
                    victory: [],
                    defeat: [],
                  },
                ],
              };
              dispatch(
                startEvent({
                  player: player.player,
                  gameEvent: event,
                  quest: undefined,
                }),
              );
              setShowSpawnCombat(false);
            }}
          >
            {t('Fight {count} {enemy}', {
              count: enemyCount,
              enemy: selectedEnemyName,
            })}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  const getSetFlagDialog = () => {
    if (!showSetFlag) {
      return;
    }

    const filteredFlags = Object.entries(gameData.flags).filter(
      ([flagKey]) =>
        flagSearchFilter === '' || flagKey.toLowerCase().includes(flagSearchFilter.toLowerCase()),
    );

    return (
      <GameDialog
        id="debug-set-flag"
        onClose={() => setShowSetFlag(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <TextField
            value={flagSearchFilter}
            onChange={(e) => setFlagSearchFilter(e.target.value)}
            placeholder="Search flags..."
            label="Filter"
          />
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                overflowY: 'auto',
                userSelect: 'text',
              }}
            >
              {filteredFlags.map((e) => (
                <Box key={e[0]}>
                  {e[0]} = {String(e[1])}
                </Box>
              ))}
            </Box>
          </Box>

          <TextField value={flagName} onChange={(e) => setFlagName(e.target.value)} />
          <TextField value={flagValue} onChange={(e) => setFlagValue(e.target.value)} />

          <GameButton
            disabled={!flagName}
            onClick={() => {
              dispatch(
                setFlag({
                  flag: flagName,
                  value: evalExp(flagValue, flags),
                }),
              );
            }}
          >
            {t('Set {flag} = {value}', { flag: flagName, value: flagValue })}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  const getCharacterDialog = () => {
    if (!showCharacter) {
      return;
    }

    return (
      <GameDialog
        id="debug-character"
        onClose={() => setShowCharacter(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <SelectField
            currentValue={selectedCharacter ?? ''}
            onSelectionChanged={(newVal) => {
              setSelectedCharacter(newVal);
            }}
            values={Object.values(characterMap)
              .filter((e) => e.relationship)
              .reduce((map, character) => {
                map[character.name] = {
                  name: character.name,
                };
                return map;
              }, {})}
            virtualised
          />

          <GameButton
            disabled={!selectedCharacter}
            onClick={() => {
              const newCharacters = { ...charactersState };
              addCharacterApproval(newCharacters, selectedCharacter!, 1);
              dispatch(updateCharacters(newCharacters));
            }}
          >
            {t('Add approval')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  const getGuildDialog = () => {
    if (!showGuild) {
      return;
    }

    return (
      <GameDialog id="debug-guild" onClose={() => setShowGuild(false)} width="sm" height="90vh">
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <SelectField
            currentValue={selectedGuild ?? ''}
            onSelectionChanged={(newVal) => {
              setSelectedGuild(newVal);
            }}
            values={guilds.reduce((map, guild) => {
              map[guild.name] = {
                name: guild.name,
              };
              return map;
            }, {})}
            virtualised
          />

          <GameButton
            disabled={!selectedGuild}
            onClick={() => {
              if (!selectedGuild) {
                return;
              }

              const newGuild = { ...guild };
              newGuild.guildApproval = { ...(newGuild.guildApproval ?? {}) };
              const currentApproval = newGuild.guildApproval[selectedGuild] ?? 0;
              newGuild.guildApproval[selectedGuild] = currentApproval + 1;
              dispatch(updateGuildState(newGuild));
            }}
          >
            {t('Add approval')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  const getQuestDialog = () => {
    if (!showQuest) {
      return;
    }

    return (
      <GameDialog id="debug-quest" onClose={() => setShowQuest(false)} width="sm" height="90vh">
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <SelectField
            currentValue={selectedQuest ?? ''}
            onSelectionChanged={(newVal) => {
              setSelectedQuest(newVal);
            }}
            values={quests.reduce((map, quest) => {
              map[quest.name] = {
                name: quest.name,
              };
              return map;
            }, {})}
            virtualised
          />

          <GameButton
            disabled={!selectedQuest}
            onClick={() => {
              dispatch(addQuest(selectedQuest!));
            }}
          >
            {t('Add quest')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  const getResetTutorialDialog = () => {
    if (!showResetTutorial) {
      return;
    }

    const allTutorials = [
      ...newGameTutorials,
      ...tutorials.filter((t) => !newGameTutorials.find((nt) => nt.name === t.name)),
    ];

    return (
      <GameDialog
        id="debug-reset-tutorial"
        onClose={() => setShowResetTutorial(false)}
        width="sm"
        height="90vh"
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
          }}
        >
          <SelectField
            currentValue={selectedTutorial ?? ''}
            onSelectionChanged={(newVal) => {
              setSelectedTutorial(newVal);
            }}
            values={allTutorials.reduce((map, tutorial) => {
              map[tutorial.name] = {
                name: tutorial.name,
              };
              return map;
            }, {})}
            virtualised
          />

          <GameButton
            disabled={!selectedTutorial}
            onClick={() => {
              if (!selectedTutorial) {
                return;
              }
              dispatch(resetTutorial(selectedTutorial));
              setShowResetTutorial(false);
            }}
          >
            {t('Reset tutorial flags')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  };

  return (
    <>
      {props.children}
      {!hideUI && (isDev.isDebug || isDev.isDebugOverride) ? (
        <>
          <Portal container={battleDebugTarget ?? document.body}>
            <Box
              sx={
                battleDebugTarget
                  ? { display: 'contents' }
                  : {
                      width: '100vw',
                      height: '100vh',
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      pointerEvents: 'none',
                    }
              }
            >
              <IconButton
                ref={ref}
                aria-label={t('Debug')}
                onClick={() => setOpen(true)}
                sx={{
                  position: battleDebugTarget ? 'relative' : 'absolute',
                  background: 'darkgrey',
                  pointerEvents: 'all',
                  zIndex: 999999999,
                }}
                style={{
                  ...(battleDebugTarget
                    ? { width: 40, height: 40, minWidth: 40, padding: 7 }
                    : currentScreen === 'battles'
                      ? { top: 16, right: 112 }
                      : getDebugButtonPosition(isCombat, hideBugReportButton)),
                  visibility: keyState.keyDown.Alt ? 'hidden' : 'visible',
                }}
              >
                <Adb />
              </IconButton>
            </Box>
          </Portal>
          {open && (
            <Popover
              anchorEl={ref.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              open={true}
              onClose={() => setOpen(false)}
              sx={{ pointerEvents: 'all', zIndex: 999999999 }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <GameButton
                  onClick={() => {
                    const newPlayer = { ...player.player };
                    resetPlayerHp(newPlayer, charactersState, breakthrough);
                    dispatch(updatePlayer(newPlayer));
                    setOpen(false);
                  }}
                >
                  {t('Reset HP')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    const newPlayer = { ...player.player };
                    newPlayer.hp = Math.max(
                      1,
                      newPlayer.hp -
                        Math.floor(
                          createPlayerCombatEntity(newPlayer, breakthrough).stats.maxhp * 0.1,
                        ),
                    );
                    dispatch(updatePlayer(newPlayer));
                  }}
                >
                  {t('Lose hp')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(endEvent());
                    setOpen(false);
                  }}
                >
                  {t('Clear event')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(clearTutorial());
                    setOpen(false);
                  }}
                >
                  {t('Clear Tutorial')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(clearCrafting());
                    setOpen(false);
                  }}
                >
                  {t('Clear crafting')}
                </GameButton>

                <GameButton
                  disabled={currentScreen !== 'battles'}
                  onClick={() => {
                    dispatch(clearBattle());
                    setOpen(false);
                  }}
                >
                  {t('Clear Battle')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(cleanupCombat());
                    setOpen(false);
                  }}
                >
                  {t('Clear combat')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(cleanupTournament());
                    setOpen(false);
                  }}
                >
                  {t('Clear tournament')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(cleanupDualCultivation());
                    setOpen(false);
                  }}
                >
                  {t('Clear Dual Cultivation')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(cleanupMysticalRegion());
                    setOpen(false);
                  }}
                >
                  {t('Clear Mystical Region')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(cleanupExpedition());
                    setOpen(false);
                  }}
                >
                  {t('Clear Expedition')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    const newBreakthrough = { ...breakthrough };

                    newBreakthrough.bodyForging = {
                      ...(newBreakthrough.bodyForging ?? {}),
                      forging: {
                        ...(newBreakthrough.bodyForging?.forging ?? {
                          count: 6,
                          forgedStats: newBreakthrough.bodyForging?.forging?.forgedStats ?? {
                            eyes: true,
                            meridians: true,
                            muscles: true,
                            dantian: true,
                            digestion: true,
                            flesh: true,
                          },
                        }),
                      },
                    };
                    dispatch(updateBreakthrough(newBreakthrough));
                    dispatch(forgeStat('eyes'));
                    dispatch(forgeStat('dantian'));
                    dispatch(forgeStat('digestion'));
                    dispatch(forgeStat('flesh'));
                    dispatch(forgeStat('meridians'));
                    dispatch(forgeStat('muscles'));
                  }}
                >
                  {t('Forge All Stats')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    dispatch(increasePhysicalStat({ stat: 'dantian', amount: 10 }));
                    dispatch(increasePhysicalStat({ stat: 'muscles', amount: 10 }));
                    dispatch(increasePhysicalStat({ stat: 'flesh', amount: 10 }));
                  }}
                >
                  {t('Increase Stats')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    const auction = produceAuction(
                      player.player.realm,
                      flags,
                      new Set(),
                      new Set(),
                      new Set(),
                      sect,
                    );

                    dispatch(initAuction({ auction, playerFunds: inventory.money }));
                    dispatch(initAuctionItem());
                    setOpen(false);
                  }}
                >
                  {t('Start Auction')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    const event: GameEvent = {
                      location: nineMountainSectName,
                      steps: [
                        {
                          kind: 'text',
                          text: `Testing create buff in expedition state`,
                        },
                        {
                          kind: 'createBuff',
                          buff: {
                            name: 'Test buff',
                            icon: '',
                            canStack: true,
                            stats: {
                              power: {
                                value: 0.01,
                                stat: 'power',
                              },
                            },
                            stacks: 1,
                            stacksAreDays: true,
                          },
                          amount: '240',
                          persistBeyondEvent: true,
                          debuff: false,
                        },
                        {
                          kind: 'createBuff',
                          buff: {
                            name: 'Test debuff',
                            icon: '',
                            canStack: true,
                            stats: {
                              power: {
                                value: -0.01,
                                stat: 'power',
                              },
                            },
                            stacks: 1,
                            stacksAreDays: true,
                          },
                          amount: '240',
                          persistBeyondEvent: true,
                          debuff: true,
                        },
                      ],
                    };

                    const test: Record<string, number> = {};
                    test['testCount'] = 10;
                    dispatch(
                      startEvent({
                        player: player.player,
                        gameEvent: event,
                        quest: undefined,
                        eventFlags: test,
                      }),
                    );

                    setOpen(false);
                  }}
                >
                  {t('Test event')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowCalender(true);
                    setOpen(false);
                  }}
                >
                  {t('Calendar')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowSkipRealm(true);
                    setOpen(false);
                  }}
                >
                  {t('Skip Realm')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setShowProgression(true);
                    setOpen(false);
                  }}
                >
                  {t('Progression')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowCharacter(true);
                    setOpen(false);
                  }}
                >
                  {t('Character')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowGuild(true);
                    setOpen(false);
                  }}
                >
                  {t('Guild', {}, 'screen')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowQuest(true);
                    setOpen(false);
                  }}
                >
                  {t('Quest')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowSpawnCombat(true);
                    setOpen(false);
                  }}
                >
                  {t('Spawn Combat')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowSetFlag(true);
                    setOpen(false);
                  }}
                >
                  {t('Set Flag')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowResetTutorial(true);
                    setOpen(false);
                  }}
                >
                  {t('Reset Tutorial')}
                </GameButton>

                <GameButton
                  onClick={() => {
                    setShowAddItem(true);
                    setOpen(false);
                  }}
                >
                  {t('Inventory')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setShowTechs(true);
                    setOpen(false);
                  }}
                >
                  {t('Techs')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setShowMonsterTest(true);
                    setOpen(false);
                  }}
                >
                  {t('Monster Balance Test')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setShowCombatFairnessTest(true);
                    setOpen(false);
                  }}
                >
                  {t('Combat Fairness Test')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setShowStanceValidityTest(true);
                    setOpen(false);
                  }}
                >
                  {t('Stance Validity Test')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setShowTranslations(true);
                    setOpen(false);
                  }}
                >
                  {t('Translations')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setGameStateEditObject(reduxContext?.store.getState() as unknown);
                    setGameStateEditError(null);
                    setShowGameState(true);
                    setOpen(false);
                  }}
                >
                  {t('Game State')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    window.app?.toggleDevTools?.();
                    setOpen(false);
                  }}
                >
                  {t('Open Dev Tools')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    console.log(reduxContext?.store.getState());
                    setOpen(false);
                  }}
                >
                  {t('Print game state')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    console.log(flags);
                    setOpen(false);
                  }}
                >
                  {t('Print game flags')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    keybindingContext.printScopes();
                    setOpen(false);
                  }}
                >
                  {t('Print keybinding state')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    dispatch(
                      updateBreakthrough({
                        ...breakthrough,
                        pillarCreation: undefined,
                      }),
                    );
                    setOpen(false);
                  }}
                >
                  {t('Reset Pillar Grid')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    dispatch(clearAllIncursions());
                    setOpen(false);
                  }}
                >
                  {t('Clear all incursions')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    const event: GameEvent = {
                      location: location.current,
                      steps: [
                        {
                          kind: 'text',
                          text: 'You have been invited to the Jade Cutting competition. Do you wish to participate?',
                        },
                        {
                          kind: 'stoneCutting',
                          realm: 'pillarCreation',
                        },
                        {
                          kind: 'text',
                          text: 'You had fun',
                        },
                      ],
                    };
                    dispatch(
                      startEvent({
                        player: player.player,
                        gameEvent: event,
                        quest: undefined,
                      }),
                    );

                    setOpen(false);
                  }}
                >
                  {t('Jade Cutting')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    const event: GameEvent = {
                      location: location.current,
                      steps: [
                        {
                          kind: 'text',
                          text: 'Get building.',
                        },
                        (() => {
                          const nodes: {
                            nodeId: FormationNodeId;
                            count: number;
                          }[] = [];
                          const glyphs: {
                            nodeId: FormationGlyphId;
                            count: number;
                          }[] = [];
                          for (const node of Object.values(formationNodes)) {
                            if (getNodeRole(node) === 'glyph') {
                              glyphs.push({
                                nodeId: node.id as FormationGlyphId,
                                count: 55,
                              });
                            } else {
                              nodes.push({
                                nodeId: node.id as FormationNodeId,
                                count: 55,
                              });
                            }
                          }
                          return {
                            kind: 'formationPuzzle',
                            flagPrefix: 'showcase',
                            displayName: 'Symbol Library',
                            layout: `
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                               . . . . . . . . . . . . . . . . . .
                              `,
                            pool: { nodes, glyphs },
                            winCondition: [],
                            success: [],
                            failure: [],
                            isTutorial: true,
                          };
                        })(),
                      ],
                    };
                    dispatch(
                      startEvent({
                        player: player.player,
                        gameEvent: event,
                        quest: undefined,
                      }),
                    );

                    setOpen(false);
                  }}
                >
                  {t('Formation Puzzle Builder')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    const rng = new Prando();
                    const newPlayer = { ...player.player };

                    // Randomly select gender
                    newPlayer.sex = rng.nextArrayItem([...sexes]);

                    // Selector positions are transient; persist only the chosen stable ID.
                    const imageOptions = getPlayerImageOptions(newPlayer.sex);
                    newPlayer.imageId = rng.nextArrayItem(imageOptions).id;
                    newPlayer.imageIndex = undefined;

                    dispatch(updatePlayer(newPlayer));
                    setOpen(false);
                  }}
                >
                  {t('Randomize Gender & Image')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    dispatch(
                      setFlag({
                        flag: 'debugCoordinateDisplay',
                        value: flags['debugCoordinateDisplay'] ? 0 : 1,
                      }),
                    );
                    setOpen(false);
                  }}
                >
                  {flags['debugCoordinateDisplay']
                    ? t('Disable Coordinate Debug')
                    : t('Enable Coordinate Debug')}
                </GameButton>
                <GameButton
                  onClick={() => {
                    setDebugImmortal(!immortalEnabled);
                    setImmortalEnabled(!immortalEnabled);
                    setOpen(false);
                  }}
                >
                  {immortalEnabled
                    ? t('Disable Combat Immortality')
                    : t('Enable Combat Immortality')}
                </GameButton>
                <GameButton onClick={() => spawnTournament(diaoGianLiangTiaoII.id)}>
                  {t('Spawn Tournament')}
                </GameButton>
                <GameButton onClick={() => spawnTournament(debugMixedBracket.id)}>
                  {t('Spawn Mixed Tournament')}
                </GameButton>
                <GameButton onClick={() => spawnTournament(debugCraftingBracket.id)}>
                  {t('Spawn Crafting Tournament')}
                </GameButton>
              </Box>
            </Popover>
          )}
          {getAddItemDialog()}
          {getTechsDialog()}
          {showSkipRealm && (
            <GameDialog id="debug-skip-realm" onClose={() => setShowSkipRealm(false)} width="sm">
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px',
                }}
              >
                <Typography variant="h6">{t('Skip Realm')}</Typography>
                <Typography>
                  {t(
                    'Complete the preceding realm skips in order, including their rewards and unlocks.',
                  )}
                </Typography>
                <GameButton
                  onClick={() => {
                    const newPlayer = { ...player.player };
                    if (newPlayer.realmProgress === 'Early') {
                      newPlayer.realmProgress = 'Middle';
                    } else if (newPlayer.realmProgress === 'Middle') {
                      newPlayer.realmProgress = 'Late';
                    }
                    dispatch(updatePlayer(newPlayer));

                    setShowSkipRealm(false);
                  }}
                >
                  {t('Skip minor realm')}
                </GameButton>
                {debugSkipRealms.map((realm) => (
                  <GameButton
                    key={realm}
                    disabled={realms.indexOf(realm) <= realms.indexOf(player.player.realm)}
                    onClick={() => {
                      dispatch(skipToRealm(realm));
                      setShowSkipRealm(false);
                    }}
                  >
                    {t(realmToName[realm])}
                  </GameButton>
                ))}
              </Box>
            </GameDialog>
          )}
          {getProgressionDialog()}
          {getCalenderDialog()}
          {getSpawnCombatDialog()}
          {getSetFlagDialog()}
          {getCharacterDialog()}
          {getQuestDialog()}
          {getGuildDialog()}
          {getResetTutorialDialog()}
          {getMonsterTestDialog()}
          {getCombatFairnessTestDialog()}
          {getStanceValidityTestDialog()}
          {getTranslationsDialog()}
          {getGameStateDialog()}
        </>
      ) : null}
    </>
  );
};
