import type { ReactNode } from 'react';

export type ToastStyle = 'info' | 'success' | 'warning' | 'error';

export interface ToastCustomStyle {
  bg?: string;
  border?: string;
  color?: string;
  placement?: 'bottom-right' | 'top-center';
}

const DEFAULT_TIMEOUT = 3000;

// CSS animation keyframes - inject once
let cssInjected = false;
export const injectToastStyles = (): void => {
  if (cssInjected || typeof document === 'undefined') return;
  cssInjected = true;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes toastSlideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @keyframes toastFadeOut {
      from {
        opacity: 1;
      }
      to {
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
};

// Global handler for toasts from non-React code (e.g., mods)
let globalShowToastHandler: ((message: ReactNode, timeout: number, style: ToastStyle, customStyle?: ToastCustomStyle) => void) | undefined;

export const setGlobalShowToastHandler = (handler: typeof globalShowToastHandler): void => {
  globalShowToastHandler = handler;
};

export const showToastGlobal = (message: ReactNode, timeout: number = DEFAULT_TIMEOUT, style: ToastStyle = 'info', customStyle?: ToastCustomStyle): void => {
  globalShowToastHandler?.(message, timeout, style, customStyle);
};

// Expose globally for mod API
if (typeof document !== 'undefined') {
  (window as unknown as { __showToast: typeof globalShowToastHandler }).__showToast = showToastGlobal;
}
