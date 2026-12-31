import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { choiceFlow } from '../../mcp/choiceFlow';
import { inlineDimension } from '../../util/inlineStyles';
import React, { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Divider,
  Menu,
  MenuItem,
  Paper,
  PopoverPosition,
  SvgIconProps,
  TextField,
  Typography,
} from '@mui/material';
import { fuzzyMatch } from '../../util/fuzzyMatch';
import { GameTooltip } from '../tooltip/GameTooltip';
import GestureGroupedVirtuoso from './GestureGroupedVirtuoso';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { t } from '../../util/translation';

export interface SearchableMenuProps {
  id: string;
  anchorEl?: HTMLElement;
  anchorPosition?: PopoverPosition;
  open: boolean;
  onClose: () => void;
  items: SearchableMenuItem[];
  categoryDividers?: boolean;
  dontSort?: boolean;
  dontStretch?: boolean;
  virtualised?: boolean;
  /** Optional layer override for menus opened from high-layer dialogs. */
  zIndex?: number;
}

export interface SearchableMenuItem {
  title: string;
  category: string;
  icon?: React.ComponentType<React.PropsWithChildren<SvgIconProps>>;
  iconStyle?: React.CSSProperties;
  onClick: () => void;
  disabled?: boolean;
  hidden?: boolean;
  keyBinding?: string;
  toolTip?: () => ReactNode;
}

