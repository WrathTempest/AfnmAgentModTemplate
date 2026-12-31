import type { Theme } from '@mui/material/styles';
import { useTheme } from '@mui/material/styles';
import {
  CheckCircleOutlined,
  Settings,
  InfoOutlined,
  ExpandMoreOutlined,
  ExpandLessOutlined,
  ExtensionOutlined,
  ErrorOutlined,
  PersonAddOutlined,
  AddCircleOutlined,
  BookOutlined,
  AutoAwesomeOutlined,
  StarOutlined,
  BuildOutlined,
  LocationOnOutlined,
  DiamondOutlined,
  MusicNoteOutlined,
  VolumeUpOutlined,
  GroupOutlined,
  FavoriteOutlined,
  HomeOutlined,
  TextFieldsOutlined,
  FontDownloadOutlined,
  PaletteOutlined,
} from '@mui/icons-material';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import React, { ReactNode, useContext, useState } from 'react';
import { ReactReduxContext, useDispatch, useSelector } from 'react-redux';
import {
  LoadedModEntry,
  ModLoaderContext,
  ModLogEntry,
  FailedModEntry,
} from '../../mod/ModLoaderContext';
import { modOptionsRegistry } from '../../mod/modOptionsRegistry';
import { modExposedComponents } from '../../mod/modExposedComponents';
import type { AppDispatch, RootState } from '../../store';
import { ModOptionsFC, ModReduxAPI } from '../../types/mod';
import { GameButton } from '../mui/GameButton';
import { GameIconButton } from '../mui/GameIconButton';
import { GameDialog } from './GameDialog';
import { usePlaySfx } from '../audio/usePlaySfx';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { CraftingTechnique } from '../../types/craftingTechnique';
import { CraftingState } from '../../types/craftingState';
import { cleanseRemovedMods } from '../../store/slices/modSlice';
import MemoBackgroundImage from '../mui/BackgroundImage';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { TooltipLine } from '../tooltip/TooltipLine';
import { ErrorBoundary } from 'react-error-boundary';
import { t } from '../../util/translation';
import { parseTooltipLine, expandTooltipTemplate } from '../tooltip/tooltipUtils';
import { expandTooltipTags } from '../tooltip/tooltipTagExpander';
import { EnemyEntity, GameEvent, ItemDesc } from '../../types';
import type { GameSettingsProps } from '../../types/mod';
import { useModReduxAPI } from '../../mod/useModReduxAPI';
import { getItemKey } from '../../util/itemMatching';
import { itemSelectionFlow } from '../../mcp/itemSelectionFlow';
import { getModCoreComponents } from '../../mod/modComponentRegistry';
import { ChildhoodIcon } from './ChildhoodIcon';
import { childhoodGlyphs } from './ChildhoodGlyphs';
import { physicalStatToIcon } from './physicalStatIcons';

// ── Mod log entry helpers (shared between mod-load dialog and settings tab) ──

const renderModIcon = (iconName: string): React.ReactElement => {
  const iconProps = { sx: { fontSize: '1.2rem' } };
  switch (iconName) {
    case 'ExtensionOutlined':
      return <ExtensionOutlined {...iconProps} />;
    case 'ErrorOutlined':
      return <ErrorOutlined {...iconProps} />;
    case 'PersonAddOutlined':
      return <PersonAddOutlined {...iconProps} />;
    case 'AddCircleOutlined':
      return <AddCircleOutlined {...iconProps} />;
    case 'BookOutlined':
      return <BookOutlined {...iconProps} />;
    case 'AutoAwesomeOutlined':
      return <AutoAwesomeOutlined {...iconProps} />;
    case 'StarOutlined':
      return <StarOutlined {...iconProps} />;
    case 'BuildOutlined':
      return <BuildOutlined {...iconProps} />;
    case 'LocationOnOutlined':
      return <LocationOnOutlined {...iconProps} />;
    case 'DiamondOutlined':
      return <DiamondOutlined {...iconProps} />;
    case 'MusicNoteOutlined':
      return <MusicNoteOutlined {...iconProps} />;
    case 'VolumeUpOutlined':
      return <VolumeUpOutlined {...iconProps} />;
    case 'GroupOutlined':
      return <GroupOutlined {...iconProps} />;
    case 'FavoriteOutlined':
      return <FavoriteOutlined {...iconProps} />;
    case 'HomeOutlined':
      return <HomeOutlined {...iconProps} />;
    case 'InfoOutlined':
      return <InfoOutlined {...iconProps} />;
    case 'TextFieldsOutlined':
      return <TextFieldsOutlined {...iconProps} />;
    case 'FontDownloadOutlined':
      return <FontDownloadOutlined {...iconProps} />;
    case 'PaletteOutlined':
      return <PaletteOutlined {...iconProps} />;
    default:
      return <InfoOutlined {...iconProps} />;
  }
};

