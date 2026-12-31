import type { Buff, CombatEntity, ModAPI, ModOptionsFC, RootState } from 'afnm-types';
import energyOverlayUrl from '../assets/energyOverlay.webp';
import hpBarFrameUrl from '../assets/hpBar.webp';
import transparentIconUrl from '../assets/transparent-icon.svg';
import {
  CUSTOM_ORPHAN_COMBAT_SPRITE_SCALE_FLAG,
  CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG,
  CUSTOM_ORPHAN_FREE_CRAFTING_FLAG,
  CUSTOM_ORPHAN_ITEM_GAIN_MULTIPLIER_FLAG,
  CUSTOM_ORPHAN_REPUTATION_MULTIPLIER_FLAG,
  CUSTOM_ORPHAN_SEGMENTED_HEALTH_FLAG,
  customOrphanBackground,
} from './customBackground';
import { customOrphanDestiny } from './customDestiny';
import {
  DEFAULT_COLOR_TEMPERATURE_KELVIN,
  DEFAULT_ITEM_GAIN_MULTIPLIER,
  getColorTemperatureFlagKey,
  getCombatSpriteScaleFlagKey,
  getEnabledFlagKey,
  getItemGainMultiplierFlagKey,
  getReputationGainMultiplierFlagKey,
  kelvinToRgb,
  MAX_COLOR_TEMPERATURE_KELVIN,
  MAX_COMBAT_SPRITE_SCALE,
  MAX_ITEM_GAIN_MULTIPLIER,
  MAX_REPUTATION_GAIN_MULTIPLIER,
  MIN_COLOR_TEMPERATURE_KELVIN,
  MIN_COMBAT_SPRITE_SCALE,
  MIN_ITEM_GAIN_MULTIPLIER,
  MIN_REPUTATION_GAIN_MULTIPLIER,
  normalizeColorTemperatureKelvin,
  normalizeCombatSpriteScale,
  normalizeEnabledFlag,
  normalizeItemGainMultiplier,
  normalizeReputationGainMultiplier,
  readTemplateConfig,
  type TemplateConfig,
} from './config';

function getModMetadata() {
  return typeof MOD_METADATA !== 'undefined' ? MOD_METADATA : null;
}

const MOD_TAG = `[${getModMetadata()?.name ?? 'mod'}]`;
const MOD_NAME = getModMetadata()?.name ?? '';
const COLOR_TEMPERATURE_FLAG_KEY = getColorTemperatureFlagKey(MOD_NAME);
const ENABLED_FLAG_KEY = getEnabledFlagKey(MOD_NAME);
const COMBAT_SPRITE_SCALE_FLAG_KEY = getCombatSpriteScaleFlagKey(MOD_NAME);
const ITEM_GAIN_MULTIPLIER_FLAG_KEY = getItemGainMultiplierFlagKey(MOD_NAME);
const REPUTATION_GAIN_MULTIPLIER_FLAG_KEY = getReputationGainMultiplierFlagKey(MOD_NAME);
const COLOR_TEMPERATURE_FILTER_ID = `${MOD_NAME || 'afnm-mod'}-color-temperature-filter`;
const COLOR_TEMPERATURE_DEFS_ID = `${COLOR_TEMPERATURE_FILTER_ID}-defs`;
const SCALED_COMBAT_POSE_IMAGES = new WeakSet<object>();
const FREE_CRAFTING_BATCH_LIMIT = 50;
const TEMPORARY_CRAFT_INGREDIENT_MARKER = '__customOrphanFreeCraftingStacks';
const HIDDEN_CRAFT_INGREDIENT_MARKER = '__customOrphanHiddenCraftingStacks';
const PLAYER_HEALTH_SEGMENTS_TOTAL = 3;
const PLAYER_HEALTH_PHASE_HUES = [120, 30, 0] as const;
const RED_SMOKE_AURA_OVERLAY_ID = `${MOD_NAME || 'afnm-mod'}-crimson-smoke-overlay`;
const RED_SMOKE_AURA_STYLE_ID = `${RED_SMOKE_AURA_OVERLAY_ID}-styles`;
const RED_SMOKE_AURA_ANIMATION = `afnm-${(MOD_NAME || 'mod').replace(/[^a-zA-Z0-9_-]/g, '-')}-crimson-smoke-flow`;
const PLAYER_HEALTH_COLOR_OVERLAY_ID = `${MOD_NAME || 'afnm-mod'}-player-health-color-overlay`;
const PLAYER_HEALTH_SEGMENTS_ENABLED_FLAG = `${MOD_NAME}.playerHealthSegmentsEnabled`;
const PLAYER_HEALTH_SEGMENTS_REMAINING_FLAG = `${MOD_NAME}.playerHealthSegmentsRemaining`;
const PLAYER_HEALTH_SEGMENT_MAX_HP_FLAG = `${MOD_NAME}.playerHealthSegmentMaxHp`;
const PLAYER_HEALTH_SEGMENT_BREAK_PENDING_FLAG = `${MOD_NAME}.playerHealthSegmentBreakPending`;
const RED_SMOKE_AURA_BUFF_NAME = `${MOD_NAME} Crimson Smoke Aura`;
const RED_SMOKE_AURA_BUFF: Buff = {
  name: RED_SMOKE_AURA_BUFF_NAME,
  displayName: 'Crimson Smoke Aura',
  icon: transparentIconUrl,
  canStack: false,
  stats: undefined,
  stacks: 1,
  deweight: true,
};
const DISABLE_IMMUNITY_STATS = [
  'fistDisabled',
  'bloodDisabled',
  'blossomDisabled',
  'cloudDisabled',
  'celestialDisabled',
  'weaponDisabled',
  'noneDisabled',
  'pillsDisabled',
  'dropletsDisabled',
] as const;

let lastKnownLocation: string | null = null;
let originalRootFilter: string | null = null;

function log(message: string, ...args: unknown[]) {
  console.log(MOD_TAG, message, ...args);
}

function getSnapshot(): RootState | null {
  return window.modAPI?.getGameStateSnapshot?.() ?? null;
}

function hasCustomOrphanBackground(modApi: ModAPI): boolean {
  return (
    modApi.getGameStateSnapshot?.().player.player.background.includes(customOrphanBackground.name) ??
    false
  );
}

function getGlobalFlags(): Record<string, number> {
  return window.modAPI?.actions?.getGlobalFlags?.() ?? {};
}

function getConfig(): TemplateConfig {
  return readTemplateConfig(getGlobalFlags(), getModMetadata()?.name ?? '');
}

function setEnabled(enabled: boolean): TemplateConfig {
  window.modAPI?.actions?.setGlobalFlag?.(
    ENABLED_FLAG_KEY,
    normalizeEnabledFlag(enabled),
  );
  return getConfig();
}

function setCombatSpriteScale(scale: number): TemplateConfig {
  window.modAPI?.actions?.setGlobalFlag?.(
    COMBAT_SPRITE_SCALE_FLAG_KEY,
    normalizeCombatSpriteScale(scale),
  );
  return getConfig();
}

function setColorTemperatureKelvin(kelvin: number): TemplateConfig {
  window.modAPI?.actions?.setGlobalFlag?.(
    COLOR_TEMPERATURE_FLAG_KEY,
    normalizeColorTemperatureKelvin(kelvin),
  );
  const config = getConfig();
  applyColorTemperature(config);
  return config;
}

function setItemGainMultiplier(multiplier: number): TemplateConfig {
  window.modAPI?.actions?.setGlobalFlag?.(
    ITEM_GAIN_MULTIPLIER_FLAG_KEY,
    normalizeItemGainMultiplier(multiplier),
  );
  return getConfig();
}

function setReputationGainMultiplier(multiplier: number): TemplateConfig {
  window.modAPI?.actions?.setGlobalFlag?.(
    REPUTATION_GAIN_MULTIPLIER_FLAG_KEY,
    normalizeReputationGainMultiplier(multiplier),
  );
  return getConfig();
}

