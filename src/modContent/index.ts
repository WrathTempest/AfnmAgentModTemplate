import type { ModAPI, ModOptionsFC, RootState } from 'afnm-types';
import {
  CUSTOM_ORPHAN_DISABLE_PROTECTION_FLAG,
  customOrphanBackground,
} from './customBackground';
import { customOrphanDestiny } from './customDestiny';
import {
  getEnabledFlagKey,
  normalizeEnabledFlag,
  readTemplateConfig,
  type TemplateConfig,
} from './config';

function getModMetadata() {
  return typeof MOD_METADATA !== 'undefined' ? MOD_METADATA : null;
}

const MOD_TAG = `[${getModMetadata()?.name ?? 'mod'}]`;
const ENABLED_FLAG_KEY = getEnabledFlagKey(getModMetadata()?.name ?? '');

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
        'This template stores cross-save mod settings in numeric global flags and keeps read-only state access on the official snapshot path by default.',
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
      createTextElement(
        createElement,
        'div',
        'footer',
        'Replace this options panel with your real mod settings, but keep the same global-flag persistence pattern unless the setting truly belongs in save-scoped data.',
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
    if (!hasBackground && !hasBackgroundFlag) return combatEntity;

    const interceptorName = `${customOrphanBackground.name} — Disable Protection`;
    if (combatEntity.buffs.some((buff) => buff.name === interceptorName)) {
      return combatEntity;
    }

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
