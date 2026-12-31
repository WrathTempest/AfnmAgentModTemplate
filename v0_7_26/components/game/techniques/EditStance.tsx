import { FilteredTechniqueGrid } from './FilteredTechniqueGrid';
import { cssVariableStyle } from '../../../util/inlineStyles';
import {
  EditOutlined,
  Favorite,
  FavoriteBorder,
  LockOutlined,
  LockOpenOutlined,
} from '@mui/icons-material';
import { Box, Dialog, Divider, IconButton, TextField, Typography } from '@mui/material';
import type { Identifier, XYCoord } from 'dnd-core';
import React, {
  ReactElement,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { useDispatch, useSelector } from 'react-redux';
import { techniqueMap } from '../../../data/techniques/techniques';
import type { AppDispatch, RootState } from '../../../store';
import { useTechniqueFilterState } from './TechniqueFilterContext';
import type { TechniqueFilterPreferenceScope } from './TechniqueFilterContext';
import { toggleTechniqueFavourite } from '../../../store/slices/playerSlice';
import { StoredStance, CombatEntity, PlayerEntity } from '../../../types/entity';
import { BreakthroughState } from '../../../types/breakthrough';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';
import { getTechniqueMaxInstances } from '../../../util/getTechniqueMaxInstances';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { qiBlockTechnique, stanceTechniquesList } from '../../../data/tutorial/tutorialIds';
import { qiBlock } from '../../../data/techniques/none/newGame';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { questHighlightSx } from '../questHighlightSx';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { useKeybinding } from '../../hooks/keybinding/useKeybinding';
import { Technique } from '../../../types/technique';
import { unknownTechnique } from '../../../data/techniques/none/unknownTechnique';
import { Realm } from '../../../types/realm';
import { generateStanceName, isAutoNamedStance } from '../../../util/generateTechniqueName';
import { getStancePreview } from './getStancePreview';
import { GameSettings } from '../../contexts/gameSettings/gameSettingsContext';
import { TechniqueAvatar } from './TechniqueAvatar';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { EditTechnique } from './EditTechnique';
import { KnownTechnique } from '../../../types/technique';
import { GameDialog } from '../GameDialog';
import { t } from '../../../util/translation';
import { BuffIcon } from '../BuffIcon';
import { getMixedStanceHighlight } from './getMixedStanceHighlight';
import { useControllerReorder } from '../../controller/useControllerReorder';
import { ControllerContext } from '../../controller/ControllerContext';
import { positionStanceTechniques } from './positionStanceTechniques';

interface DragItem {
  index: number;
  id: string;
  type: string;
}

const getLastPopulatedTechniqueIndex = (techniques: string[]): number => {
  for (let i = techniques.length - 1; i >= 0; i--) {
    if (techniques[i] !== '') {
      return i;
    }
  }

  return -1;
};

interface EditStanceSlotProps {
  index: number;
  technique: Technique;
  stanceIndex: number;
  stance: StoredStance;
  isValid: boolean;
  createTechniquePreview: (technique: Technique, isStance: boolean) => ReactElement;
  slots: number;
  knownTechniques: KnownTechnique[];
  onModifyStance: (index: number, stance: StoredStance) => void;
  onTechniqueRightClick?: (techniqueName: string) => void;
  onDragChange: (dragging: boolean) => void;
  shouldIgnoreClick: () => boolean;
  disableTechniqueEdit?: boolean;
  selectedSlotIndex?: number | null;
  onSelectSlot?: (index: number | null) => void;
}
const EditStanceSlot: React.FC<EditStanceSlotProps> = (props) => {
  const playSfx = usePlaySfx();

  const knownTechniques = props.knownTechniques;
  const slots = props.slots;

  const [editingTechniqueName, setEditingTechniqueName] = useState<string | null>(null);

  // Look up the technique from Redux to get the latest version
  const editingTechnique = editingTechniqueName
    ? (knownTechniques.find((kt) => kt.name === editingTechniqueName) ?? null)
    : null;

  const moveTechnique = (dragIndex: number, hoverIndex: number): boolean => {
    if (
      dragIndex < 0 ||
      hoverIndex < 0 ||
      dragIndex >= slots ||
      hoverIndex >= slots ||
      dragIndex === hoverIndex
    )
      return false;
    const newStance: StoredStance = {
      ...props.stance,
      techniques: [...props.stance.techniques],
    };

    // Always ensure we have exactly 'slots' number of techniques, filling empty slots with ''
    while (newStance.techniques.length < slots) {
      newStance.techniques.push('');
    }
    // Trim excess slots if needed
    if (newStance.techniques.length > slots) {
      newStance.techniques = newStance.techniques.slice(0, slots);
    }

    const dragged = newStance.techniques[dragIndex];
    const draggedTechnique = techniqueMap[dragged];

    // Don't move restricted techniques from their designated positions
    if (draggedTechnique?.stanceRestriction === 'opener' && hoverIndex !== 0) {
      return false;
    }

    // Don't allow dropping other techniques into restricted positions if they're occupied by correct techniques
    const hoverTechnique = techniqueMap[newStance.techniques[hoverIndex]];
    if (hoverIndex === 0 && hoverTechnique?.stanceRestriction === 'opener') {
      return false;
    }

    if (hoverTechnique?.stanceRestriction === 'finisher') {
      return false;
    }

    newStance.techniques.splice(dragIndex, 1);
    newStance.techniques.splice(hoverIndex, 0, dragged);

    if (
      draggedTechnique?.stanceRestriction === 'finisher' &&
      getLastPopulatedTechniqueIndex(newStance.techniques) !== hoverIndex
    ) {
      return false;
    }

    props.onModifyStance(props.stanceIndex, newStance);

    return true;
  };
  const ref = useRef<HTMLDivElement>(null);
  useControllerReorder(ref, (offset) => {
    const destination = props.index + offset;
    if (!moveTechnique(props.index, destination)) return;
    ref.current?.parentElement
      ?.querySelector<HTMLElement>(
        `[data-controller-slot="stance:${props.stanceIndex}:${destination}"]`,
      )
      ?.focus({ preventScroll: true });
  });
  const [{ handlerId }, drop] = useDrop<DragItem, void, { handlerId: Identifier | null }>({
    accept: 'Stance',
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: DragItem, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = props.index;

      // Don't replace items with themselves
      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();

      const hover14X = (hoverBoundingRect.right - hoverBoundingRect.left) * 0.25;
      const hover34X = (hoverBoundingRect.right - hoverBoundingRect.left) * 0.75;

      const clientOffset = monitor.getClientOffset();

      const hoverClientX = (clientOffset as XYCoord).x - hoverBoundingRect.left;

      if (dragIndex < hoverIndex && hoverClientX < hover14X) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientX > hover34X) {
        return;
      }
      if (!moveTechnique(dragIndex, hoverIndex)) return;

      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: 'Stance',
    item: () => {
      props.onDragChange(true);
      return { id: props.index, index: props.index };
    },
    end: () => {
      props.onDragChange(false);
    },
    collect: (monitor) => ({
      isDragging: monitor.getItem()?.index === props.index,
    }),
  });

  const opacity = isDragging ? 0.5 : 1;
  const isSelected = props.selectedSlotIndex === props.index;
  drag(drop(ref));

  const isValid = () => {
    if (!props.isValid) {
      return false;
    }

    if (!props.technique.stanceRestriction) {
      return true;
    }

    if (props.technique.stanceRestriction === 'opener' && props.index !== 0) {
      return false;
    }

    if (
      props.technique.stanceRestriction === 'finisher' &&
      props.index !== getLastPopulatedTechniqueIndex(props.stance.techniques)
    ) {
      return false;
    }

    const sameType = props.stance.techniques
      .map((e) => techniqueMap[e]?.stanceRestriction)
      .filter((e) => e === props.technique.stanceRestriction);
    if (sameType.length > 1) {
      return false;
    }

    return true;
  };

  return (
    <Box
      data-controller-context-label={
        !props.disableTechniqueEdit && props.stance.techniques[props.index] ? t('Edit') : undefined
      }
      role="button"
      tabIndex={0}
      ref={ref}
      data-handler-id={handlerId}
      data-controller-key={`stance:${props.stanceIndex}:${props.index}`}
      data-controller-slot={`stance:${props.stanceIndex}:${props.index}`}
      data-controller-confirm-label={
        props.stance.techniques[props.index] ? t('Remove') : t('Select')
      }
      aria-label={
        props.stance.techniques[props.index]
          ? t(props.technique.displayName ?? props.technique.name)
          : t('Empty Slot')
      }
      aria-pressed={isSelected}
      onContextMenu={(e) => {
        e.preventDefault();
        if (props.disableTechniqueEdit) {
          return;
        }
        if (props.onTechniqueRightClick) {
          props.onTechniqueRightClick(props.technique.name);
        } else {
          const known = knownTechniques.find((kt) => kt.name === props.technique.name);
          if (known) {
            setEditingTechniqueName(known.name);
            playSfx('ChangeTab');
          }
        }
      }}
      onMouseEnter={() => playSfx('Hover')}
      onClick={() => {
        if (props.shouldIgnoreClick()) return;

        const newStance: StoredStance = {
          ...props.stance,
          techniques: [...props.stance.techniques],
        };

        // The parent normalises unavailable techniques to '' before this slot
        // ever sees the stance, so a plain '' check identifies every empty
        // slot, whether it was never filled or held a technique the entity
        // lost access to.
        const techniqueId =
          props.index < newStance.techniques.length ? newStance.techniques[props.index] : '';
        const hadContent = techniqueId !== '';

        if (hadContent) {
          // Clear the slot but never remove/filter slots so positions
          // (openers/finishers) are preserved.
          newStance.techniques[props.index] = '';
        }
        props.onSelectSlot?.(props.index);

        while (newStance.techniques.length < slots) {
          newStance.techniques.push('');
        }
        // Trim excess slots if needed
        if (newStance.techniques.length > slots) {
          newStance.techniques = newStance.techniques.slice(0, slots);
        }

        playSfx(hadContent ? 'Cancel' : 'Hover');
        props.onModifyStance(props.stanceIndex, newStance);
      }}
      style={cssVariableStyle({
        opacity: opacity,
        '--afnm-editstance-0-0': !isValid() ? 'rgba(255,0,0,0.6)' : undefined,
        '--afnm-editstance-0-1': isValid() ? 'rgba(0,0,0,0.1)' : 'rgba(155,0,0,0.6)',
      })}
      sx={{
        display: 'flex',
        borderRadius: '50%',
        p: 1,
        background: 'var(--afnm-editstance-0-0)',
        boxShadow: isSelected
          ? '0 0 0 3px #ffdf70, 0 0 18px 6px rgba(255, 205, 64, 0.72)'
          : undefined,

        '&:hover': {
          background: 'var(--afnm-editstance-0-1)',
          userSelect: 'none',
        },

        cursor: 'grab',
      }}
    >
      {props.createTechniquePreview(props.technique, true)}

      {editingTechnique && (
        <GameDialog
          id="edit-stance-slot-edit-technique"
          showBackdrop
          onClose={() => {
            setEditingTechniqueName(null);
            playSfx('Cancel');
          }}
          width="lg"
          removePad
        >
          <EditTechnique technique={editingTechnique} />
        </GameDialog>
      )}
    </Box>
  );
};