const getModLogTypeColor = (type: string, theme: Theme): string => {
  switch (type) {
    case 'system':
      return theme.palette.text.secondary;
    case 'error':
      return theme.palette.error.main;
    case 'item':
    case 'commerce':
      return theme.palette.success.main;
    case 'character':
      return theme.palette.primary.main;
    case 'location':
      return theme.palette.warning.main;
    case 'technique':
    case 'advancement':
    case 'magic':
      return theme.palette.secondary.main;
    case 'event':
    case 'quest':
      return theme.palette.info.main;
    case 'audio':
      return theme.palette.text.secondary;
    case 'translation':
    case 'theme':
      return theme.palette.info.main;
    default:
      return theme.palette.text.primary;
  }
};

const ModLogEntryRow: React.FC<{ entry: ModLogEntry }> = ({ entry }) => {
  const inlineStyleTheme = useTheme();

  const [isExpanded, setIsExpanded] = useState(false);
  const typeColor = getModLogTypeColor(entry.type, inlineStyleTheme);

  return (
    <Box sx={{ mb: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
      <Box
        role="button"
        tabIndex={0}
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 1.5,
          '&:where([data-afnm-loadedmodscomponent-style-22-0="true"]):hover': {
            backgroundColor: 'action.hover',
          },
        }}
        onClick={() => entry.data && setIsExpanded((v) => !v)}
        style={{
          cursor: entry.data ? 'pointer' : 'default',
        }}
        data-afnm-loadedmodscomponent-style-22-0={entry.data ? 'true' : 'false'}
      >
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 120 }}
          style={{
            color: typeColor,
          }}
        >
          {renderModIcon(entry.icon)}
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}
          >
            {entry.type}
          </Typography>
        </Box>
        <Box sx={{ flexGrow: 1, ml: 2 }}>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: '0.85rem' }}
          >
            {entry.message}
          </Typography>
        </Box>
        {entry.data && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                borderRadius: '50%',
                border: '1px outset gold',
                minWidth: '32px',
                minHeight: '32px',
                overflow: 'hidden',
              }}
            >
              {entry.icon.startsWith('http') ||
              entry.icon.startsWith('mod://') ||
              entry.icon.startsWith('data:') ? (
                <Tooltip
                  title={
                    <img
                      src={entry.icon}
                      alt="Asset icon"
                      style={{ width: '128px', height: '128px', objectFit: 'cover' }}
                    />
                  }
                  placement="top"
                  arrow
                >
                  <img
                    src={entry.icon}
                    alt="Asset icon"
                    style={{ width: '20px', height: '20px', objectFit: 'cover', cursor: 'pointer' }}
                  />
                </Tooltip>
              ) : (
                renderModIcon(entry.icon)
              )}
            </Box>
            {isExpanded ? <ExpandLessOutlined /> : <ExpandMoreOutlined />}
          </Box>
        )}
      </Box>
      {isExpanded && entry.data && (
        <Box
          sx={(theme) => ({
            borderTop: '1px solid',
            borderColor: 'divider',
            p: 1.5,
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.3)' : 'grey.50',
          })}
        >
          {entry.data.map((item, itemIndex) => (
            <Box
              key={itemIndex}
              style={{
                marginBottom: inlineStyleTheme.spacing(itemIndex < entry.data!.length - 1 ? 2 : 0),
              }}
            >
              <Typography
                sx={(theme) => ({
                  fontFamily: 'monospace',
                  fontSize: '0.8rem',
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word',
                  backgroundColor:
                    theme.palette.mode === 'dark' ? 'rgba(212, 175, 55, 0.1)' : 'white',
                  p: 1.5,
                  border: '1px solid',
                  borderColor:
                    theme.palette.mode === 'dark' ? 'rgba(212, 175, 55, 0.3)' : 'grey.200',
                  borderRadius: 1,
                })}
              >
                {JSON.stringify(item, undefined, 2)}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

// ── Mod details dialog ───────────────────────────────────────────────────────

interface ModDetailsDialogProps {
  mod: LoadedModEntry;
  onClose: () => void;
}

const ModDetailsDialog: React.FC<ModDetailsDialogProps> = ({ mod, onClose }) => (
  <GameDialog
    id="mod-loading-details"
    title={t('Mod Loading Details')}
    onClose={onClose}
    width="md"
    removePad
    height="60vh"
  >
    <Box
      sx={{
        flexGrow: 1,
        p: 3,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          flexBasis: 0,
          overflowY: 'auto',
        }}
      >
        {(mod.output ?? []).map((entry, index) => (
          <ModLogEntryRow key={index} entry={entry} />
        ))}
      </Box>
    </Box>
  </GameDialog>
);

// ── Mod options dialog ────────────────────────────────────────────────────────

interface ModOptionsDialogProps {
  modName: string;
  displayName: string;
  optionsFC: ModOptionsFC;
  onClose: () => void;
  playerComponent: React.FC;
}

// Rendered when a Redux Provider IS in scope (a save is loaded).
// The full mod API is built by the shared `useModReduxAPI` hook so new hooks
// only ever need to be added in one place.
const ModOptionsDialogWithSave: React.FC<ModOptionsDialogProps> = ({
  modName,
  displayName,
  optionsFC: OptionsFC,
  onClose,
}) => {
  const modReduxAPI = useModReduxAPI(modName);

  return (
    <GameDialog
      id="mod-options-with-save"
      title={t('{name} Settings', { name: displayName })}
      onClose={onClose}
      width="sm"
      removePad
    >
      <ErrorBoundary
        fallbackRender={(error) => (
          <Box
            sx={{
              p: 2,
            }}
          >
            <Typography
              color="error"
              sx={{
                fontWeight: 'bold',
              }}
            >
              {t('Options UI failed to load')}
            </Typography>
            <Typography component="pre" variant="caption" sx={{ whiteSpace: 'pre-wrap' }}>
              {error.error instanceof Error ? error.error.message : String(error.error ?? '')}
            </Typography>
          </Box>
        )}
      >
        <Box sx={{ overflowY: 'auto', overflowX: 'hidden', maxHeight: '100%', pt: 2, px: 5 }}>
          <OptionsFC api={modReduxAPI} />
        </Box>
      </ErrorBoundary>
    </GameDialog>
  );
};

// Rendered when no Redux Provider is in scope (no save loaded).
// All save-dependent hooks/actions are replaced with no-ops that log errors.
const ModOptionsDialogNoSave: React.FC<ModOptionsDialogProps> = ({
  displayName,
  optionsFC: OptionsFC,
  onClose,
  playerComponent: PlayerComponent,
}) => {
  const modReduxAPI: ModReduxAPI = React.useMemo(
    () => ({
      hasSave: false,
      useItemActions: () => ({ groups: [], usageRestricted: true, hasUseAction: false }),
      useSelector: <T,>(_selector: (state: RootState) => T): T => {
        console.error(
          '[Mod API] useSelector called without a loaded save. Check api.hasSave before reading save state.',
        );
        return undefined as T;
      },
      useGameFlags: (): {
        flags: Record<string, number>;
        flagsJSON: string;
      } => {
        console.error(
          '[Mod API] useGameFlags called without a loaded save. Check api.hasSave first.',
        );
        return { flags: {}, flagsJSON: '{}' };
      },
      useGameSettings: (): GameSettingsProps => {
        console.error(
          '[Mod API] useGameSettings called without a loaded save. Check api.hasSave first.',
        );
        return {
          appendLegacyPlayerImages: false,
          setAppendLegacyPlayerImages: () => {},
          enableStancePreview: false,
          setEnableStancePreview: () => {},
          removeCombatNumbers: false,
          setRemoveCombatNumbers: () => {},
          fastRewardAnimations: false,
          setFastRewardAnimations: () => {},
          showCraftingRawNumbers: false,
          setShowCraftingRawNumbers: () => {},
          skipSeenDialogue: false,
          setSkipSeenDialogue: () => {},
          skipDialogueMode: 'flash',
          setSkipDialogueMode: () => {},
          skipAllDialogue: false,
          setSkipAllDialogue: () => {},
          hideEmptySlotWarnings: false,
          setHideEmptySlotWarnings: () => {},
          pauseAutoBattleOnLowHealth: false,
          setPauseAutoBattleOnLowHealth: () => {},
          sexuality: 'bisexual',
          setSexuality: () => {},
          eventHistoryLimit: 20,
          setEventHistoryLimit: () => {},
          tooltipLockTimeMs: 1500,
          setTooltipLockTimeMs: () => {},
          combatZoom: 1,
          setCombatZoom: () => {},
          vfxScale: 1,
          setVfxScale: () => {},
          rightClickTravelEnabled: false,
          setRightClickTravelEnabled: () => {},
          hideBugReportButton: false,
          setHideBugReportButton: () => {},
          hideCombatAvatars: false,
          setHideCombatAvatars: () => {},
          confirmUnlockDelayMs: 500,
          setConfirmUnlockDelayMs: () => {},
          useScientificNotation: false,
          setUseScientificNotation: () => {},
        };
      },
      usePlaySfx: usePlaySfx,
      useKeybinding: useKeybinding,
      actions: {
        setScreen: (screen: string) => {
          console.error('[Mod API] setScreen called without a loaded save:', screen);
        },
        setFlag: (flag: string, value: number) => {
          console.error('[Mod API] setFlag called without a loaded save:', flag, value);
        },
        setModData: (modNameParam: string, key: string, value: unknown) => {
          console.error(
            '[Mod API] setModData called without a loaded save:',
            modNameParam,
            key,
            value,
          );
        },
        removeModData: (modNameParam: string, key: string) => {
          console.error('[Mod API] removeModData called without a loaded save:', modNameParam, key);
        },
        setLocation: (location: string) => {
          console.error('[Mod API] setLocation called without a loaded save:', location);
        },
        setMapViewport: (viewport?: { x: number; y: number; zoom: number }) => {
          console.error('[Mod API] setMapViewport called without a loaded save:', viewport);
        },
        updatePlayer: (p) => {
          console.error('[Mod API] updatePlayer called without a loaded save:', p);
        },
        advanceDays: (days: number) => {
          console.error('[Mod API] advanceDays called without a loaded save:', days);
        },
        addQuest: (quest: string) => {
          console.error('[Mod API] addQuest called without a loaded save:', quest);
        },
        addItem: (item: ItemDesc) => {
          console.error('[Mod API] addItem called without a loaded save:', item);
        },
        getItemKey,
        toggleFavoriteItem: () => console.error('[Mod API] toggleFavoriteItem requires a save.'),
        inspectItem: () => false,
        advanceTutorial: () => console.error('[Mod API] advanceTutorial requires a save.'),
        removeItem: (itemName: string, count: number) => {
          console.error('[Mod API] removeItem called without a loaded save:', itemName, count);
        },
        learnRecipe: (recipe: string) => {
          console.error('[Mod API] learnRecipe called without a loaded save:', recipe);
        },
        learnTechnique: (technique: string) => {
          console.error('[Mod API] learnTechnique called without a loaded save:', technique);
        },
        learnCraftingAction: (action: string) => {
          console.error('[Mod API] learnCraftingAction called without a loaded save:', action);
        },
        changeMoney: (amount: number) => {
          console.error('[Mod API] changeMoney called without a loaded save:', amount);
        },
        changeQi: (amount: number) => {
          console.error('[Mod API] changeQi called without a loaded save:', amount);
        },
        changeFavour: (amount: number) => {
          console.error('[Mod API] changeFavour called without a loaded save:', amount);
        },
        startEvent: (gameEvent: GameEvent) => {
          console.error('[Mod API] startEvent called without a loaded save:', gameEvent);
          return false;
        },
        startCombat: (enemies: EnemyEntity[]) => {
          console.error('[Mod API] startCombat called without a loaded save:', enemies);
        },
        executeCraftingTechnique: (technique: CraftingTechnique) => {
          console.error(
            '[Mod API] executeCraftingTechnique called without a loaded save:',
            technique,
          );
        },
        previewCraftingTechnique: (technique: CraftingTechnique, state: CraftingState) => {
          console.error(
            '[Mod API] previewCraftingTechnique called without a loaded save:',
            technique,
          );
          return state;
        },
      },
      components: {
        ...modExposedComponents,
        get VirtualInventoryGrid() {
          return getModCoreComponents().VirtualInventoryGrid;
        },
        GameDialog,
        GameButton,
        GameIconButton,
        BackgroundImage: MemoBackgroundImage,
        PlayerComponent,
        GameTooltip,
        GameTooltipBox,
        TooltipLine,
        ChildhoodIcon,
        childhoodGlyphs,
        physicalStatToIcon,
      },
      utils: {
        isUsableItem: () => false,
        matchesInventoryCategory: () => false,
        matchesInventorySearch: () => false,
        itemSelectionFlow,
        parseTooltipLine: parseTooltipLine,
        expandTooltipTemplate: expandTooltipTemplate,
        expandTooltipTags: expandTooltipTags,
      },
    }),
    [],
  );

  return (
    <GameDialog
      id="mod-options-no-save"
      title={t('{name} Settings', { name: displayName })}
      onClose={onClose}
      width="sm"
      removePad
    >
      <ErrorBoundary
        fallbackRender={(error) => (
          <Box
            sx={{
              p: 2,
            }}
          >
            <Typography
              color="error"
              sx={{
                fontWeight: 'bold',
              }}
            >
              {t('Options UI failed to load')}
            </Typography>
            <Typography component="pre" variant="caption" sx={{ whiteSpace: 'pre-wrap' }}>
              {error.error instanceof Error ? error.error.message : String(error.error ?? '')}
            </Typography>
          </Box>
        )}
      >
        <Box sx={{ overflowY: 'auto', overflowX: 'hidden', maxHeight: '100%', pt: 2, px: 5 }}>
          <OptionsFC api={modReduxAPI} />
        </Box>
      </ErrorBoundary>
    </GameDialog>
  );
};

/**
 * Detects whether a Redux Provider is in scope and renders the appropriate variant.
 * No crash possible — the no-save variant provides no-op hooks with error logging.
 */
const ModOptionsDialog: React.FC<ModOptionsDialogProps> = (props) => {
  const reduxContext = useContext(ReactReduxContext);
  if (reduxContext) {
    return <ModOptionsDialogWithSave {...props} />;
  }
  return <ModOptionsDialogNoSave {...props} />;
};

/**
 * A self-contained settings cog button for a single mod.
 * Returns null if the mod has not registered an options UI.
 * Used in both the mod load dialog and the settings tab to share code.
 */
export const ModOptionsButton: React.FC<{
  modName: string;
  displayName: string;
  playerComponent: React.FC;
}> = ({ modName, displayName, playerComponent }) => {
  const optionsFC = modOptionsRegistry.get(modName);
  const playSfx = usePlaySfx();
  const [open, setOpen] = useState(false);

  if (!optionsFC) return null;

  return (
    <>
      <GameIconButton
        size="small"
        aria-label={t('Mod settings for {name}', { name: displayName })}
        onClick={() => {
          playSfx('Select');
          setOpen(true);
        }}
      >
        <Settings fontSize="small" />
      </GameIconButton>
      {open && (
        <ModOptionsDialog
          modName={modName}
          displayName={displayName}
          optionsFC={optionsFC}
          onClose={() => setOpen(false)}
          playerComponent={playerComponent}
        />
      )}
    </>
  );
};

/**
 * Card component for displaying a failed mod with error information.
 */
const FailedModCard: React.FC<{ mod: FailedModEntry }> = ({ mod }) => {
  const [expanded, setExpanded] = useState(false);
  const allMessages = mod.output.map((entry) => entry.message).join('\n');
  const firstLine = allMessages.split('\n')[0];

  return (
    <Box
      sx={[
        {
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 1.5,
          p: 1.5,
        },
        (theme) => ({
          background:
            theme.palette.mode === 'dark' ? 'rgba(255, 0, 0, 0.15)' : 'rgba(255, 0, 0, 0.05)',
          borderRadius: '8px',
          border: '1px solid',
          borderColor: 'error.main',
        }),
      ]}
    >
      <Box
        sx={{
          width: 24,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <ErrorOutlined sx={{ color: 'error.main' }} />
      </Box>
      <Box
        sx={{
          flexGrow: 1,
        }}
      >
        <Typography
          color="error"
          sx={{
            fontWeight: 400,
          }}
        >
          {mod.modName}
        </Typography>
        <Typography variant="caption" color="error" sx={{ whiteSpace: 'pre-wrap' }}>
          {expanded ? allMessages : firstLine}
        </Typography>
        {allMessages.includes('\n') && (
          <GameButton
            size="small"
            variant="text"
            color="error"
            onClick={() => setExpanded((v) => !v)}
            sx={{ mt: 0.5, p: 0, minWidth: 0 }}
          >
            {expanded ? t('Show less') : t('Show more')}
          </GameButton>
        )}
      </Box>
    </Box>
  );
};

/**
 * Shared component that lists all loaded mods.
 * For mods that registered an options UI, a settings cog is shown.
 * Clicking the cog opens a dialog with the mod's options component.
 */
interface LoadedModsComponentProps {
  playerComponent: React.FC;
  cleanseButton?: ReactNode;
}

export const LoadedModsComponent: React.FC<LoadedModsComponentProps> = ({
  playerComponent,
  cleanseButton,
}) => {
  const { loadedMods, failedMods } = useContext(ModLoaderContext);
  const [detailsMod, setDetailsMod] = useState<LoadedModEntry | null>(null);

  if (loadedMods.length === 0 && failedMods.length === 0 && !cleanseButton) {
    return (
      <Box
        sx={{
          p: 3,
        }}
      >
        <Typography
          sx={{
            color: 'text.secondary',
            textAlign: 'center',
          }}
        >
          {t('No mods loaded')}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: 2,
      }}
    >
      <Box
        sx={(theme) => ({
          background: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.02)',
          borderRadius: '8px',
          p: 2,
        })}
      >
        {failedMods.map((mod) => (
          <FailedModCard key={mod.modName} mod={mod} />
        ))}
        {loadedMods.map((mod) => (
          <Box
            key={mod.modName}
            sx={[
              {
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 1.5,
                p: 1.5,
              },
              (theme) => ({
                background: theme.palette.mode === 'dark' ? 'rgba(212, 175, 55, 0.15)' : 'white',
                borderRadius: '8px',
              }),
            ]}
          >
            <Box
              sx={{
                width: 24,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <CheckCircleOutlined sx={{ color: 'success.main' }} />
            </Box>
            <Box
              sx={{
                flexGrow: 1,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 400,
                }}
              >
                {mod.displayName ?? mod.name}
                <Typography component="span" variant="caption" sx={{ ml: 1, opacity: 0.5 }}>
                  v{mod.version}
                </Typography>
              </Typography>
              {mod.author?.name && (
                <Typography
                  variant="caption"
                  component="span"
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  {mod.author.name}
                  {mod.isWorkshop && ' • '}
                </Typography>
              )}
              {mod.isWorkshop && (
                <Typography
                  variant="caption"
                  component="span"
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  {t('Steam Workshop')}
                </Typography>
              )}
            </Box>
            {mod.output && mod.output.length > 0 && (
              <Typography
                variant="caption"
                sx={{
                  color: 'info.main',
                  fontWeight: 600,
                }}
              >
                {t('{count} [[{count} | 1 : change | changes]]', {
                  count: mod.output.length,
                })}
              </Typography>
            )}
            {mod.output && mod.output.length > 0 && (
              <IconButton size="small" onClick={() => setDetailsMod(mod)}>
                <InfoOutlined />
              </IconButton>
            )}
            <ModOptionsButton
              modName={mod.modName}
              displayName={mod.name}
              playerComponent={playerComponent}
            />
          </Box>
        ))}
      </Box>

      {detailsMod && <ModDetailsDialog mod={detailsMod} onClose={() => setDetailsMod(null)} />}

      {cleanseButton}
    </Box>
  );
};

export const LoadedModsComponentWithCleanse: React.FC<LoadedModsComponentProps> = ({
  playerComponent,
}) => {
  const { loadedMods } = useContext(ModLoaderContext);
  const [confirmCleanse, setConfirmCleanse] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const activeMods = useSelector((state: RootState) => state.mod.activeMods);
  const playSfx = usePlaySfx();

  const loadedModNames = loadedMods.map((m) => m.modName);
  const removedMods = activeMods.filter((mod) => !loadedModNames.includes(mod.id));
  const hasRemovedMods = removedMods.length > 0;
  const showCleanseButton = hasRemovedMods;

  if (loadedMods.length === 0 && activeMods.length === 0) {
    return (
      <Box
        sx={{
          p: 3,
        }}
      >
        <Typography
          sx={{
            color: 'text.secondary',
            textAlign: 'center',
          }}
        >
          {t('No mods loaded')}
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <LoadedModsComponent
        playerComponent={playerComponent}
        cleanseButton={
          showCleanseButton ? (
            <Box
              sx={[
                {
                  mt: 3,
                  p: 2,
                },
                (theme) => ({
                  background:
                    theme.palette.mode === 'dark'
                      ? 'rgba(255, 0, 0, 0.1)'
                      : 'rgba(255, 0, 0, 0.05)',
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: 'error.main',
                }),
              ]}
            >
              <Typography
                color="error"
                sx={{
                  fontWeight: 600,
                  mb: 1,
                }}
              >
                {t('Save has mods that are no longer loaded')}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  mb: 2,
                }}
              >
                {t('Mod-added content may break if you continue without those mods')}
              </Typography>
              <GameButton
                onClick={() => {
                  playSfx('Select');
                  setConfirmCleanse(true);
                }}
              >
                {t('Cleanse Removed Mods')}
              </GameButton>
            </Box>
          ) : undefined
        }
      />

      {confirmCleanse && (
        <GameDialog
          id="cleanse-confirm"
          title={t('Cleanse Removed Mods?')}
          onClose={() => setConfirmCleanse(false)}
          width="sm"
        >
          <Box
            sx={{
              p: 2,
            }}
          >
            <Typography
              sx={{
                mb: 2,
              }}
            >
              {t(
                'This will remove {count} mod(s) from your save file. Mod-added content may break.',
                {
                  count: removedMods.length,
                },
              )}
            </Typography>
            <Box
              sx={[
                {
                  mb: 2,
                  p: 1,
                },
                (theme) => ({
                  background:
                    theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  borderRadius: '4px',
                  maxHeight: '120px',
                  overflowY: 'auto',
                }),
              ]}
            >
              {removedMods.map((mod) => (
                <Typography key={mod.id} variant="body2">
                  {mod.name || mod.id}
                </Typography>
              ))}
            </Box>
            <Typography
              sx={{
                mb: 3,
                color: 'text.secondary',
              }}
            >
              {t(
                'This action cannot be undone. Make sure you have disabled the mods permanently before cleansing.',
              )}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                justifyContent: 'flex-end',
              }}
            >
              <GameButton onClick={() => setConfirmCleanse(false)}>{t('Cancel')}</GameButton>
              <GameButton
                color="error"
                onClick={() => {
                  dispatch(cleanseRemovedMods(loadedModNames));
                  setConfirmCleanse(false);
                  playSfx('Select');
                }}
              >
                {t('Cleanse')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
