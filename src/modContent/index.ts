import type { CombatEntity, ModAPI, ModOptionsFC, RootState } from 'afnm-types';
import {
  CUSTOM_ORPHAN_COMBAT_SPRITE_SCALE_FLAG,
  CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG,
  customOrphanBackground,
} from './customBackground';
import { customOrphanDestiny } from './customDestiny';
import {
  getCombatSpriteScaleFlagKey,
  getEnabledFlagKey,
  MAX_COMBAT_SPRITE_SCALE,
  MIN_COMBAT_SPRITE_SCALE,
  normalizeCombatSpriteScale,
  normalizeEnabledFlag,
  readTemplateConfig,
  type TemplateConfig,
} from './config';

function getModMetadata() {
  return typeof MOD_METADATA !== 'undefined' ? MOD_METADATA : null;
}

const MOD_TAG = `[${getModMetadata()?.name ?? 'mod'}]`;
const MOD_NAME = getModMetadata()?.name ?? '';
const ENABLED_FLAG_KEY = getEnabledFlagKey(MOD_NAME);
const COMBAT_SPRITE_SCALE_FLAG_KEY = getCombatSpriteScaleFlagKey(MOD_NAME);

let lastKnownLocation: string | null = null;

function log(message: string, ...args: unknown[]) {
  console.log(MOD_TAG, message, ...args);
}

function getSnapshot(): RootState | null {
  return window.modAPI?.getGameStateSnapshot?.() ?? null;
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

  // AFNM applies the player's resolved portrait pack after this ModAPI hook,
  // assigning its authored idle scale over `renderScale`. Keep the multiplier
  // live through those assignments, then replace the accessor with a plain
  // number before the next render/reducer turn.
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
  });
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
    setConfig(setEnabled(enabled));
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
        'When this character uses the Heavenly Demon Reborn background, this setting scales the player sprite in battle. It does not change enemy sprites.',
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
      createTextElement(
        createElement,
        'div',
        'footer',
        'The scale applies only while the active character has the Heavenly Demon Reborn background and the mod is enabled.',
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
  registerOptionsUi(modApi);
  registerSnapshotListener(modApi);

  log('Template scaffold installed.', {
    version: MOD_METADATA.version,
    gameVersion: MOD_METADATA.gameVersion,
  });
}

install();
