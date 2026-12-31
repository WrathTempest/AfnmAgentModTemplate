import type { Backend, DragDropManager } from 'dnd-core';
import type { HTML5BackendContext, HTML5BackendOptions } from 'react-dnd-html5-backend';
import { HTML5BackendImpl } from 'react-dnd-html5-backend/dist/HTML5BackendImpl.js';

export function HTML5Backend(
  manager: DragDropManager,
  context?: HTML5BackendContext,
  options?: HTML5BackendOptions,
): Backend {
  const backend = new HTML5BackendImpl(manager, context, options);
  const handleDrop = backend.handleTopDrop;
  backend.handleTopDrop = (event) => {
    // The window listener also sees ordinary HTML drops and late drops after
    // DnD has ended its drag. Only DnD's own active drags may call hover/drop.
    // Do not cancel the DOM event: other drop handlers still need to receive it.
    if (!manager.getMonitor().isDragging()) {
      backend.handleTopDragEndCapture();
      return;
    }
    handleDrop(event);
  };
  return backend;
}