function applyColorTemperature(config: TemplateConfig = getConfig()) {
  if (typeof document === 'undefined' || !document.body) return;

  const root = document.documentElement;
  const defs = document.getElementById(COLOR_TEMPERATURE_DEFS_ID);
  if (!config.enabled) {
    if (originalRootFilter !== null) root.style.filter = originalRootFilter;
    defs?.remove();
    originalRootFilter = null;
    return;
  }

  if (originalRootFilter === null) originalRootFilter = root.style.filter;

  let filter = document.getElementById(
    COLOR_TEMPERATURE_FILTER_ID,
  ) as SVGFilterElement | null;
  let matrix = filter?.querySelector('feColorMatrix') as SVGFEColorMatrixElement | null;
  if (!filter || !matrix) {
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.id = COLOR_TEMPERATURE_DEFS_ID;
    svg.setAttribute('aria-hidden', 'true');
    Object.assign(svg.style, {
      position: 'absolute',
      width: '0',
      height: '0',
      overflow: 'hidden',
    });

    const newFilter = document.createElementNS(svgNamespace, 'filter');
    newFilter.id = COLOR_TEMPERATURE_FILTER_ID;
    newFilter.setAttribute('color-interpolation-filters', 'sRGB');
    newFilter.setAttribute('x', '0');
    newFilter.setAttribute('y', '0');
    newFilter.setAttribute('width', '100%');
    newFilter.setAttribute('height', '100%');

    const newMatrix = document.createElementNS(svgNamespace, 'feColorMatrix');
    newMatrix.setAttribute('type', 'matrix');
    newFilter.appendChild(newMatrix);
    svg.appendChild(newFilter);
    document.body.appendChild(svg);
    filter = newFilter;
    matrix = newMatrix;
  }

  const [red, green, blue] = kelvinToRgb(config.colorTemperatureKelvin);
  // PD80 also restores the original HSL lightness after applying these gains.
  // SVG filters expose a linear channel matrix, so normalize the gains by their
  // Rec. 709 luminance to keep neutral midtones from dimming as the temperature
  // moves away from 6500 K.
  const luminance = Math.max(0.0001, red * 0.2126 + green * 0.7152 + blue * 0.0722);
  const preservedRed = red / luminance;
  const preservedGreen = green / luminance;
  const preservedBlue = blue / luminance;
  matrix.setAttribute(
    'values',
    `${preservedRed} 0 0 0 0 0 ${preservedGreen} 0 0 0 0 0 ${preservedBlue} 0 0 0 0 0 1 0`,
  );
  root.style.filter = `url("#${COLOR_TEMPERATURE_FILTER_ID}")${originalRootFilter ? ` ${originalRootFilter}` : ''}`;
}

function ensureDefaultConfig() {
  const flags = getGlobalFlags();
  if (flags[ENABLED_FLAG_KEY] === undefined) {
    window.modAPI?.actions?.setGlobalFlag?.(ENABLED_FLAG_KEY, 1);
  }
}

function updateLastKnownLocation(snapshot: RootState | null) {
  lastKnownLocation = snapshot?.location?.current ?? null;
}

function createTextElement(
  createElement: (...args: unknown[]) => unknown,
  type: string,
  key: string,
  text: string,
  style: Record<string, string | number> = {},
) {
  return createElement(type, { key, style }, text);
}

function applyCombatSpriteScale(combatEntity: CombatEntity, multiplier: number) {
  if (multiplier === 1) return;

  // AFNM resolves and assigns the live portrait pack once more after this hook.
  // The renderScale accessor catches its idle-scale assignment; the action-pose
  // scales are separate fields and need to be multiplied after that final pass.
  let baseScale = combatEntity.renderScale;
  const getScaledRenderScale = () => baseScale * multiplier;
  Object.defineProperty(combatEntity, 'renderScale', {
    configurable: true,
    enumerable: true,
    get: getScaledRenderScale,
    set: (value: number) => {
      baseScale = value;
    },
  });

  queueMicrotask(() => {
    const descriptor = Object.getOwnPropertyDescriptor(combatEntity, 'renderScale');
    if (descriptor?.get !== getScaledRenderScale || descriptor.configurable === false) {
      return;
    }

    Object.defineProperty(combatEntity, 'renderScale', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: getScaledRenderScale(),
    });

    for (const pose of [
      'supportImage',
      'defensiveImage',
      'utilityImage',
      'aggressiveImage',
      'offensiveImage',
      'hitImage',
    ] as const) {
      const image = combatEntity[pose];
      if (image && !SCALED_COMBAT_POSE_IMAGES.has(image)) {
        const scaledImage = { ...image, scale: image.scale * multiplier };
        SCALED_COMBAT_POSE_IMAGES.add(scaledImage);
        combatEntity[pose] = scaledImage;
      }
    }
  });
}

function registerCombatPoseScaleRefresh(modApi: ModAPI) {
  modApi.hooks?.onReduxAction?.((_actionType, before, after) => {
    const beforePlayer = before.combat.playerState;
    const afterPlayer = after.combat.playerState;
    if (!afterPlayer || afterPlayer === beforePlayer) return after;

    const hasBackground = after.player.player.background.includes(customOrphanBackground.name);
    const hasBackgroundFlag = after.gameData.flags[CUSTOM_ORPHAN_COMBAT_SPRITE_SCALE_FLAG] === 1;
    if (!hasBackground && !hasBackgroundFlag) return after;

    const config = getConfig();
    if (!config.enabled || config.combatSpriteScale === 1) return after;
    const multiplier = config.combatSpriteScale;
    let playerState = afterPlayer;
    let changed = false;

    if (beforePlayer && afterPlayer.renderScale !== beforePlayer.renderScale) {
      playerState = { ...playerState, renderScale: afterPlayer.renderScale * multiplier };
      changed = true;
    }

    for (const pose of [
      'supportImage',
      'defensiveImage',
      'utilityImage',
      'aggressiveImage',
      'offensiveImage',
      'hitImage',
    ] as const) {
      const image = playerState[pose];
      if (!image || SCALED_COMBAT_POSE_IMAGES.has(image)) continue;

      const previousImage = beforePlayer?.[pose];
      // playerCombatImages preserves an already-scaled pose when only its art
      // changes. Equal scales mean the replacement already carries our size.
      if (previousImage && image.scale === previousImage.scale) {
        SCALED_COMBAT_POSE_IMAGES.add(image);
        continue;
      }

      const scaledImage = { ...image, scale: image.scale * multiplier };
      SCALED_COMBAT_POSE_IMAGES.add(scaledImage);
      playerState = { ...playerState, [pose]: scaledImage };
      changed = true;
    }

    if (!changed) return after;
    return {
      ...after,
      combat: {
        ...after.combat,
        playerState,
      },
    };
  });
}

/**
 * Add buffs here when the player loses a health segment. `segmentsRemaining`
 * is the number of full segments left after the transition. Keep this empty
 * until a specific transition reward is chosen.
 */
function getPlayerHealthSegmentTransitionBuffs(_segmentsRemaining: number): Buff[] {
  return [];
}

function removeDisableEffectsFromEntity(entity: CombatEntity): CombatEntity {
  let statsChanged = false;
  const stats = { ...entity.stats };
  for (const name of DISABLE_IMMUNITY_STATS) {
    if (stats[name] !== 0) {
      stats[name] = 0;
      statsChanged = true;
    }
  }

  let buffsChanged = false;
  const buffs = entity.buffs.map((buff) => {
    if (!buff.stats) return buff;
    const buffStats = { ...buff.stats };
    let buffChanged = false;
    for (const name of DISABLE_IMMUNITY_STATS) {
      if (buffStats[name] !== undefined) {
        delete buffStats[name];
        buffChanged = true;
      }
    }
    if (!buffChanged) return buff;
    buffsChanged = true;
    return { ...buff, stats: buffStats };
  });

  if (!statsChanged && !buffsChanged) return entity;
  return {
    ...entity,
    stats,
    buffs,
    _cachedHash: undefined,
    _structuralHash: undefined,
    _buffIndexes: undefined,
    _preTriggerSnapshot: undefined,
    _statStamp: (entity._statStamp ?? 0) + 1,
  };
}

function ensureRedSmokeAura(playerState: CombatEntity): CombatEntity {
  if (playerState.buffs.some((buff) => buff.name === RED_SMOKE_AURA_BUFF_NAME)) {
    return playerState;
  }

  return {
    ...playerState,
    buffs: [
      ...playerState.buffs,
      { ...RED_SMOKE_AURA_BUFF, uniqueId: RED_SMOKE_AURA_BUFF_NAME },
    ],
    _cachedHash: undefined,
    _structuralHash: undefined,
    _buffIndexes: undefined,
    _preTriggerSnapshot: undefined,
    _statStamp: (playerState._statStamp ?? 0) + 1,
  };
}

function ensureRedSmokeAuraStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById(RED_SMOKE_AURA_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = RED_SMOKE_AURA_STYLE_ID;
  style.textContent = `
    @keyframes ${RED_SMOKE_AURA_ANIMATION} {
      0% { opacity: 0; transform: translate3d(0, 20px, 0) scale(.82, .78); }
      16% { opacity: .9; }
      52% { opacity: .76; transform: translate3d(var(--smoke-drift), -18px, 0) scale(1, 1); }
      84% { opacity: .22; transform: translate3d(var(--smoke-drift), -58px, 0) scale(.92, 1.12); }
      100% { opacity: 0; transform: translate3d(0, 20px, 0) scale(.82, .78); }
    }
  `;
  document.head.appendChild(style);
}

