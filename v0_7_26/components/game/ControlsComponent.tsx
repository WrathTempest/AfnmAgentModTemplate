import { Box, Typography, Divider, IconButton } from '@mui/material';
import { RestartAlt, Edit } from '@mui/icons-material';
import React, { useState, useContext, useMemo } from 'react';
import { ReactReduxContext } from 'react-redux';
import {
  keybindingDefinitions,
  keybindingCategoryInfo,
  KeybindingCategory,
  KeybindingAction,
  KeybindingDefinition,
  getKeyDisplayName,
  isKeyAllowed,
  isModifierKey,
  buildKeybindingFromEvent,
  getBaseKeyFromEvent,
} from '../../types/keybindings';
import { GameButton } from '../mui/GameButton';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useKeybindings } from '../contexts/keybindings/KeybindingsContext';
import { getCraftingLoadoutLength } from '../../util/getCraftingLoadoutLength';
import type { RootState } from '../../store';
import { t } from '../../util/translation';
import { ControllerHint } from '../controller/ControllerGlyph';

interface KeybindingRowProps {
  action: KeybindingAction | string;
  displayName: string;
  description: string;
  currentKey: string;
  allowRebind: boolean;
  onRebind: (action: KeybindingAction | string) => void;
  onReset: (action: KeybindingAction | string) => void;
}

const KeybindingRow: React.FC<KeybindingRowProps> = ({
  action,
  displayName,
  description,
  currentKey,
  allowRebind,
  onRebind,
  onReset,
}) => {
  const playSfx = usePlaySfx();

  return (
    <Box
      data-controller-item={allowRebind ? '' : undefined}
      data-controller-focusable={allowRebind ? '' : undefined}
      data-controller-key={`keybinding-${action}`}
      data-controller-default={action === 'confirm' ? 'true' : undefined}
      data-controller-confirm-label={t('Rebind')}
      data-controller-context-label={allowRebind ? t('Reset to default') : undefined}
      aria-label={t(displayName)}
      tabIndex={-1}
      onContextMenu={(event) => {
        if (!allowRebind) return;
        event.preventDefault();
        onReset(action);
        playSfx('Select');
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 1,
        px: 2,

        '&:hover': {
          background: 'rgba(255, 255, 255, 0.05)',
        },
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
        }}
      >
        <Typography
          sx={{
            fontWeight: 600,
          }}
        >
          {t(displayName)}
        </Typography>
        <Typography
          sx={{
            fontSize: '85%',
            opacity: 0.7,
          }}
        >
          {t(description)}
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Box
          sx={{
            minWidth: '80px',
            padding: '6px 12px',
            background: 'rgba(0, 0, 0, 0.3)',
            border: '2px solid rgba(212, 175, 55, 0.5)',
            borderRadius: '4px',
            textAlign: 'center',
          }}
        >
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '110%',
            }}
          >
            {getKeyDisplayName(currentKey)}
          </Typography>
        </Box>
        {allowRebind && (
          <>
            <IconButton
              data-controller-primary
              size="small"
              onClick={() => {
                onRebind(action);
                playSfx('Select');
              }}
              sx={{ color: 'gold' }}
              aria-label={t('Rebind {displayName}', { displayName })}
            >
              <Edit fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => {
                onReset(action);
                playSfx('Select');
              }}
              sx={{ color: 'text.secondary' }}
              aria-label={t('Reset {displayName} to default', { displayName })}
            >
              <RestartAlt fontSize="small" />
            </IconButton>
          </>
        )}
      </Box>
    </Box>
  );
};

interface KeybindingCategoryProps {
  category: KeybindingCategory;
  bindings: Record<KeybindingAction | string, string>;
  onRebind: (action: KeybindingAction | string) => void;
  onReset: (action: KeybindingAction | string) => void;
  definitionsFilter?: (def: KeybindingDefinition) => boolean;
}

