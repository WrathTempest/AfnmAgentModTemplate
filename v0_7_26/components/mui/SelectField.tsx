import { MenuItem, TextField, TextFieldProps } from '@mui/material';
import { useForkRef } from '@mui/material/utils';
import React, { ReactNode, useCallback, useMemo, useRef, useState } from 'react';
import { useControllerActions } from '../controller/useControllerActions';
import { SearchableMenu, SearchableMenuItem } from './SearchableMenu';
import { t } from '../../util/translation';
import { useGameFlow } from '../../mcp/useGameFlow';
import { choiceFlow } from '../../mcp/choiceFlow';

export interface SelectFieldOption {
  name: string;
  category?: string;
  toolTip?: () => ReactNode;
}

export interface SelectFieldProps {
  currentValue: string;
  onSelectionChanged: (newValue: string) => void;
  values: Record<string, SelectFieldOption>;
  dontSort?: boolean;
  virtualised?: boolean;
  /** Optional layer override for menus opened from high-layer dialogs. */
  menuZIndex?: number;
}

interface SearchableMenuItemAndKey extends SearchableMenuItem {
  key: string;
}

export const SelectField: React.FC<React.PropsWithChildren<SelectFieldProps & TextFieldProps>> = (
  props,
) => {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | undefined>(undefined);
  const controllerRef = useRef<HTMLDivElement>(null);
  const fieldRef = useForkRef(controllerRef, props.ref);
  useGameFlow(controllerRef, () => props.disabled ? undefined : choiceFlow(
    `select_${props.id ?? (typeof props.label === 'string' ? props.label : 'option')}`,
    props.currentValue,
    Object.entries(props.values).map(([id, option]) => ({
      id,
      label: option.category ? `${option.category}: ${option.name}` : option.name,
      select: () => { props.onSelectionChanged(id); setMenuAnchor(undefined); },
    })),
  ));
  useControllerActions(controllerRef, {
    confirm: props.disabled
      ? undefined
      : {
          label: t('Select'),
          run: () => {
            const field = controllerRef.current;
            if (field)
              setMenuAnchor(field.querySelector<HTMLElement>('[role="combobox"]') ?? field);
          },
        },
  });

  const onClick = useCallback(
    (e: React.MouseEvent<HTMLElement | undefined, MouseEvent>) => {
      if (props.disabled) {
        return;
      }

      setMenuAnchor(e.currentTarget);

      e.preventDefault();
      e.stopPropagation();
    },
    [props.disabled],
  );

  const closeMenu = useCallback(() => {
    setMenuAnchor(undefined);
  }, []);

  const createMenuItems = () => {
    const output: SearchableMenuItemAndKey[] = [];
    for (const key of Object.keys(props.values)) {
      const option = props.values[key];
      const value: string = option.name;
      const category: string = option.category ?? '';
      const toolTip: (() => ReactNode) | undefined = option.toolTip;

      output.push({
        title: value,
        category: category,
        toolTip: toolTip,
        onClick: () => {
          props.onSelectionChanged(key);
          setMenuAnchor(undefined);
        },
        key: key,
        keyBinding: key === props.currentValue ? t('Current') : undefined,
      });
    }

    return output;
  };

  const menuItems = useMemo(
    () => createMenuItems(),
    [JSON.stringify(props.values), props.onSelectionChanged],
  );

  const currentValue = props.currentValue ?? '';
  const displayValue = props.values[currentValue];

  const selectProps = useMemo(() => {
    return {
      value: currentValue,
    };
  }, [currentValue]);

  return (
    <>
      <TextField
        {...props}
        ref={fieldRef}
        select
        error={props.error ?? (!displayValue && currentValue !== '')}
        onMouseDownCapture={onClick}
        slotProps={{
          ...props.slotProps,
          select: selectProps,
        }}
      >
        <MenuItem key={currentValue} value={currentValue}>
          <span>{displayValue?.name}</span>
        </MenuItem>
      </TextField>
      {menuAnchor && (
        <SearchableMenu
          id={props.id + 'menu'}
          anchorEl={menuAnchor}
          open={true}
          onClose={closeMenu}
          items={menuItems}
          dontSort={props.dontSort}
          virtualised={props.virtualised}
          zIndex={props.menuZIndex}
        />
      )}
    </>
  );
};