function updateRedSmokeAuraOverlay(modApi: ModAPI) {
  if (typeof document === 'undefined') return;
  const combat = modApi.combat?.getCombatState?.();
  const playerHasAura =
    getConfig().enabled &&
    combat?.playerState?.buffs.some((buff) => buff.name === RED_SMOKE_AURA_BUFF_NAME);
  let overlay = document.getElementById(RED_SMOKE_AURA_OVERLAY_ID);
  if (!playerHasAura) {
    overlay?.remove();
    return;
  }

  const playerCombatEntity = document.querySelector<HTMLElement>('#combatEntity');
  const playerAvatar = playerCombatEntity?.querySelector<HTMLElement>('#avatar');
  if (!playerAvatar) return;

  const sprite =
    playerAvatar.querySelector<HTMLCanvasElement>('canvas') ??
    playerAvatar.querySelector<HTMLImageElement>('img[aria-hidden="true"]');
  const spriteContainer = sprite?.parentElement ?? playerAvatar;

  playerAvatar
    .querySelectorAll<HTMLElement>('canvas, img[aria-hidden="true"]')
    .forEach((avatarLayer) => avatarLayer.style.setProperty('z-index', '5', 'important'));

  if (!overlay) {
    ensureRedSmokeAuraStyles();
    overlay = document.createElement('div');
    overlay.id = RED_SMOKE_AURA_OVERLAY_ID;
    overlay.setAttribute('aria-hidden', 'true');
    Object.assign(overlay.style, {
      position: 'absolute',
      inset: '0',
      overflow: 'visible',
      pointerEvents: 'none',
      zIndex: '4',
    });

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 320 460');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    Object.assign(svg.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      overflow: 'visible',
      mixBlendMode: 'normal',
      filter: 'blur(2px)',
    });

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <linearGradient id="${RED_SMOKE_AURA_OVERLAY_ID}-gradient" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stop-color="#4a0010" stop-opacity=".24" />
        <stop offset="28%" stop-color="#710017" stop-opacity=".82" />
        <stop offset="66%" stop-color="#88001d" stop-opacity=".68" />
        <stop offset="100%" stop-color="#a00025" stop-opacity="0" />
      </linearGradient>
      <radialGradient id="${RED_SMOKE_AURA_OVERLAY_ID}-ground">
        <stop offset="0%" stop-color="#620014" stop-opacity=".62" />
        <stop offset="100%" stop-color="#43000e" stop-opacity="0" />
      </radialGradient>
    `;
    svg.appendChild(defs);

    const groundGlow = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    groundGlow.setAttribute('cx', '160');
    groundGlow.setAttribute('cy', '440');
    groundGlow.setAttribute('rx', '98');
    groundGlow.setAttribute('ry', '24');
    groundGlow.setAttribute('fill', `url(#${RED_SMOKE_AURA_OVERLAY_ID}-ground)`);
    groundGlow.setAttribute('filter', 'blur(8px)');
    svg.appendChild(groundGlow);

    const smokePaths = [
      { d: 'M111 450 C74 400 122 352 146 312 C177 261 111 227 139 180 C161 143 180 109 163 49 C213 102 197 153 176 195 C147 254 223 288 176 346 C148 382 158 421 151 450 Z', drift: -20, duration: 4.7, delay: -2.9 },
      { d: 'M177 450 C211 396 163 361 184 317 C211 262 162 232 180 188 C194 153 222 109 205 31 C257 104 231 154 216 197 C195 252 259 293 213 349 C185 384 194 420 204 450 Z', drift: 17, duration: 4.2, delay: -1.8 },
      { d: 'M137 450 C103 407 147 370 125 332 C95 281 144 246 123 202 C105 166 89 132 111 66 C62 123 84 172 100 210 C125 265 59 299 101 353 C126 385 116 419 106 450 Z', drift: -15, duration: 5.1, delay: -.7 },
      { d: 'M194 450 C159 409 205 369 227 329 C253 282 207 241 228 202 C250 160 270 123 246 57 C298 116 272 166 255 208 C232 263 297 296 254 350 C229 381 241 421 249 450 Z', drift: 22, duration: 4.5, delay: -3.6 },
      { d: 'M152 450 C125 405 171 378 155 337 C137 291 178 259 158 219 C140 182 151 137 176 91 C184 158 171 185 187 222 C209 274 174 303 187 346 C199 386 180 419 179 450 Z', drift: 11, duration: 5.4, delay: -1.2 },
    ];
    const gradientId = `${RED_SMOKE_AURA_OVERLAY_ID}-gradient`;
    smokePaths.forEach((smoke) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', smoke.d);
      path.setAttribute('fill', `url(#${gradientId})`);
      path.setAttribute('stroke', '#650015');
      path.setAttribute('stroke-opacity', '.42');
      path.setAttribute('stroke-width', '12');
      path.setAttribute('stroke-linejoin', 'round');
      path.style.transformBox = 'fill-box';
      path.style.transformOrigin = 'center bottom';
      path.style.setProperty('--smoke-drift', `${smoke.drift}px`);
      path.style.animationName = RED_SMOKE_AURA_ANIMATION;
      path.style.animationDuration = `${smoke.duration}s`;
      path.style.animationDelay = `${smoke.delay}s`;
      path.style.animationTimingFunction = 'ease-in-out';
      path.style.animationIterationCount = 'infinite';
      svg.appendChild(path);
    });
    overlay.appendChild(svg);
  }

  if (overlay.parentElement !== spriteContainer) {
    spriteContainer.insertBefore(overlay, spriteContainer.firstChild);
  }
}