export interface EditStanceProps {
  rulePicker?: ReactNode;
  stances: StoredStance[];
  index: number;
  stance: StoredStance;
  availableTechniques: KnownTechnique[];
  realm: Realm;
  onModifyStance: (index: number, stance: StoredStance) => void;
  onTechniqueRightClick?: (techniqueName: string) => void;
  combatEntity: CombatEntity;
  player?: PlayerEntity;
  breakthrough?: BreakthroughState;
  disableTechniqueEdit?: boolean;
  highlightMixedStanceTechniques?: boolean;
  techniqueFilterPreferenceScope?: TechniqueFilterPreferenceScope;
}

export const EditStance: React.FC<EditStanceProps> = (props) => {
  const playSfx = usePlaySfx();
  const gameSettings = useContext(GameSettings);
  const controllerActive = useContext(ControllerContext).active;

  const dispatch = useDispatch<AppDispatch>();
  const tutorial = useSelector((state: RootState) => state.tutorial);
  const filterPreferenceScope = props.techniqueFilterPreferenceScope ?? 'player';
  const { setFilter } = useTechniqueFilterState(filterPreferenceScope);
  const favouriteTechniques = useSelector(
    (state: RootState) => state.player.player.favouriteTechniques ?? [],
  );
  const combatEntity = props.combatEntity;
  const slots = getTechniqueSlots(props.realm);
  const knownTechniques = props.availableTechniques;

  // A stance can still reference techniques that are no longer available to
  // this entity (e.g. a lifeform species change leaves the old species'
  // techniques stored). Normalise those entries to '' here so every check,
  // render, and write-back below treats an unavailable technique identically
  // to a slot that was never filled.
  const stance = useMemo<StoredStance>(() => {
    const isAvailable = (name: string) =>
      techniqueMap[name] !== undefined && knownTechniques.some((kt) => kt.name === name);
    const techniques = props.stance.techniques.map((e) => (isAvailable(e) ? e : ''));
    return techniques.some((e, i) => e !== props.stance.techniques[i])
      ? { ...props.stance, techniques }
      : props.stance;
  }, [props.stance, knownTechniques]);

  const mixedStanceHighlight = props.highlightMixedStanceTechniques
    ? getMixedStanceHighlight(stance.techniques, slots)
    : { removeSlotIndex: -1, addTechniques: [] };

  const [editName, setEditName] = useState<boolean>(false);
  const [currentName, setCurrentName] = useState<string>('');
  const [editingTechniqueName, setEditingTechniqueName] = useState<string | null>(null);
  const [isDraggingSlot, setIsDraggingSlot] = useState<boolean>(false);
  const suppressSlotClick = useRef(false);
  const handleSlotDragChange = useCallback((dragging: boolean) => {
    setIsDraggingSlot(dragging);
    if (dragging) {
      suppressSlotClick.current = true;
    } else {
      window.setTimeout(() => {
        suppressSlotClick.current = false;
      }, 0);
    }
  }, []);
  const shouldIgnoreSlotClick = useCallback(() => suppressSlotClick.current, []);
  // Tracks the stance slot the user clicked (whether truly empty or holding
  // a no-longer-known technique), so the next technique picked from the list
  // is inserted at that exact position. Reset every time the stance changes
  // from outside (drag-drop, picking a technique that fills the slot, etc.).
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);

  // If the selected slot is filled by something other than the click that
  // selected it, drop the selection so subsequent inserts fall back to
  // first-empty behaviour.
  useEffect(() => {
    if (selectedSlotIndex === null) return;
    const techAtSlot = stance.techniques[selectedSlotIndex];
    if (techAtSlot !== '' && techAtSlot !== undefined) {
      setSelectedSlotIndex(null);
    }
  }, [stance.techniques, selectedSlotIndex]);

  // Helper to convert KnownTechnique to Technique
  const techniqueFromKnownLocal = (known: KnownTechnique | undefined): Technique => {
    if (!known) {
      return unknownTechnique;
    }
    return techniqueFromKnown(known);
  };

  // Look up the technique from Redux to get the latest version
  const editingTechnique = editingTechniqueName
    ? (knownTechniques.find((kt) => kt.name === editingTechniqueName) ?? null)
    : null;

  useEffect(() => {
    // Only reset filter to 'all' when starting the stance tutorial
    if (tutorial?.currentTutorial?.name === 'setStanceTutorial' && tutorial?.currentStep === 0) {
      setFilter('all');
    }
  }, [tutorial?.currentTutorial, tutorial?.currentStep, setFilter]);

  const getTechniquesInStance = (stance: StoredStance, knownTechniques): Technique[] => {
    const techniqueInStance: Technique[] = [];

    const currentStance: StoredStance = stance;

    for (let i = 0; i < currentStance.techniques.length; i++) {
      const known = knownTechniques.find((e) => e.name === currentStance.techniques[i]);

      if (!known) {
        continue;
      }

      const technique = techniqueFromKnownLocal(known);

      techniqueInStance.push(technique);
    }

    return techniqueInStance;
  };

  const populatedStance = getTechniquesInStance(stance, knownTechniques);

  const enablePreview = gameSettings.enableStancePreview;
  const previewBlocks = useMemo(() => {
    if (!enablePreview || !props.player || !props.breakthrough) {
      return {
        LeftBlock: <></>,
        RightBlock: <></>,
        FailedStatus: false,
        FailedLocation: undefined,
      };
    }
    const preview = getStancePreview(stance, props.player, props.breakthrough);
    return {
      LeftBlock: preview.LeftBlock,
      RightBlock: preview.RightBlock,
      FailedStatus: preview.FailedStatus,
      FailedLocation: preview.FailedLocation,
    };
  }, [enablePreview, stance?.techniques?.join(',') ?? '', props.player, props.breakthrough]);
  const leftPreviewBlock = previewBlocks.LeftBlock;
  const rightPreviewBlock = previewBlocks.RightBlock;

  const autoname = isAutoNamedStance(stance) || !stance.name;

  const createTechniquePreview = (
    technique: Technique,
    isStance: boolean,
    highlighted = false,
  ): ReactElement => {
    if (technique.name === unknownTechnique.name) {
      return (
        <Box
          sx={{
            width: '64px',
            height: '64px',
            borderRadius: '32px',
            background: 'darkgrey',
            border: '1px outset red',
          }}
        />
      );
    }

    const slotted = stance.techniques.filter((e) => e === technique.name).length;
    const maxInstances = getTechniqueMaxInstances(technique);
    const atMax = slotted === maxInstances;

    return (
      <GameTooltip
        disabled={isDraggingSlot}
        provider={() => (
          <TechniqueTooltip technique={technique} entity={combatEntity} opponent={undefined} />
        )}
      >
        <Box
          sx={[
            { position: 'relative' },
            highlighted && questHighlightSx,
            highlighted && { '&::after': { borderRadius: '50%' } },
          ]}
        >
          <TechniqueAvatar
            technique={technique}
            entity={combatEntity}
            size="large"
            showStanceRestriction
            showEnhancement
            sx={{
              pointerEvents: 'none',
            }}
            style={{
              opacity: atMax && !isStance ? 0.5 : undefined,
            }}
          />
          {/* Slotted count overlay - specific to EditStance */}
          {!isStance && Boolean(slotted) && (
            <Box
              sx={{
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  lineHeight: '10px',
                  fontWeight: 600,
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t('{slotted}/{maxInstances}', {
                  slotted: slotted,
                  maxInstances: maxInstances,
                })}
              </Typography>
            </Box>
          )}
        </Box>
      </GameTooltip>
    );
  };

  const createSlots = () => {
    const output: ReactNode[] = [];

    for (let i = 0; i < slots; i++) {
      const technique = i < stance.techniques.length ? stance.techniques[i] : '';
      const known = knownTechniques.find((e) => e.name === technique);
      const actual = techniqueFromKnownLocal(known);

      output.push(
        <EditStanceSlot
          key={'slot' + i}
          index={i}
          technique={actual}
          stanceIndex={props.index}
          stance={stance}
          isValid={previewBlocks.FailedLocation !== i}
          createTechniquePreview={(technique, isStance) =>
            createTechniquePreview(technique, isStance, i === mixedStanceHighlight.removeSlotIndex)
          }
          slots={slots}
          knownTechniques={knownTechniques}
          onModifyStance={props.onModifyStance}
          onTechniqueRightClick={props.onTechniqueRightClick}
          onDragChange={handleSlotDragChange}
          shouldIgnoreClick={shouldIgnoreSlotClick}
          disableTechniqueEdit={props.disableTechniqueEdit}
          selectedSlotIndex={selectedSlotIndex}
          onSelectSlot={setSelectedSlotIndex}
        />,
      );
    }

    return <>{output}</>;
  };

  const createKnownTechnique = (
    technique: Technique,
    controllerDefault = false,
    matchesFilter = true,
  ) => {
    const isFavourite = favouriteTechniques.includes(technique.name);
    const shouldHighlightForMixedStance = mixedStanceHighlight.addTechniques.includes(
      technique.name,
    );
    return (
      <Box
        data-controller-context-label={t('Edit')}
        data-controller-key={`known-technique:${technique.name}`}
        data-controller-default={controllerDefault ? 'true' : undefined}
        data-controller-favourite-label={isFavourite ? t('Unfavourite') : t('Favourite')}
        role="button"
        tabIndex={0}
        key={technique.name}
        onMouseEnter={() => playSfx('Hover')}
        onContextMenu={(e) => {
          e.preventDefault();
          if (props.disableTechniqueEdit) {
            return;
          }
          if (props.onTechniqueRightClick) {
            props.onTechniqueRightClick(technique.name);
          } else {
            const known = knownTechniques.find((kt) => kt.name === technique.name);
            if (known) {
              setEditingTechniqueName(known.name);
              playSfx('ChangeTab');
            }
          }
        }}
        onClick={() => {
          // `stance` already has unavailable techniques normalised to '', so
          // every empty-slot check below (`=== ''`) sees them as empty.
          const newStance: StoredStance = {
            ...stance,
            techniques: [...stance.techniques],
          };
          // Always ensure we have exactly 'slots' number of techniques, filling empty slots with ''
          while (newStance.techniques.length < slots) {
            newStance.techniques.push('');
          }
          // Trim excess slots if needed
          if (newStance.techniques.length > slots) {
            newStance.techniques = newStance.techniques.slice(0, slots);
          }

          const maxInstances = getTechniqueMaxInstances(technique);
          const existing = newStance.techniques.filter((e) => e === technique.name);
          if (existing.length === maxInstances) {
            const index = newStance.techniques.findIndex((e) => e === technique.name);
            newStance.techniques[index] = '';
          }

          let found = false;
          if (technique.stanceRestriction) {
            // Remove any existing techniques with the same stance restriction
            newStance.techniques = newStance.techniques.map((e) =>
              techniqueMap[e]?.stanceRestriction === technique.stanceRestriction ? '' : e,
            );

            // For restricted techniques, place them in their designated slot
            if (technique.stanceRestriction === 'opener') {
              // Opener always goes in position 0
              newStance.techniques[0] = technique.name;
              found = true;
            } else if (technique.stanceRestriction === 'finisher') {
              // Empty slots after the last configured technique resolve to
              // Wait and do not change which technique finishes the stance.
              const nextSlot = getLastPopulatedTechniqueIndex(newStance.techniques) + 1;
              const finisherIndex = nextSlot < slots ? nextSlot : slots - 1;
              newStance.techniques[finisherIndex] = technique.name;
              found = true;
            }
          }

          // If the user explicitly clicked an empty slot first, prefer
          // inserting the picked technique at that exact position. Only
          // apply this when the slot is still empty after any opener/
          // finisher remap and when the technique isn't restricted (those
          // always land in their fixed positions).
          if (
            !found &&
            !technique.stanceRestriction &&
            selectedSlotIndex !== null &&
            selectedSlotIndex >= 0 &&
            selectedSlotIndex < newStance.techniques.length &&
            newStance.techniques[selectedSlotIndex] === ''
          ) {
            newStance.techniques[selectedSlotIndex] = technique.name;
            found = true;
          }

          if (!found) {
            for (let i = 0; i < newStance.techniques.length; i++) {
              if (newStance.techniques[i] === '') {
                newStance.techniques[i] = technique.name;
                found = true;
                break;
              }
            }
          }

          if (found) {
            newStance.techniques = positionStanceTechniques(newStance.techniques);
            playSfx('Select');
            setSelectedSlotIndex(null);
            props.onModifyStance(props.index, newStance);
            dispatch(advanceTutorial(qiBlockTechnique));
          } else {
            playSfx('Failed');
          }
        }}
        sx={[
          {
            display: 'flex',
            justifyContent: 'center',
            position: 'relative',
            background: 'rgba(0,0,0,0.05)',
            mb: 1,
            mr: 1,
            p: 1,

            '&:hover': {
              background: 'rgba(0,0,0,0.1)',
            },

            '&:hover .technique-favourite-heart': {
              opacity: '1 !important',
            },

            cursor: 'pointer',
            userSelect: 'none',
            opacity: matchesFilter ? 1 : 0.35,
            filter: matchesFilter ? undefined : 'grayscale(0.85)',
            transition: 'opacity 150ms ease, filter 150ms ease',
          },
        ]}
      >
        <TutorialWrapper
          key={technique.name}
          elementId={qiBlockTechnique}
          enabled={technique.name === qiBlock.name}
        >
          <Box>{createTechniquePreview(technique, false, shouldHighlightForMixedStance)}</Box>
        </TutorialWrapper>
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography>
                {isFavourite ? t('Remove from favourites') : t('Add to favourites')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <Box
            role="button"
            tabIndex={controllerActive ? -1 : 0}
            data-controller-ignore
            data-controller-favourite
            aria-pressed={isFavourite}
            className="technique-favourite-heart"
            onClick={(e) => {
              e.stopPropagation();
              dispatch(toggleTechniqueFavourite(technique.name));
              playSfx('Confirm');
            }}
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              cursor: 'pointer',
              transition: 'opacity 0.15s ease',
              background: 'rgba(0,0,0,0.35)',
              '&:hover': {
                background: 'rgba(0,0,0,0.55)',
              },
            }}
            style={{
              opacity: isFavourite ? 1 : 0,
            }}
          >
            {isFavourite ? (
              <Favorite
                sx={{
                  color: 'secondary.main',
                  width: '16px',
                  height: '16px',
                }}
              />
            ) : (
              <FavoriteBorder
                sx={{
                  color: 'white',
                  width: '16px',
                  height: '16px',
                }}
              />
            )}
          </Box>
        </GameTooltip>
      </Box>
    );
  };

  const getAutoName = (): string => {
    const filtered = stance.techniques.filter((e) => e);
    if (filtered.length === 0) {
      return t('Stance Name');
    } else {
      return generateStanceName(stance);
    }
  };

  const updateName = () => {
    setEditName(false);

    if (currentName !== stance.name) {
      playSfx('Select');

      if (currentName) {
        const newStance = { ...stance };
        newStance.name = currentName;
        newStance.autoName = false;
        props.onModifyStance(props.index, newStance);
      } else {
        const newStance = { ...stance };
        newStance.autoName = true;
        props.onModifyStance(props.index, newStance);
      }
    }
  };

  useKeybinding(99, editName ? { Enter: updateName } : undefined, true);

  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              style={{
                opacity: !autoname ? undefined : 0.5,
                fontWeight: !autoname ? 600 : undefined,
              }}
              sx={{
                fontSize: '300%',
                height: '72px',
                textAlign: 'center',
              }}
            >
              {!autoname ? t(stance.name) : getAutoName()}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                mt: '-10px',
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              <Box
                sx={{
                  mt: '-5px',
                }}
              >
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {t('Set custom name')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    onClick={() => {
                      setEditName(true);
                      setCurrentName(stance.name);
                      playSfx('ChangeTab');
                    }}
                    onMouseEnter={() => playSfx('Hover')}
                  >
                    <EditOutlined sx={{ width: '16px', height: '16px' }} />
                  </IconButton>
                </GameTooltip>
              </Box>
              <Typography
                sx={{
                  alignSelf: 'center',
                  opacity: 0.5,
                }}
              >
                {autoname ? t('Auto name') : t('Custom name')}
              </Typography>
              <Box
                sx={{
                  mt: '-5px',
                }}
              >
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '120%',
                        }}
                      >
                        {autoname ? t('Lock auto name') : t('Use auto name')}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <IconButton
                    aria-label={autoname ? t('Lock auto name') : t('Use auto name')}
                    onClick={() => {
                      const newStance = { ...stance };
                      if (autoname) {
                        newStance.name = getAutoName();
                        newStance.autoName = false;
                      } else {
                        newStance.autoName = true;
                      }
                      props.onModifyStance(props.index, newStance);
                      playSfx('Select');
                    }}
                    onMouseEnter={() => playSfx('Hover')}
                  >
                    {autoname ? (
                      <LockOpenOutlined sx={{ width: '16px', height: '16px' }} />
                    ) : (
                      <LockOutlined sx={{ width: '16px', height: '16px' }} />
                    )}
                  </IconButton>
                </GameTooltip>
              </Box>
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
            </Box>
            {combatEntity.buffs.length > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  mt: 1,
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                }}
              >
                {combatEntity.buffs.map((buff, i) => (
                  <BuffIcon
                    key={buff.uniqueId ?? buff.name + i}
                    buff={buff}
                    entity={combatEntity}
                    size={32}
                  />
                ))}
              </Box>
            )}
          </Box>
        </Box>
        <TutorialWrapper elementId={stanceTechniquesList}>
          <Box
            sx={{
              display: 'flex',
              mt: 2,
              maxHeight: '9%',
              position: 'relative',
              alignSelf: 'center',
            }}
          >
            {populatedStance.length > 0 && enablePreview && (
              <Box
                sx={{
                  position: 'relative',
                  height: '100%',
                  width: '0',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    height: '100%',
                    top: 0,
                    right: 0,
                    display: 'flex',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <Typography
                      sx={{
                        color: 'white',
                        fontSize: '15px',
                        fontWeight: 600,
                        top: 0,
                        right: 0,
                        position: 'absolute',

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',

                        transform: 'translateY(-100%)',
                      }}
                    >
                      {t('Requirements')}
                    </Typography>
                    {leftPreviewBlock}
                  </Box>
                  <Divider orientation="vertical" sx={{ ml: 3, mr: 2 }} />
                </Box>
              </Box>
            )}

            <Box
              data-controller-grid
              data-controller-region={`stance-slots:${props.index}`}
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignSelf: 'center',
              }}
            >
              {createSlots()}
            </Box>

            {populatedStance.length > 0 && enablePreview && (
              <Box
                sx={{
                  position: 'relative',
                  height: '100%',
                  width: '0',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    height: '100%',
                    top: 0,
                    left: 0,
                    display: 'flex',
                  }}
                >
                  <Divider orientation="vertical" sx={{ mr: 3, ml: 2 }} />
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <Typography
                      sx={{
                        color: 'white',
                        fontSize: '15px',
                        fontWeight: 600,
                        top: 0,
                        left: 0,
                        position: 'absolute',

                        textShadow:
                          '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',

                        transform: 'translateY(-100%)',
                      }}
                    >
                      {t('Results')}
                    </Typography>
                    {rightPreviewBlock}
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </TutorialWrapper>
        {props.rulePicker ?? <Divider sx={{ mt: 3 }} />}
        <FilteredTechniqueGrid
          knownTechniques={knownTechniques}
          columns={13}
          realm={props.realm}
          stances={props.stances}
          cycleId={
            stance.stanceRule?.kind === 'conditionalRotation'
              ? stance.stanceRule.cycleId
              : undefined
          }
          controllerButtons="bumpers"
          filterPreferenceScope={filterPreferenceScope}
          renderTechnique={createKnownTechnique}
        />

        {editName && (
          <Dialog
            open={true}
            onClose={() => {
              updateName();
            }}
          >
            <TextField
              autoFocus
              value={currentName}
              onChange={(e) => {
                setCurrentName(e.target.value);
              }}
              sx={{ minWidth: '30vw' }}
            />
          </Dialog>
        )}

        {editingTechnique && (
          <GameDialog
            id="edit-stance-edit-technique"
            showBackdrop
            onClose={() => {
              setEditingTechniqueName(null);
              playSfx('Cancel');
            }}
            width="lg"
            removePad
          >
            <EditTechnique technique={editingTechnique} />
          </GameDialog>
        )}
      </Box>
    </Box>
  );
};
