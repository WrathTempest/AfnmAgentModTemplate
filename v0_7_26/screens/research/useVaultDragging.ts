import { useDragLayer } from 'react-dnd';

/** True while anything in the vault is being dragged. The queue and material
 *  tooltips are suppressed for the duration, so they stop popping up under the
 *  cursor as a card is dragged across the row. */
export const useVaultDragging = (): boolean => useDragLayer((monitor) => monitor.isDragging());