function registerPlayerSegmentedHealth(modApi: ModAPI) {
  const initializeSegments = (
    playerState: CombatEntity,
    gameFlags: Record<string, number>,
  ): CombatEntity => {
    const totalMaxHp = Math.max(1, playerState.stats.maxhp);
    const segmentMaxHp = totalMaxHp / PLAYER_HEALTH_SEGMENTS_TOTAL;
    const startingHp = Math.max(0, Math.min(totalMaxHp, playerState.stats.hp));
    const segmentsRemaining = startingHp > 0
      ? Math.min(PLAYER_HEALTH_SEGMENTS_TOTAL, Math.ceil(startingHp / segmentMaxHp))
      : 0;
    const activeSegmentHp = segmentsRemaining > 0
      ? startingHp - (segmentsRemaining - 1) * segmentMaxHp
      : 0;

    gameFlags[PLAYER_HEALTH_SEGMENTS_ENABLED_FLAG] = 1;
    gameFlags[PLAYER_HEALTH_SEGMENTS_REMAINING_FLAG] = segmentsRemaining;
    gameFlags[PLAYER_HEALTH_SEGMENT_MAX_HP_FLAG] = segmentMaxHp;
    gameFlags[PLAYER_HEALTH_SEGMENT_BREAK_PENDING_FLAG] = 0;

    return {
      ...playerState,
      stats: {
        ...playerState.stats,
        maxhp: segmentMaxHp,
        hp: activeSegmentHp,
      },
      _cachedHash: undefined,
      _structuralHash: undefined,
      _buffIndexes: undefined,
      _preTriggerSnapshot: undefined,
      _statStamp: (playerState._statStamp ?? 0) + 1,
    };
  };

  modApi.hooks?.onBeforeCombat?.((_enemies, originalPlayerState, gameFlags) => {
    if (
      !getConfig().enabled ||
      (gameFlags[CUSTOM_ORPHAN_SEGMENTED_HEALTH_FLAG] !== 1 &&
        !hasCustomOrphanBackground(modApi))
    ) {
      return { enemies: _enemies, playerState: originalPlayerState };
    }
    return {
      enemies: _enemies,
      playerState: ensureRedSmokeAura(initializeSegments(originalPlayerState, gameFlags)),
    };
  });

  modApi.hooks?.onCalculateDamage?.((_attacker, defender, damage, _damageType, gameFlags) => {
    if (
      defender.entityType !== 'Player' ||
      gameFlags[PLAYER_HEALTH_SEGMENTS_ENABLED_FLAG] !== 1 ||
      (gameFlags[PLAYER_HEALTH_SEGMENTS_REMAINING_FLAG] ?? 0) <= 1
    ) {
      return damage;
    }

    // A breaking hit spends this segment's remaining HP. Later hits in the
    // same multi-hit action cannot spill into the next bar before the segment
    // transition hook runs.
    if (gameFlags[PLAYER_HEALTH_SEGMENT_BREAK_PENDING_FLAG] === 1) return 0;
    if (damage < defender.stats.hp) return damage;

    gameFlags[PLAYER_HEALTH_SEGMENT_BREAK_PENDING_FLAG] = 1;
    return Math.max(0, defender.stats.hp - 1);
  });

  modApi.hooks?.onCombatAfterStep?.((_step, state) => {
    const gameFlags = state.gameFlags;
    const segmentsRemaining = gameFlags[PLAYER_HEALTH_SEGMENTS_REMAINING_FLAG] ?? 0;
    if (
      !state.playerState ||
      gameFlags[PLAYER_HEALTH_SEGMENTS_ENABLED_FLAG] !== 1 ||
      gameFlags[PLAYER_HEALTH_SEGMENT_BREAK_PENDING_FLAG] !== 1 ||
      segmentsRemaining <= 1
    ) {
      return null;
    }

    const nextSegmentsRemaining = segmentsRemaining - 1;
    const segmentMaxHp = gameFlags[PLAYER_HEALTH_SEGMENT_MAX_HP_FLAG];
    const transitionBuffs = getPlayerHealthSegmentTransitionBuffs(nextSegmentsRemaining);
    const playerState: CombatEntity = {
      ...state.playerState,
      stats: { ...state.playerState.stats, hp: segmentMaxHp },
      ...(transitionBuffs.length > 0 && {
        buffs: [...state.playerState.buffs, ...transitionBuffs],
      }),
      _cachedHash: undefined,
      _structuralHash: undefined,
      _buffIndexes: undefined,
      _preTriggerSnapshot: undefined,
      _statStamp: (state.playerState._statStamp ?? 0) + 1,
    };

    return {
      ...state,
      playerState,
      gameFlags: {
        ...gameFlags,
        [PLAYER_HEALTH_SEGMENTS_REMAINING_FLAG]: nextSegmentsRemaining,
        [PLAYER_HEALTH_SEGMENT_BREAK_PENDING_FLAG]: 0,
      },
    };
  });

  let observedFrameRoot: HTMLElement | null = null;
  let frameStyleObserver: MutationObserver | null = null;
  const stopObservingFrame = () => {
    frameStyleObserver?.disconnect();
    frameStyleObserver = null;
    observedFrameRoot = null;
  };

  const updatePlayerHealthSegmentIndicator = () => {
    if (typeof document === 'undefined') return;
    const combat = modApi.combat?.getCombatState?.();
    const flags = combat?.gameFlags;
    const indicatorId = `${MOD_NAME}-player-health-phase-bars`;
    let indicator = document.getElementById(indicatorId);
    document.getElementById(`${MOD_NAME}-player-health-segments`)?.remove();

    if (
      !combat ||
      !combat.playerState ||
      !flags ||
      flags[PLAYER_HEALTH_SEGMENTS_ENABLED_FLAG] !== 1
    ) {
      indicator?.remove();
      stopObservingFrame();
      return;
    }

    const slot = document.getElementById('topBarPlayerInfo');
    if (!slot) {
      stopObservingFrame();
      return;
    }
    const frameArt = Array.from(slot.querySelectorAll<HTMLElement>('*')).find((element) =>
      element.style.backgroundImage.includes('hpBarrierBuffBar'),
    );
    const frameRoot = frameArt?.parentElement;
    if (!frameRoot) {
      stopObservingFrame();
      return;
    }

    if (!indicator) {
      indicator = document.createElement('div');
      indicator.id = indicatorId;
      indicator.setAttribute('aria-label', 'Player health phase bars');
      Object.assign(indicator.style, {
        position: 'absolute',
        inset: '0',
        zIndex: '-1',
        overflow: 'visible',
        pointerEvents: 'none',
      });
      for (let index = 1; index < PLAYER_HEALTH_SEGMENTS_TOTAL; index++) {
        const barFrame = document.createElement('div');
        barFrame.dataset.healthSegment = String(index);
        const hue = (PLAYER_HEALTH_SEGMENTS_TOTAL - 1 - index) * 35;
        const borderColor = `hsl(${hue}, 100%, 55%)`;
        Object.assign(barFrame.style, {
          position: 'absolute',
          left: '0',
          top: `${index}vw`,
          width: '100%',
          aspectRatio: '1711 / 205',
          zIndex: String(PLAYER_HEALTH_SEGMENTS_TOTAL - index),
          transform: `translateX(${index}vw)`,
        });

        const fill = document.createElement('div');
        Object.assign(fill.style, {
          position: 'absolute',
          left: '4.73%',
          top: '34.15%',
          width: '90.41%',
          height: '30.73%',
          overflow: 'hidden',
          background: '#1a1a1a',
        });
        const coloredFill = document.createElement('div');
        Object.assign(coloredFill.style, {
          position: 'absolute',
          inset: '0',
          background: `linear-gradient(90deg, hsl(${hue}, 100%, 25%) 0%, hsl(${hue}, 100%, 35%) 30%, hsl(${hue}, 100%, 50%) 45%, hsl(${hue}, 100%, 35%) 100%)`,
          border: `1px solid ${borderColor}`,
          boxShadow: `inset 0 0 8px ${borderColor}33`,
          boxSizing: 'border-box',
        });
        const energySheen = document.createElement('div');
        Object.assign(energySheen.style, {
          position: 'absolute',
          inset: '0',
          backgroundImage: `url("${energyOverlayUrl}")`,
          backgroundSize: '600px auto',
          backgroundRepeat: 'repeat-x',
          backgroundPosition: '50% 50%',
          mixBlendMode: 'overlay',
          opacity: '0.3',
          pointerEvents: 'none',
        });
        const frame = document.createElement('div');
        Object.assign(frame.style, {
          position: 'absolute',
          inset: '0',
          backgroundImage: `url("${hpBarFrameUrl}")`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          pointerEvents: 'none',
        });
        coloredFill.appendChild(energySheen);
        fill.append(coloredFill);
        barFrame.append(fill, frame);
        indicator.appendChild(barFrame);
      }
    }

    const remaining = Math.max(
      0,
      Math.min(
        PLAYER_HEALTH_SEGMENTS_TOTAL,
        flags[PLAYER_HEALTH_SEGMENTS_REMAINING_FLAG] ?? 0,
      ),
    );
    const currentPhase = PLAYER_HEALTH_SEGMENTS_TOTAL - remaining;
    indicator.querySelectorAll<HTMLElement>('[data-health-segment]').forEach((bar) => {
      const index = Number(bar.dataset.healthSegment);
      const visible = index > currentPhase;
      const display = visible ? 'block' : 'none';
      if (bar.style.display !== display) bar.style.display = display;
      if (!visible) return;
      const step = index - currentPhase;
      const top = `${step}vw`;
      const transform = `translateX(${step}vw)`;
      if (bar.style.top !== top) bar.style.top = top;
      if (bar.style.transform !== transform) bar.style.transform = transform;
    });

    const hpSlot = Array.from(frameRoot.querySelectorAll<HTMLElement>('*')).find(
      (element) =>
        element.style.position === 'absolute' &&
        element.style.left === '4%' &&
        element.style.top === '21.7%' &&
        element.style.width === '91.5%' &&
        element.style.height === '20.1%',
    );
    const isActiveFill = (element: HTMLElement) =>
      !indicator?.contains(element) &&
      element.style.position === 'absolute' &&
      element.style.height === '100%' &&
      element.style.background.startsWith('linear-gradient') &&
      element.style.borderWidth === '1px' &&
      element.style.boxShadow.includes('inset');
    const activeFill =
      (hpSlot
        ? Array.from(hpSlot.querySelectorAll<HTMLElement>('*')).find(isActiveFill)
        : null) ??
      Array.from(frameRoot.querySelectorAll<HTMLElement>('*')).find(isActiveFill) ??
      null;
    if (activeFill) {
      const activeHue = PLAYER_HEALTH_PHASE_HUES[
        Math.max(0, Math.min(PLAYER_HEALTH_PHASE_HUES.length - 1, currentPhase))
      ];
      let colorOverlay = document.getElementById(PLAYER_HEALTH_COLOR_OVERLAY_ID);
      if (!colorOverlay) {
        colorOverlay = document.createElement('div');
        colorOverlay.id = PLAYER_HEALTH_COLOR_OVERLAY_ID;
        colorOverlay.setAttribute('aria-hidden', 'true');
        Object.assign(colorOverlay.style, {
          position: 'absolute',
          inset: '0',
          boxSizing: 'border-box',
          pointerEvents: 'none',
          opacity: '0.92',
        });
      }
      const borderColor = `hsl(${activeHue}, 100%, 55%)`;
      colorOverlay.style.background = `linear-gradient(90deg, hsl(${activeHue}, 100%, 28%) 0%, hsl(${activeHue}, 100%, 38%) 30%, hsl(${activeHue}, 100%, 52%) 45%, hsl(${activeHue}, 100%, 38%) 100%)`;
      colorOverlay.style.border = `1px solid ${borderColor}`;
      colorOverlay.style.boxShadow = `inset 0 0 8px ${borderColor}55`;
      if (colorOverlay.parentElement !== activeFill) {
        activeFill.insertBefore(colorOverlay, activeFill.firstChild);
      }
    } else if (hpSlot) {
      let colorOverlay = document.getElementById(PLAYER_HEALTH_COLOR_OVERLAY_ID);
      if (!colorOverlay) {
        colorOverlay = document.createElement('div');
        colorOverlay.id = PLAYER_HEALTH_COLOR_OVERLAY_ID;
        colorOverlay.setAttribute('aria-hidden', 'true');
        Object.assign(colorOverlay.style, {
          position: 'absolute',
          left: '0',
          top: '0',
          height: '100%',
          boxSizing: 'border-box',
          pointerEvents: 'none',
          opacity: '0.92',
        });
      }
      const hpRatio = Math.max(
        0,
        Math.min(1, combat.playerState.stats.hp / Math.max(1, combat.playerState.stats.maxhp)),
      );
      colorOverlay.style.width = `${hpRatio * 100}%`;
      const activeHue = PLAYER_HEALTH_PHASE_HUES[
        Math.max(0, Math.min(PLAYER_HEALTH_PHASE_HUES.length - 1, currentPhase))
      ];
      const borderColor = `hsl(${activeHue}, 100%, 55%)`;
      colorOverlay.style.background = `linear-gradient(90deg, hsl(${activeHue}, 100%, 28%) 0%, hsl(${activeHue}, 100%, 38%) 30%, hsl(${activeHue}, 100%, 52%) 45%, hsl(${activeHue}, 100%, 38%) 100%)`;
      colorOverlay.style.border = `1px solid ${borderColor}`;
      colorOverlay.style.boxShadow = `inset 0 0 8px ${borderColor}55`;
      const textLayer = hpSlot.lastElementChild;
      if (colorOverlay.parentElement !== hpSlot) {
        hpSlot.insertBefore(colorOverlay, textLayer);
      }
    }

    if (indicator.parentElement !== frameRoot) {
      frameRoot.insertBefore(indicator, frameRoot.firstChild);
    }

    if (observedFrameRoot !== frameRoot && typeof MutationObserver !== 'undefined') {
      stopObservingFrame();
      observedFrameRoot = frameRoot;
      frameStyleObserver = new MutationObserver(updatePlayerHealthSegmentIndicator);
      frameStyleObserver.observe(frameRoot, {
        attributes: true,
        attributeFilter: ['style'],
        subtree: true,
      });
    }
  };

  const updateCombatVisuals = () => {
    updatePlayerHealthSegmentIndicator();
    updateRedSmokeAuraOverlay(modApi);
  };

  modApi.subscribe?.(updateCombatVisuals);
  updateCombatVisuals();
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
    const observer = new MutationObserver(updateCombatVisuals);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  const activeCombat = modApi.combat?.getCombatState?.();
  if (
    getConfig().enabled &&
    activeCombat?.playerState &&
    (activeCombat.gameFlags[CUSTOM_ORPHAN_SEGMENTED_HEALTH_FLAG] === 1 ||
      hasCustomOrphanBackground(modApi))
  ) {
    const gameFlags = { ...activeCombat.gameFlags };
    let playerState = activeCombat.playerState;
    if (gameFlags[PLAYER_HEALTH_SEGMENTS_ENABLED_FLAG] !== 1) {
      playerState = initializeSegments(playerState, gameFlags);
    }
    playerState = ensureRedSmokeAura(playerState);
    if (playerState !== activeCombat.playerState || gameFlags !== activeCombat.gameFlags) {
      modApi.combat?.setCombatState?.({ ...activeCombat, playerState, gameFlags });
    }
  }
}