export const SearchableMenu: React.FC<SearchableMenuProps> = (props) => {
  const [filter, setFilter] = useState<string>('');
  const filterInputRef = useRef<HTMLInputElement>(null);

  const getFilteredItems = useCallback(
    (filter: string) => {
      const lowerFilter = filter.toLowerCase();
      return props.items.filter(
        (e) =>
          fuzzyMatch(e.title.toLowerCase(), lowerFilter) ||
          fuzzyMatch(e.category.toLowerCase(), lowerFilter),
      );
    },
    [props.items],
  );

  const createMenuItems = () => {
    const output: { category: string; items: ReactNode[] }[] = [];
    output.push({ category: '', items: [] });

    let items = getFilteredItems(filter);

    if (!props.dontSort) {
      items = items.sort((a, b) => (a.category + a.title).localeCompare(b.category + b.title));
    }
    const firstEnabledItem = items.find((item) => !item.hidden && !item.disabled);

    for (const item of items) {
      if (item.hidden) {
        continue;
      }

      if (item.category !== '' && item.category !== output[output.length - 1].category) {
        output.push({ category: item.category, items: [] });
      }

      const Icon = item.icon;
      let menuItem = (
        <MenuItem
          id={item.title.replaceAll(' ', '-')}
          dense={true}
          key={item.title + item.category}
          disabled={item.disabled}
          data-controller-default={item === firstEnabledItem ? 'true' : undefined}
          onClick={() => {
            props.onClose();
            item.onClick();
          }}
        >
          <div style={{ width: '100%', display: 'flex' }}>
            {Icon ? (
              <Icon style={item.iconStyle ?? { marginRight: '10px', minWidth: '0px' }} />
            ) : (
              <div style={{ marginLeft: '10px' }} />
            )}
            <Typography
              variant="inherit"
              sx={{
                alignSelf: 'center',
              }}
            >
              {item.title}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            {item.keyBinding ? (
              <span style={{ opacity: '0.7', marginLeft: '10px', alignSelf: 'center' }}>
                {item.keyBinding}
              </span>
            ) : (
              <span style={{ opacity: '0', marginLeft: '10px' }}>{t('Ctrl+!')}</span>
            )}
          </div>
        </MenuItem>
      );

      if (item.toolTip) {
        menuItem = <GameTooltip provider={item.toolTip}>{menuItem}</GameTooltip>;
      }

      output[output.length - 1].items.push(menuItem);
    }

    if (output.length === 0) {
      output[output.length - 1].items.push(
        <MenuItem dense={true} key={'empty'} disabled={true}>
          <i>{t('No Items', {}, 'emptyList')}</i>
        </MenuItem>,
      );
    }

    return output;
  };
  const menuItemsGroups = createMenuItems();
  const menuItemsFlat = menuItemsGroups.flatMap((e) => e.items);

  useEffect(() => {
    if (props.open) {
      setFilter('');
    }
  }, [props.open]);

  const onKey = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!props.open) {
        return;
      }

      if (e.key.length === 1) {
        setFilter((prev) => {
          return prev + e.key;
        });
        filterInputRef.current?.focus();

        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'Delete') {
        setFilter('');
        filterInputRef.current?.focus();

        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'Backspace') {
        setFilter((prev) => {
          if (prev.length === 0) {
            return prev;
          }

          return prev.substring(0, prev.length - 1);
        });
        filterInputRef.current?.focus();

        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'Enter') {
        setFilter((prev) => {
          const filtered = getFilteredItems(prev);
          if (filtered.length === 1) {
            filtered[0].onClick();
            props.onClose();
          }

          return prev;
        });

        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'Escape') {
        props.onClose();

        e.preventDefault();
        e.stopPropagation();
      }
    },
    [props.open, getFilteredItems, props.onClose],
  );

  const dialogHost = props.anchorEl?.closest('dialog');
  return (
    <Menu
      elevation={1}
      id={props.id}
      anchorReference={props.anchorPosition ? 'anchorPosition' : 'anchorEl'}
      anchorPosition={props.anchorPosition}
      anchorEl={props.anchorEl}
      open={props.open}
      container={dialogHost ?? undefined}
      disablePortal={!dialogHost && props.zIndex !== undefined}
      onClose={props.onClose}
      onKeyDownCapture={onKey}
      style={props.zIndex !== undefined ? { zIndex: props.zIndex } : undefined}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      slotProps={{
        paper: {
          sx: {
            overflowY: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          },
        },
        list: {
          sx: {
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            py: 0,
          },
        },
      }}
    >
      <GameFlowBinding flow={() => props.open ? choiceFlow('menu_' + props.id, '', [
        { id: 'close', label: 'Close menu', select: props.onClose },
        ...props.items.flatMap((item, index) => item.hidden || item.disabled ? [] : [{ id: String(index), label: item.category ? item.category + ': ' + item.title : item.title, select: () => {
          props.onClose();
          item.onClick();
        } }]),
      ]) : undefined} />
      {(filter !== '' || props.items.length > 12) && (
        <Paper square elevation={0} sx={{ flex: 'none', p: '10px', overflowWrap: 'anywhere' }}>
          {filter !== '' ? t('Filter: {filter}', { filter }) : t('type to filter')}
        </Paper>
      )}
      <Box
        data-controller-scope="searchable-menu-items"
        style={{
          overflowY: props.items.length > 1 ? 'auto' : 'hidden',
          minWidth: inlineDimension(props.dontStretch ? undefined : props.anchorEl?.offsetWidth),
        }}
        sx={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          overflowX: 'hidden',
        }}
      >
        <TextField
          id={props.id + 'Filter'}
          inputRef={filterInputRef}
          slotProps={{ htmlInput: { 'data-controller-ignore': 'true' } }}
          sx={{ opacity: 0, position: 'absolute' }}
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
          }}
        />
        {(menuItemsFlat.length > 12 || menuItemsGroups.length > 1) && props.virtualised ? (
          <GestureGroupedVirtuoso
            style={{ height: '100%' }}
            groupCounts={menuItemsGroups.map((e) => e.items.length)}
            itemContent={(index, _groupIndex) => {
              const e = menuItemsFlat[index];
              return e;
            }}
            groupContent={(i) => {
              const category = menuItemsGroups[i].category;

              if (category) {
                return (
                  <Box
                    sx={[
                      {
                        display: 'flex',
                        minHeight: '1px',
                      },
                      (theme) => ({
                        background: getSeparatorBackground(theme),
                        mx: 2,
                      }),
                    ]}
                  >
                    <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                    <Typography
                      sx={{
                        fontSize: '90%',
                        alignSelf: 'center',
                        opacity: 0.8,
                      }}
                    >
                      {category}
                    </Typography>
                    <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                  </Box>
                );
              } else {
                return (
                  <Box
                    sx={{
                      minHeight: '1px',
                    }}
                  />
                );
              }
            }}
          />
        ) : (
          menuItemsFlat
        )}
      </Box>
    </Menu>
  );
};
