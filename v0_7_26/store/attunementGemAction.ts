import { createAction } from '@reduxjs/toolkit';
import type { InventoryItemState } from '../types/reduxState';
import type { GemEquipmentSlot } from '../util/attunementGems';

export const attunementGemChanged = createAction<
  {
    previous: InventoryItemState;
    next: InventoryItemState;
    slot?: GemEquipmentSlot;
  } & (
    | { consumed: InventoryItemState; extracted?: never }
    | { extracted: InventoryItemState; consumed?: never }
  )
>('equipment/attunementGemChanged');