const TemplateOptions: ModOptionsFC = ({ api }) => {
  const ReactRuntime = window.React;

  if (
    !ReactRuntime?.createElement ||
    !ReactRuntime.useEffect ||
    !ReactRuntime.useState
  ) {
    throw new Error('React runtime unavailable for options UI');
  }

  const createElement = ReactRuntime.createElement.bind(ReactRuntime);
  const [config, setConfig] = ReactRuntime.useState<TemplateConfig>(getConfig());
  const GameButton = api.components.GameButton ?? 'button';

  ReactRuntime.useEffect(() => {
    setConfig(getConfig());
  }, []);

  const updateEnabled = (enabled: boolean) => {
    const nextConfig = setEnabled(enabled);
    applyColorTemperature(nextConfig);
    setConfig(nextConfig);
  };

  return createElement(
    'div',
    {
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '8px 4px 4px',
      },
    },
    [
      createTextElement(
        createElement,
        'div',
        'title',
        `${MOD_METADATA.name} Settings`,
        {
          fontWeight: 700,
          fontSize: '1.1rem',
        },
      ),
      createTextElement(
        createElement,
        'div',
        'body',
        'Adjust the game’s color temperature. Higher Kelvin values make the image cooler; 6500 K is neutral.',
        {
          lineHeight: 1.45,
          opacity: 0.9,
        },
      ),
      createElement(
        'div',
        {
          key: 'actions',
          style: {
            display: 'flex',
            gap: '12px',
          },
        },
        [
          createElement(
            GameButton,
            {
              key: 'enable',
              onClick: () => updateEnabled(true),
            },
            config.enabled ? 'Enabled' : 'Enable Mod',
          ),
          createElement(
            GameButton,
            {
              key: 'disable',
              onClick: () => updateEnabled(false),
            },
            config.enabled ? 'Disable Mod' : 'Disabled',
          ),
        ],
      ),
      createElement(
        'label',
        {
          key: 'combat-sprite-scale',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          },
        },
        [
          createTextElement(
            createElement,
            'span',
            'scale-label',
            `Battle sprite scale: ${Math.round(config.combatSpriteScale * 100)}%`,
            { fontWeight: 600 },
          ),
          createElement('input', {
            key: 'scale-input',
            type: 'range',
            min: MIN_COMBAT_SPRITE_SCALE * 100,
            max: MAX_COMBAT_SPRITE_SCALE * 100,
            step: 5,
            value: Math.round(config.combatSpriteScale * 100),
            'aria-label': 'Battle sprite scale',
            onChange: (event: { currentTarget: { value: string } }) => {
              const percent = Number(event.currentTarget.value);
              setConfig(setCombatSpriteScale(percent / 100));
            },
          }),
          createTextElement(
            createElement,
            'span',
            'scale-help',
            `Choose ${MIN_COMBAT_SPRITE_SCALE * 100}%–${MAX_COMBAT_SPRITE_SCALE * 100}%; 100% keeps the normal size.`,
            { fontSize: '0.85em', opacity: 0.8 },
          ),
        ],
      ),
      createElement(
        'label',
        {
          key: 'item-gain-multiplier',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          },
        },
        [
          createTextElement(
            createElement,
            'span',
            'item-gain-label',
            `Item and spirit stone gains: ${config.itemGainMultiplier}×`,
            { fontWeight: 600 },
          ),
          createElement('input', {
            key: 'item-gain-input',
            type: 'range',
            min: MIN_ITEM_GAIN_MULTIPLIER,
            max: MAX_ITEM_GAIN_MULTIPLIER,
            step: 1,
            value: config.itemGainMultiplier,
            'aria-label': 'Item and spirit stone gain multiplier',
            onChange: (event: { currentTarget: { value: string } }) => {
              const multiplier = Number(event.currentTarget.value);
              setConfig(setItemGainMultiplier(multiplier));
            },
          }),
          createTextElement(
            createElement,
            'span',
            'item-gain-help',
            `Choose ${MIN_ITEM_GAIN_MULTIPLIER}×–${MAX_ITEM_GAIN_MULTIPLIER}×. Stackable items and spirit stones multiply; equipment, mystical keys, and progression unlocks do not.`,
            { fontSize: '0.85em', opacity: 0.8 },
          ),
        ],
      ),
      createElement(
        'label',
        {
          key: 'reputation-gain-multiplier',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          },
        },
        [
          createTextElement(
            createElement,
            'span',
            'reputation-gain-label',
            `Location reputation gains: ${config.reputationGainMultiplier}×`,
            { fontWeight: 600 },
          ),
          createElement('input', {
            key: 'reputation-gain-input',
            type: 'range',
            min: MIN_REPUTATION_GAIN_MULTIPLIER,
            max: MAX_REPUTATION_GAIN_MULTIPLIER,
            step: 1,
            value: config.reputationGainMultiplier,
            'aria-label': 'Location reputation gain multiplier',
            onChange: (event: { currentTarget: { value: string } }) => {
              const multiplier = Number(event.currentTarget.value);
              setConfig(setReputationGainMultiplier(multiplier));
            },
          }),
          createTextElement(
            createElement,
            'span',
            'reputation-gain-help',
            `Choose ${MIN_REPUTATION_GAIN_MULTIPLIER}×–${MAX_REPUTATION_GAIN_MULTIPLIER}×. Losses are unchanged; gains stop at exalted reputation.`,
            { fontSize: '0.85em', opacity: 0.8 },
          ),
        ],
      ),
      createElement(
        'label',
        {
          key: 'color-temperature',
          style: {
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          },
        },
        [
          createTextElement(
            createElement,
            'span',
            'temperature-label',
            `Color temperature: ${config.colorTemperatureKelvin} K`,
            { fontWeight: 600 },
          ),
          createElement('input', {
            key: 'temperature-input',
            type: 'range',
            min: MIN_COLOR_TEMPERATURE_KELVIN,
            max: MAX_COLOR_TEMPERATURE_KELVIN,
            step: 100,
            value: config.colorTemperatureKelvin,
            'aria-label': 'Color temperature in Kelvin',
            onChange: (event: { currentTarget: { value: string } }) => {
              const kelvin = Number(event.currentTarget.value);
              setConfig(setColorTemperatureKelvin(kelvin));
            },
          }),
          createTextElement(
            createElement,
            'span',
            'temperature-help',
            `Try ${DEFAULT_COLOR_TEMPERATURE_KELVIN} K for a cooler look.`,
            { fontSize: '0.85em', opacity: 0.8 },
          ),
        ],
      ),
      createTextElement(
        createElement,
        'div',
        'footer',
        'Settings are saved across game sessions. With Heavenly Demon Reborn, crafting supports batches up to 50 without spending ingredients, and accepted Hunt requests complete automatically.',
        {
          lineHeight: 1.45,
          opacity: 0.8,
        },
      ),
    ],
  );
};