const KeybindingCategorySection: React.FC<KeybindingCategoryProps> = ({
  category,
  bindings,
  onRebind,
  onReset,
  definitionsFilter,
}) => {
  let categoryDefs = keybindingDefinitions.filter((def) => def.category === category);
  if (definitionsFilter) {
    categoryDefs = categoryDefs.filter(definitionsFilter);
  }
  const categoryInfo = keybindingCategoryInfo[category];

  if (categoryDefs.length === 0) {
    return null;
  }

  return (
    <Box
      sx={{
        mb: 3,
      }}
    >
      <Typography
        sx={{
          fontSize: '150%',
          fontWeight: 600,
          mb: 0.5,
        }}
      >
        {t(categoryInfo.name)}
      </Typography>
      <Typography
        sx={{
          fontSize: '90%',
          mb: 2,
          opacity: 0.7,
        }}
      >
        {t(categoryInfo.description)}
      </Typography>
      <Box
        sx={{
          border: '1px solid rgba(212, 175, 55, 0.3)',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        {categoryDefs.map((def, index) => (
          <React.Fragment key={def.action}>
            {index > 0 && <Divider />}
            <KeybindingRow
              action={def.action}
              displayName={def.displayName}
              description={def.description}
              currentKey={bindings[def.action]}
              allowRebind={def.allowRebind}
              onRebind={onRebind}
              onReset={onReset}
            />
          </React.Fragment>
        ))}
      </Box>
    </Box>
  );
};

interface RebindDialogProps {
  action: KeybindingAction | string;
  displayName: string;
  onConfirm: (key: string) => void;
  onCancel: () => void;
}

const RebindDialog: React.FC<RebindDialogProps> = ({
  action: _action,
  displayName,
  onConfirm,
  onCancel,
}) => {
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation(); // Prevent KeybindingProvider from processing this event

      // Ignore bare modifier key presses - wait for a non-modifier key
      if (isModifierKey(e.key)) {
        return;
      }

      // Allow Escape without modifiers to cancel
      if (e.key === 'Escape' && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        onCancel();
        return;
      }

      // Get the base key (e.g., '2' instead of '!' when Shift is held)
      const baseKey = getBaseKeyFromEvent(e);

      if (!isKeyAllowed(baseKey)) {
        setError(
          t('Key "{key}" is not allowed for rebinding', {
            key: getKeyDisplayName(baseKey),
          }),
        );
        return;
      }

      // Build the keybinding string with any held modifiers
      const keybinding = buildKeybindingFromEvent(e);

      setPressedKey(keybinding);
      setError(null);
    };

    // Use capture phase to intercept events before KeybindingProvider
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onCancel]);

  return (
    <Box
      data-controller-modal="rebind"
      role="dialog"
      aria-label={t('Rebind')}
      sx={{
        position: 'fixed',

        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.8)',
        zIndex: 9999,
      }}
    >
      <Box
        sx={{
          background: 'linear-gradient(145deg, rgba(20, 13, 8, 0.95), rgba(35, 22, 14, 0.95))',
          border: '3px solid #d4af37',
          borderRadius: '8px',
          padding: '30px',
          minWidth: '400px',
          textAlign: 'center',
        }}
      >
        <Typography
          sx={{
            fontSize: '150%',
            fontWeight: 600,
            mb: 2,
          }}
        >
          {t('Rebind')} {t(displayName)}
        </Typography>
        <Typography
          sx={{
            mb: 3,
            opacity: 0.8,
          }}
        >
          {t('Press any key to assign it to this action')}
        </Typography>
        {pressedKey && (
          <Box
            sx={{
              mb: 3,
              padding: '15px',
              background: 'rgba(0, 0, 0, 0.3)',
              border: '2px solid gold',
              borderRadius: '4px',
            }}
          >
            <Typography sx={{ color: 'gold', fontSize: '200%', fontWeight: 600 }}>
              {getKeyDisplayName(pressedKey)}
            </Typography>
          </Box>
        )}
        {error && (
          <Typography
            color="error"
            sx={{
              mb: 2,
            }}
          >
            {error}
          </Typography>
        )}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'center',
          }}
        >
          {pressedKey && !error && (
            <GameButton onClick={() => onConfirm(pressedKey)} sx={{ flexGrow: 1 }}>
              {t('Confirm')}
            </GameButton>
          )}
          <GameButton data-controller-close onClick={onCancel} sx={{ flexGrow: 1 }}>
            {t('Cancel (Esc)')}
          </GameButton>
        </Box>
      </Box>
    </Box>
  );
};