function installDebugApi() {
  const metadata = getModMetadata();
  if (!metadata) return;
  window.__afnmModDebug ??= {};
  window.__afnmModDebug[metadata.name] = {
    getMetadata: () => ({ ...metadata }),
    getConfig,
    getLastLocation: () => lastKnownLocation,
    getSnapshot,
    logSnapshot: () => {
      log('Snapshot', getSnapshot());
    },
  };
}

function registerOptionsUi(modApi: ModAPI) {
  modApi.actions?.registerOptionsUI?.(TemplateOptions);
}

function registerBackgroundAndDestiny(modApi: ModAPI) {
  modApi.actions?.addDestiny?.(customOrphanDestiny);
  modApi.actions?.addChildBackground?.(customOrphanBackground);
}

function registerBackgroundDisableProtection(modApi: ModAPI) {
  modApi.hooks?.onCreatePlayerCombatEntity?.((player, combatEntity, _breakthrough, flags) => {
    const hasBackground = player.background.includes(customOrphanBackground.name);
    const hasBackgroundFlag = flags[CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG] === 1;
    const hasSpriteScaleFlag = flags[CUSTOM_ORPHAN_COMBAT_SPRITE_SCALE_FLAG] === 1;
    if (!hasBackground && !hasBackgroundFlag && !hasSpriteScaleFlag) return combatEntity;

    if (hasBackground || hasBackgroundFlag) {
      const interceptorName = `${customOrphanBackground.name} — Disable Protection`;
      if (!combatEntity.buffs.some((buff) => buff.name === interceptorName)) {
        // This passive intercepts ordinary incoming buffs that grant one of the
        // disabled stats. AFNM blocks the whole matching buff stack, so a mixed
        // buff with another useful stat/effect is blocked too. Instant applications
        // and direct stat writes do not pass through this interceptor.
        combatEntity.buffs.push({
          name: interceptorName,
          icon: '',
          canStack: false,
          stacks: 1,
          stats: undefined,
          deweight: true,
          interceptBuffEffects: [
            {
              statFilter: [
                'fistDisabled',
                'bloodDisabled',
                'blossomDisabled',
                'cloudDisabled',
                'celestialDisabled',
                'weaponDisabled',
                'noneDisabled',
                'pillsDisabled',
                'dropletsDisabled',
              ],
              effects: [],
              blockAmount: { value: 1, stat: undefined, eqn: 'incoming' },
            },
          ],
        });
      }
    }

    if (hasBackground || hasSpriteScaleFlag) {
      const config = getConfig();
      if (config.enabled) {
        applyCombatSpriteScale(combatEntity, config.combatSpriteScale);
      }
    }

    return combatEntity;
  });

  // Some scripted fights append playerBuffs directly after player combat entity
  // creation. Those buffs bypass the normal incoming-buff interceptor, so strip
  // only the disabling stats once all combat-start buffs have been assembled.
  modApi.hooks?.onBeforeCombat?.((enemies, playerState, flags) => {
    if (
      flags[CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG] !== 1 &&
      !hasCustomOrphanBackground(modApi)
    ) {
      return { enemies, playerState };
    }
    flags[CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG] = 1;
    return { enemies, playerState: removeDisableEffectsFromEntity(playerState) };
  });

  // Keep immunity effective for any later direct buff/stat writes as well.
  modApi.hooks?.onCombatAfterStep?.((_step, state) => {
    if (
      (state.gameFlags[CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG] !== 1 &&
        !hasCustomOrphanBackground(modApi)) ||
      !state.playerState
    ) {
      return null;
    }
    const playerState = removeDisableEffectsFromEntity(state.playerState);
    return playerState === state.playerState ? null : { ...state, playerState };
  });

  const activeCombat = modApi.combat?.getCombatState?.();
  if (
    activeCombat &&
    (activeCombat.gameFlags[CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG] === 1 ||
      hasCustomOrphanBackground(modApi)) &&
    activeCombat.playerState
  ) {
    const playerState = removeDisableEffectsFromEntity(activeCombat.playerState);
    if (
      playerState !== activeCombat.playerState ||
      activeCombat.gameFlags[CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG] !== 1
    ) {
      modApi.combat?.setCombatState?.({
        ...activeCombat,
        playerState,
        gameFlags: {
          ...activeCombat.gameFlags,
          [CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG]: 1,
        },
      });
    }
  }
}

const MULTIPLIER_EXCLUDED_ITEM_KINDS = new Set([
  'mystical_key',
  'token',
  'recipe',
  'action',
  'blueprint',
  'manual',
  'local_map',
  'breakthrough',
  'condensation_art',
]);

const MULTIPLIER_EXCLUDED_EQUIPMENT_KINDS = new Set([
  'clothing',
  'talisman',
  'artefact',
  'mount',
  'cauldron',
  'flame',
]);

function shouldMultiplyItemGain(
  itemName: string,
  itemDefinitions: NonNullable<ModAPI['gameData']>['items'],
): boolean {
  const definition = itemDefinitions[itemName];
  if (!definition || MULTIPLIER_EXCLUDED_ITEM_KINDS.has(definition.kind)) return false;
  if (MULTIPLIER_EXCLUDED_EQUIPMENT_KINDS.has(definition.kind)) return false;

  // Technique Shards are stackable materials. Other technique items (learnable
  // techniques, crystals, and enhancement dust) are progression unlocks.
  if (definition.kind === 'technique') return definition.subKind === 'shard';
  return true;
}

function scaleItemGrant(
  item: unknown,
  multiplier: number,
  itemDefinitions: NonNullable<ModAPI['gameData']>['items'],
): unknown {
  if (typeof item !== 'object' || item === null || !('name' in item) || !('stacks' in item)) {
    return item;
  }
  const grant = item as { name: unknown; stacks: unknown };
  if (
    typeof grant.name !== 'string' ||
    typeof grant.stacks !== 'number' ||
    !Number.isFinite(grant.stacks) ||
    grant.stacks <= 0 ||
    !shouldMultiplyItemGain(grant.name, itemDefinitions)
  ) {
    return item;
  }
  return { ...item, stacks: Math.floor(grant.stacks * multiplier) };
}

function scaleItemGrantBatch(
  items: unknown,
  multiplier: number,
  itemDefinitions: NonNullable<ModAPI['gameData']>['items'],
): unknown {
  return Array.isArray(items)
    ? items.map((item) => scaleItemGrant(item, multiplier, itemDefinitions))
    : items;
}

function getInventoryItemKey(item: RootState['inventory']['items'][number]): string {
  return JSON.stringify([
    item.name,
    item.enchantment,
    item.hiddenPotential,
    item.harmonyAugment,
    item.attunements,
    item.corruption,
  ]);
}

function getStackCounts(items: RootState['inventory']['items']): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = getInventoryItemKey(item);
    counts.set(key, (counts.get(key) ?? 0) + item.stacks);
  }
  return counts;
}

function scaleInventoryGains(
  beforeItems: RootState['inventory']['items'],
  afterItems: RootState['inventory']['items'],
  multiplier: number,
  itemDefinitions: NonNullable<ModAPI['gameData']>['items'],
): RootState['inventory']['items'] | null {
  const beforeCounts = getStackCounts(beforeItems);
  let changed = false;
  const scaled = afterItems.map((item) => {
    if (!shouldMultiplyItemGain(item.name, itemDefinitions)) return item;

    const gained = item.stacks - (beforeCounts.get(getInventoryItemKey(item)) ?? 0);
    if (gained <= 0) return item;

    const extra = Math.floor(gained * multiplier) - gained;
    if (extra <= 0) return item;
    changed = true;
    return { ...item, stacks: item.stacks + extra };
  });
  return changed ? scaled : null;
}

const ITEM_GRANT_ACTIONS_HANDLED_BY_PAYLOAD = new Set([
  'inventory/addItem',
  'inventory/addItemBatch',
  'inventory/addStorageItemBatch',
  'inventory/batchEditInventory',
]);

function registerItemGainMultiplier(modApi: ModAPI) {
  modApi.hooks?.onReduxActionPayload?.((actionType, payload, before) => {
    const hasBackground =
      before.player.player.background.includes(customOrphanBackground.name) ||
      before.gameData.flags[CUSTOM_ORPHAN_ITEM_GAIN_MULTIPLIER_FLAG] === 1;
    if (!hasBackground) return payload;

    const config = getConfig();
    if (!config.enabled || config.itemGainMultiplier <= 1) return payload;
    const itemDefinitions = modApi.gameData?.items;
    if (!itemDefinitions) return payload;

    if (actionType === 'inventory/addItem') {
      return scaleItemGrant(payload, config.itemGainMultiplier, itemDefinitions);
    }
    if (actionType === 'inventory/addItemBatch' || actionType === 'inventory/addStorageItemBatch') {
      return scaleItemGrantBatch(payload, config.itemGainMultiplier, itemDefinitions);
    }
    if (actionType === 'inventory/batchEditInventory' && typeof payload === 'object' && payload !== null) {
      const edit = payload as Record<string, unknown>;
      return {
        ...edit,
        ...(Array.isArray(edit.addItems) && {
          addItems: scaleItemGrantBatch(edit.addItems, config.itemGainMultiplier, itemDefinitions),
        }),
        ...(Array.isArray(edit.addStorageItems) && {
          addStorageItems: scaleItemGrantBatch(
            edit.addStorageItems,
            config.itemGainMultiplier,
            itemDefinitions,
          ),
        }),
      };
    }
    return payload;
  });

  modApi.hooks?.onReduxAction?.((_actionType, before, after) => {
    if (_actionType === 'RESTORE_STATE' || _actionType === 'inventory/updateInventory') {
      return after;
    }

    const hasBackground = after.player.player.background.includes(customOrphanBackground.name);
    const hasBackgroundFlag = after.gameData.flags[CUSTOM_ORPHAN_ITEM_GAIN_MULTIPLIER_FLAG] === 1;
    if (!hasBackground && !hasBackgroundFlag) return after;

    const config = getConfig();
    if (!config.enabled || config.itemGainMultiplier <= 1) return after;
    const multiplier = config.itemGainMultiplier;

    const itemDefinitions = modApi.gameData?.items;
    if (!itemDefinitions) return after;

    const itemAddHandledByPayload = ITEM_GRANT_ACTIONS_HANDLED_BY_PAYLOAD.has(_actionType);
    const items = itemAddHandledByPayload
      ? null
      : scaleInventoryGains(
          before.inventory.items,
          after.inventory.items,
          multiplier,
          itemDefinitions,
        );
    const storage = itemAddHandledByPayload
      ? null
      : scaleInventoryGains(
          before.inventory.storage,
          after.inventory.storage,
          multiplier,
          itemDefinitions,
        );
    const gainedMoney = after.inventory.money - before.inventory.money;
    const extraMoney = gainedMoney > 0
      ? Math.floor(gainedMoney * multiplier) - gainedMoney
      : 0;

    if (!items && !storage && extraMoney <= 0) return after;
    return {
      ...after,
      inventory: {
        ...after.inventory,
        items: items ?? after.inventory.items,
        storage: storage ?? after.inventory.storage,
        money: after.inventory.money + extraMoney,
      },
    };
  });
}

function hasFreeCraftingBackground(state: RootState): boolean {
  return (
    state.player.player.background.includes(customOrphanBackground.name) ||
    state.gameData.flags[CUSTOM_ORPHAN_FREE_CRAFTING_FLAG] === 1
  );
}

function getIngredientVariantNames(itemName: string): string[] {
  const splitAt = itemName.indexOf(' (');
  const fallbackSplitAt = itemName.indexOf('(');
  const index = splitAt >= 0 ? splitAt : fallbackSplitAt;
  const base = index >= 0 ? itemName.slice(0, index) : itemName;
  const suffix = index >= 0 ? itemName.slice(index) : '';
  return [itemName, `${base}+${suffix}`, `${base} S${suffix}`];
}

function getCraftingIngredientTargets(state: RootState, modApi: ModAPI): Map<string, {
  target: number;
  variants: string[];
}> {
  const targets = new Map<string, { target: number; variants: string[] }>();
  const definitions = modApi.gameData?.items;
  if (!definitions) return targets;

  const selectedName = state.characterUiPreferences.recipeFilters.selectedRecipe;
  if (!selectedName || !state.inventory.recipes.some((entry) => entry.name === selectedName)) {
    return targets;
  }

  const definition = definitions[selectedName];
  if (!definition || definition.kind !== 'recipe') return targets;
  const quantities = new Map<string, number>();
  for (const ingredient of definition.ingredients) {
    if (!Number.isFinite(ingredient.quantity) || ingredient.quantity <= 0) continue;
    quantities.set(
      ingredient.item.name,
      (quantities.get(ingredient.item.name) ?? 0) + ingredient.quantity,
    );
  }

  for (const [name, quantity] of quantities) {
    targets.set(name, {
      target: quantity * FREE_CRAFTING_BATCH_LIMIT,
      variants: getIngredientVariantNames(name),
    });
  }
  return targets;
}

function countIngredientVariants(state: RootState, variants: string[]): number {
  return variants.reduce((count, name) => {
    const inventoryCount = state.inventory.items.find((item) => item.name === name)?.stacks ?? 0;
    const storageCount = state.inventory.storage.find((item) => item.name === name)?.stacks ?? 0;
    return count + inventoryCount + storageCount;
  }, 0);
}

function removeTemporaryCraftIngredients(state: RootState): RootState {
  const hasMarkedItems = (items: RootState['inventory']['items']) =>
    items.some((item) => {
      const marked = item as typeof item & Record<string, unknown>;
      return (
        (typeof marked[TEMPORARY_CRAFT_INGREDIENT_MARKER] === 'number' &&
          (marked[TEMPORARY_CRAFT_INGREDIENT_MARKER] as number) > 0) ||
        (typeof marked[HIDDEN_CRAFT_INGREDIENT_MARKER] === 'number' &&
          (marked[HIDDEN_CRAFT_INGREDIENT_MARKER] as number) > 0)
      );
    });
  if (!hasMarkedItems(state.inventory.items) && !hasMarkedItems(state.inventory.storage)) {
    return state;
  }

  const clean = (items: RootState['inventory']['items']) =>
    items.flatMap((item) => {
      const marked = item as typeof item & Record<string, unknown>;
      const temporary = typeof marked[TEMPORARY_CRAFT_INGREDIENT_MARKER] === 'number'
        ? marked[TEMPORARY_CRAFT_INGREDIENT_MARKER] as number
        : 0;
      const hidden = typeof marked[HIDDEN_CRAFT_INGREDIENT_MARKER] === 'number'
        ? marked[HIDDEN_CRAFT_INGREDIENT_MARKER] as number
        : 0;
      const stacks = item.stacks + hidden - temporary;
      if (stacks <= 0) return [];
      const cleaned = { ...item, stacks } as typeof item & Record<string, unknown>;
      delete cleaned[TEMPORARY_CRAFT_INGREDIENT_MARKER];
      delete cleaned[HIDDEN_CRAFT_INGREDIENT_MARKER];
      return [cleaned];
    });
  const items = clean(state.inventory.items);
  const storage = clean(state.inventory.storage);
  if (items === state.inventory.items && storage === state.inventory.storage) return state;
  return {
    ...state,
    inventory: { ...state.inventory, items, storage },
  };
}

function topUpCraftingIngredients(state: RootState, modApi: ModAPI): RootState {
  const targets = getCraftingIngredientTargets(state, modApi);
  if (targets.size === 0) return state;

  let items = state.inventory.items;
  let storage = state.inventory.storage;
  let changed = false;
  for (const [name, { target, variants }] of targets) {
    let excess = Math.max(0, countIngredientVariants(state, variants) - target);
    if (excess > 0) {
      const hideExcess = (source: RootState['inventory']['items']) =>
        source.map((item) => {
          if (excess <= 0 || !variants.includes(item.name) || item.stacks <= 0) return item;
          const hidden = Math.min(excess, item.stacks);
          excess -= hidden;
          const marked = item as typeof item & Record<string, unknown>;
          const previousHidden = typeof marked[HIDDEN_CRAFT_INGREDIENT_MARKER] === 'number'
            ? marked[HIDDEN_CRAFT_INGREDIENT_MARKER] as number
            : 0;
          changed = true;
          return {
            ...item,
            stacks: item.stacks - hidden,
            [HIDDEN_CRAFT_INGREDIENT_MARKER]: previousHidden + hidden,
          } as RootState['inventory']['items'][number];
        });
      items = hideExcess(items);
      storage = hideExcess(storage);
    }

    const current = {
      ...state,
      inventory: { ...state.inventory, items, storage },
    };
    const missing = Math.max(0, target - countIngredientVariants(current, variants));
    if (missing <= 0) continue;

    const existingIndex = items.findIndex((item) => item.name === name);
    if (existingIndex >= 0) {
      items = items.map((item, index) => {
        if (index !== existingIndex) return item;
        const marked = item as typeof item & Record<string, unknown>;
        const previousTemporary = typeof marked[TEMPORARY_CRAFT_INGREDIENT_MARKER] === 'number'
          ? marked[TEMPORARY_CRAFT_INGREDIENT_MARKER] as number
          : 0;
        return {
          ...item,
          stacks: item.stacks + missing,
          [TEMPORARY_CRAFT_INGREDIENT_MARKER]: previousTemporary + missing,
        } as RootState['inventory']['items'][number];
      });
    } else {
      const temporaryItem = {
        name,
        stacks: missing,
        [TEMPORARY_CRAFT_INGREDIENT_MARKER]: missing,
      } as RootState['inventory']['items'][number];
      items = [...items, temporaryItem];
    }
    changed = true;
  }

  return changed ? { ...state, inventory: { ...state.inventory, items, storage } } : state;
}