// Hook that safely gets player from Redux, returning null if no Redux context
// Uses useContext to access the store directly instead of useSelector to avoid hook rules issues
function usePlayerSafe(): RootState['player']['player'] | null {
  const reduxContext = useContext(ReactReduxContext);

  // If no Redux context, return null (main menu scenario)
  if (!reduxContext) {
    return null;
  }

  // Access store state directly - this is safe because we only need a snapshot
  // for determining how many crafting slots to show
  const state = reduxContext.store.getState() as RootState;
  return state?.player?.player ?? null;
}

export const ControlsComponent: React.FC = () => {
  const {
    bindings,
    setKeybinding,
    resetKeybinding,
    resetAllKeybindings,
    getModKeybindingDefinitions,
  } = useKeybindings();
  const playSfx = usePlaySfx();

  // Safely get player from Redux if available
  const player = usePlayerSafe();

  // Calculate how many crafting action slots the player has unlocked
  // Default to 10 if no player is loaded (main menu) or no Redux context
  const maxCraftingSlots = useMemo(() => {
    if (!player || !player.realm) {
      return 10; // Base slots when no character loaded
    }
    const craftskill = player.socialStats?.craftskill ?? 0;
    return getCraftingLoadoutLength(player.realm, craftskill);
  }, [player]);

  // Filter for crafting keybindings - only show up to maxCraftingSlots
  const craftingFilter = useMemo(() => {
    return (def: KeybindingDefinition) => {
      // Extract the action number from craftingActionN
      const match = def.action.match(/^craftingAction(\d+)$/);
      if (!match) return true; // Not a crafting action, show it
      const actionNum = parseInt(match[1], 10);
      return actionNum <= maxCraftingSlots;
    };
  }, [maxCraftingSlots]);

  const [rebindingAction, setRebindingAction] = useState<KeybindingAction | string | null>(null);

  const handleRebind = (action: KeybindingAction | string) => {
    setRebindingAction(action);
  };

  const handleConfirmRebind = (key: string) => {
    if (rebindingAction) {
      setKeybinding(rebindingAction, key);
      setRebindingAction(null);
      playSfx('Confirm');
    }
  };

  const handleCancelRebind = () => {
    setRebindingAction(null);
    playSfx('Cancel');
  };

  const handleReset = (action: KeybindingAction | string) => {
    resetKeybinding(action);
    playSfx('Confirm');
  };

  const handleResetAll = () => {
    resetAllKeybindings();
    playSfx('Confirm');
  };

  const categories: KeybindingCategory[] = [
    'general',
    'navigation',
    'ui',
    'world',
    'combat',
    'crafting',
    'dialogs',
    'pillarGrid',
  ];

  const modKeybindingDefinitions = getModKeybindingDefinitions();

  const rebindingDef = rebindingAction
    ? [...keybindingDefinitions, ...modKeybindingDefinitions].find(
        (def) => def.action === rebindingAction,
      )
    : null;

  return (
    <Box
      sx={{
        flexGrow: 1,
        flexBasis: 0,
        display: 'flex',
        flexDirection: 'column',
        mt: 2,
        px: 3,
        overflowY: 'auto',
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mx: 3,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
            }}
          >
            {t('Keyboard Controls')}
          </Typography>
          <GameButton onClick={handleResetAll}>{t('Reset All to Defaults')}</GameButton>
        </Box>

        <Typography
          sx={{
            fontSize: '90%',
            mb: 3,
            opacity: 0.7,
          }}
        >
          {t(
            'Customize your keyboard controls. Click the edit icon to rebind a key, or the reset icon to restore the default binding.',
          )}
        </Typography>

        <Typography sx={{ fontSize: '120%', fontWeight: 600, mb: 2 }}>
          {t('Controller Controls')}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <ControllerHint button="move">{t('Move focus')}</ControllerHint>
          <ControllerHint button="confirm">{t('Select or edit text')}</ControllerHint>
          <ControllerHint button="back">{t('Back')}</ControllerHint>
          <ControllerHint button="inspect">{t('Inspect details')}</ControllerHint>
          <ControllerHint button="alternate">{t('Compare or contextual action')}</ControllerHint>
          <ControllerHint button="favourite">{t('Favourite technique')}</ControllerHint>
          <ControllerHint button="previous">{t('Previous tab')}</ControllerHint>
          <ControllerHint button="next">{t('Next tab')}</ControllerHint>
          <ControllerHint button="leftTrigger">{t('Previous subcategory')}</ControllerHint>
          <ControllerHint button="rightTrigger">{t('Next subcategory')}</ControllerHint>
          <ControllerHint button="scroll">{t('Scroll')}</ControllerHint>
          <ControllerHint button="menu">{t('Game menu')}</ControllerHint>
        </Box>
        <Typography sx={{ fontSize: '90%', opacity: 0.7, mb: 3 }}>
          {t(
            'Hold a direction to repeat. Bumpers change the main tabs. Triggers change nested categories, or reorder a focused loadout entry when shown in the button hints.',
          )}
        </Typography>
        {categories.map((category) => (
          <KeybindingCategorySection
            key={category}
            category={category}
            bindings={bindings as Record<KeybindingAction | string, string>}
            onRebind={handleRebind}
            onReset={handleReset}
            definitionsFilter={category === 'crafting' ? craftingFilter : undefined}
          />
        ))}

        {modKeybindingDefinitions.length > 0 && (
          <Box
            sx={{
              mb: 3,
            }}
          >
            {(() => {
              // Group keybindings by mod name
              const groupedByMod: Record<string, typeof modKeybindingDefinitions> = {};
              for (const def of modKeybindingDefinitions) {
                const mod = def.modName ?? 'Unknown Mod';
                if (!groupedByMod[mod]) {
                  groupedByMod[mod] = [];
                }
                groupedByMod[mod].push(def);
              }

              return Object.entries(groupedByMod).map(([modName, defs]) => (
                <Box
                  key={modName}
                  sx={{
                    mb: 2,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '130%',
                      fontWeight: 600,
                      mb: 0.5,
                    }}
                  >
                    {t(modName)}
                  </Typography>
                  <Box
                    sx={{
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      borderRadius: '4px',
                      overflow: 'hidden',
                    }}
                  >
                    {defs.map((def, index) => (
                      <React.Fragment key={def.action}>
                        {index > 0 && <Divider />}
                        <KeybindingRow
                          action={def.action}
                          displayName={def.displayName}
                          description={def.description}
                          currentKey={bindings[def.action as KeybindingAction] ?? def.defaultKey}
                          allowRebind={def.allowRebind}
                          onRebind={handleRebind}
                          onReset={handleReset}
                        />
                      </React.Fragment>
                    ))}
                  </Box>
                </Box>
              ));
            })()}
          </Box>
        )}
      </Box>

      {rebindingAction && rebindingDef && (
        <RebindDialog
          action={rebindingAction}
          displayName={rebindingDef.displayName}
          onConfirm={handleConfirmRebind}
          onCancel={handleCancelRebind}
        />
      )}
    </Box>
  );
};