function registerFreeCrafting(modApi: ModAPI) {
  modApi.hooks?.onReduxActionPayload?.((actionType, payload, before) => {
    if (
      before.screen.screen !== 'recipe' ||
      !getConfig().enabled ||
      !hasFreeCraftingBackground(before)
    ) {
      return payload;
    }

    const targets = getCraftingIngredientTargets(before, modApi);
    if (targets.size === 0 || typeof payload !== 'object' || payload === null) {
      return payload;
    }
    const ingredientNames = new Set(
      [...targets].flatMap(([name, target]) => [name, ...target.variants]),
    );
    const record = payload as Record<string, unknown>;
    const blockRemoval = (items: unknown[]): unknown[] => {
      return items.map((item) => {
        if (
          typeof item === 'object' &&
          item !== null &&
          'name' in item &&
          typeof item.name === 'string' &&
          ingredientNames.has(item.name)
        ) {
          return { ...item, stacks: 0 };
        }
        return item;
      });
    };

    if (actionType === 'inventory/removeItem') {
      const item = payload as Record<string, unknown>;
      return typeof item.name === 'string' && ingredientNames.has(item.name)
        ? { ...item, stacks: 0 }
        : payload;
    }
    if (actionType === 'inventory/removeItemBatch' || actionType === 'inventory/removeStorageItemBatch') {
      return Array.isArray(payload) ? blockRemoval(payload) : payload;
    }
    if (actionType === 'inventory/batchEditInventory') {
      const modified: Record<string, unknown> = { ...record };
      if (Array.isArray(record.removeItems)) {
        modified.removeItems = blockRemoval(record.removeItems);
      }
      if (Array.isArray(record.removeStorageItems)) {
        modified.removeStorageItems = blockRemoval(record.removeStorageItems);
      }
      return modified;
    }
    return payload;
  });

  modApi.hooks?.onReduxAction?.((_actionType, _before, after) => {
    const current = removeTemporaryCraftIngredients(after);
    const inRecipeScreen = current.screen.screen === 'recipe';
    if (!inRecipeScreen || !getConfig().enabled || !hasFreeCraftingBackground(current)) {
      return current;
    }
    return topUpCraftingIngredients(current, modApi);
  });
}

function isHuntRequestQuest(quest: NonNullable<ModAPI['gameData']>['quests'][string]): boolean {
  return (
    quest.category === 'requestBoard' &&
    (quest.name.toLowerCase().startsWith('hunt:') ||
      quest.steps.some((step) => step.kind === 'kill'))
  );
}

function completeHuntQuestRewards(
  state: RootState,
  quest: NonNullable<ModAPI['gameData']>['quests'][string],
  multiplier: number,
): RootState {
  let player = state.player.player;
  let inventory = state.inventory;
  let month = state.month;

  for (const reward of quest.rewards) {
    if (reward.kind === 'money' && reward.amount > 0) {
      inventory = { ...inventory, money: inventory.money + reward.amount };
    } else if (reward.kind === 'item' && reward.amount > 0) {
      inventory = {
        ...inventory,
        items: [
          ...inventory.items,
          {
            name: reward.item.name,
            stacks: reward.amount,
            enchantment: reward.item.enchantment,
            hiddenPotential: reward.item.hiddenPotential,
            harmonyAugment: reward.item.harmonyAugment,
            attunements: reward.item.attunements,
            corruption: typeof reward.item.corruption === 'string'
              ? reward.item.corruption
              : reward.item.corruption?.name,
          },
        ],
      };
    } else if (reward.kind === 'reputation' && reward.amount > 0) {
      const reputation = { ...(player.reputation ?? {}) };
      const current = reputation[reward.name] ?? 0;
      const max = Math.min(25, reward.max ?? 25);
      const gained = Math.min(max - current, Math.floor(reward.amount * multiplier));
      if (gained > 0) {
        reputation[reward.name] = current + gained;
        player = { ...player, reputation };
        month = {
          ...month,
          reputations: {
            ...(month.reputations ?? {}),
            [reward.name]: (month.reputations?.[reward.name] ?? 0) + gained,
          },
        };
      }
    }
  }

  return {
    ...state,
    player: { ...state.player, player },
    inventory,
    month,
  };
}

function registerAutoCompleteHuntRequests(modApi: ModAPI) {
  modApi.hooks?.onReduxAction?.((_actionType, before, after) => {
    if (!getConfig().enabled || !hasFreeCraftingBackground(after)) return after;
    const definitions = modApi.gameData?.quests;
    if (!definitions) return after;

    const previousNames = new Set(before.quests.quests.map((quest) => quest.name));
    const acceptedHunts = after.quests.quests.filter((progress) => {
      if (previousNames.has(progress.name)) return false;
      const definition = definitions[progress.name];
      return definition !== undefined && isHuntRequestQuest(definition);
    });
    if (acceptedHunts.length === 0) return after;

    let completed = after;
    const reputationMultiplier = getConfig().reputationGainMultiplier;
    for (const progress of acceptedHunts) {
      const definition = definitions[progress.name];
      if (definition) {
        completed = completeHuntQuestRewards(completed, definition, reputationMultiplier);
      }
    }

    const removedNames = new Set(acceptedHunts.map((quest) => quest.name));
    const quests = completed.quests.quests.filter((quest) => !removedNames.has(quest.name));
    return {
      ...completed,
      quests: {
        ...completed.quests,
        quests,
        ...(removedNames.has(completed.quests.focusedQuest ?? '') && {
          focusedQuest: quests[0]?.name,
        }),
      },
    };
  });
}

function hasReputationMultiplierBackground(state: RootState): boolean {
  return (
    state.player.player.background.includes(customOrphanBackground.name) ||
    state.gameData.flags[CUSTOM_ORPHAN_REPUTATION_MULTIPLIER_FLAG] === 1
  );
}

function registerReputationGainMultiplier(modApi: ModAPI) {
  modApi.hooks?.onReduxAction?.((actionType, before, after) => {
    // Auto-completed hunts apply their scaled reward directly while removing
    // the quest. Avoid processing that same reputation delta a second time.
    if (
      actionType === 'quest/updateQuests' ||
      !getConfig().enabled ||
      !hasReputationMultiplierBackground(after)
    ) {
      return after;
    }

    const multiplier = getConfig().reputationGainMultiplier;
    if (multiplier <= 1) return after;

    const beforeReputation = before.player.player.reputation ?? {};
    const afterReputation = after.player.player.reputation ?? {};
    let reputation: Record<string, number> | null = null;
    let monthReputations: Record<string, number> | null = null;

    for (const [name, value] of Object.entries(afterReputation)) {
      const previous = beforeReputation[name] ?? 0;
      const gained = value - previous;
      if (gained <= 0) continue;

      const scaled = Math.min(25, previous + Math.floor(gained * multiplier));
      const extra = scaled - value;
      if (extra <= 0) continue;
      reputation ??= { ...afterReputation };
      reputation[name] = scaled;
      monthReputations ??= { ...(after.month.reputations ?? {}) };
      monthReputations[name] = (monthReputations[name] ?? 0) + extra;
    }

    if (!reputation || !monthReputations) return after;
    return {
      ...after,
      player: {
        ...after.player,
        player: { ...after.player.player, reputation },
      },
      month: { ...after.month, reputations: monthReputations },
    };
  });
}

function registerSnapshotListener(modApi: ModAPI) {
  updateLastKnownLocation(modApi.getGameStateSnapshot?.() ?? null);

  modApi.subscribe?.(() => {
    updateLastKnownLocation(modApi.getGameStateSnapshot?.() ?? null);
  });
}

function install() {
  if (typeof MOD_METADATA === 'undefined') {
    return;
  }

  const modApi = window.modAPI;

  if (!modApi?.actions) {
    console.warn(MOD_TAG, 'ModAPI not available; template scaffold not installed.');
    return;
  }

  window.__afnmModInstalled ??= {};
  if (window.__afnmModInstalled[MOD_METADATA.name]) {
    return;
  }
  window.__afnmModInstalled[MOD_METADATA.name] = true;

  ensureDefaultConfig();
  installDebugApi();
  registerBackgroundAndDestiny(modApi);
  registerBackgroundDisableProtection(modApi);
  registerCombatPoseScaleRefresh(modApi);
  registerPlayerSegmentedHealth(modApi);
  registerAutoCompleteHuntRequests(modApi);
  registerItemGainMultiplier(modApi);
  registerReputationGainMultiplier(modApi);
  registerFreeCrafting(modApi);
  registerOptionsUi(modApi);
  registerSnapshotListener(modApi);
  applyColorTemperature();

  log('Template scaffold installed.', {
    version: MOD_METADATA.version,
    gameVersion: MOD_METADATA.gameVersion,
  });
}

install();
