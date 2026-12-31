import React, { useState, useCallback, useEffect, ReactNode } from 'react';
import ReactDOM from 'react-dom';

import type { ToastStyle, ToastCustomStyle } from './ToastApi';
import { injectToastStyles, setGlobalShowToastHandler } from './ToastApi';
import { ToastContext, ToastContextValue } from './toastContext';

interface ToastItem {
  id: string;
  message: ReactNode;
  timeout: number;
  createdAt: number;
  exiting: boolean;
  style: ToastStyle;
  customStyle?: ToastCustomStyle;
}

const TOAST_STYLES: Record<ToastStyle, { bg: string; border: string; color: string }> = {
  info: {
    bg: 'rgba(20, 15, 10, 0.95)',
    border: 'rgba(212, 175, 55, 0.4)',
    color: '#d4af37',
  },
  success: {
    bg: 'rgba(15, 30, 15, 0.95)',
    border: 'rgba(76, 175, 80, 0.5)',
    color: '#81c784',
  },
  warning: {
    bg: 'rgba(30, 25, 10, 0.95)',
    border: 'rgba(255, 193, 7, 0.5)',
    color: '#ffd54f',
  },
  error: {
    bg: 'rgba(30, 10, 10, 0.95)',
    border: 'rgba(244, 67, 54, 0.5)',
    color: '#e57373',
  },
};

const DEFAULT_TIMEOUT = 3000;

let toastCounter = 0;

// Container element reference
let containerEl: HTMLDivElement | null = null;

const getOrCreateContainer = (): HTMLDivElement => {
  if (!containerEl) {
    containerEl = document.createElement('div');
    containerEl.id = 'toast-container';
    document.body.appendChild(containerEl);
  }
  return containerEl;
};

const removeContainer = (): void => {
  if (containerEl) {
    document.body.removeChild(containerEl);
    containerEl = null;
  }
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Inject styles on mount
  useEffect(() => {
    injectToastStyles();
  }, []);

  // Set up global handler
  useEffect(() => {
    const handler = (message: ReactNode, timeout: number, style: ToastStyle = 'info', customStyle?: ToastCustomStyle) => {
      const id = `toast-${++toastCounter}`;
      setToasts((prev) => [...prev, { id, message, timeout, createdAt: Date.now(), exiting: false, style, customStyle }]);
    };

    setGlobalShowToastHandler(handler);

    return () => {
      setGlobalShowToastHandler(undefined);
    };
  }, []);

  // Auto-dismiss toasts
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    toasts.forEach((toast) => {
      const elapsed = Date.now() - toast.createdAt;
      const timer = setTimeout(
        () => {
          if (toast.exiting) {
            setToasts((prev) => prev.filter((t) => t.id !== toast.id));
          } else {
            setToasts((prev) => prev.map((t) => (t.id === toast.id ? { ...t, exiting: true } : t)));
          }
        },
        toast.exiting ? 500 : Math.max(0, toast.timeout - elapsed - 500),
      );
      timers.push(timer);
    });

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [toasts]);

  // Cleanup container on unmount
  useEffect(() => {
    return () => {
      removeContainer();
    };
  }, []);

  const showToast = useCallback(
    (message: ReactNode, timeout: number = DEFAULT_TIMEOUT, style: ToastStyle = 'info', customStyle?: ToastCustomStyle) => {
      const id = `toast-${++toastCounter}`;
      setToasts((prev) => [...prev, { id, message, timeout, createdAt: Date.now(), exiting: false, style, customStyle }]);
    },
    [],
  );

  const contextValue: ToastContextValue = { showToast };

  const container = getOrCreateContainer();
  const renderToast = (toast: ToastItem) => {
    const styleConfig = TOAST_STYLES[toast.style];
    const finalStyle = toast.customStyle
      ? {
          backgroundColor: toast.customStyle.bg ?? styleConfig.bg,
          border: toast.customStyle.border ?? styleConfig.border,
          color: toast.customStyle.color ?? styleConfig.color,
        }
      : {
          backgroundColor: styleConfig.bg,
          color: styleConfig.color,
          border: `1px solid ${styleConfig.border}`,
        };
    return (
      <div
        key={toast.id}
        style={{
          ...finalStyle,
          boxSizing: 'border-box',
          minWidth: '240px',
          maxWidth: 'min(420px, calc(100vw - 48px))',
          padding: '14px 22px',
          borderRadius: '6px',
          fontSize: '16px',
          fontFamily: 'normalFont, sans-serif',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
          pointerEvents: 'auto',
          cursor: 'pointer',
          overflowWrap: 'anywhere',
          textAlign: toast.customStyle?.placement === 'top-center' ? 'center' : undefined,
          animation: toast.exiting ? 'toastFadeOut 0.5s ease-in forwards' : 'toastSlideIn 0.2s ease-out',
        }}
        role={toast.style === 'error' ? 'alert' : undefined}
        onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
      >
        {toast.message}
      </div>
    );
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {ReactDOM.createPortal(
        <>
          <div
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              zIndex: 9999,
              pointerEvents: 'none',
            }}
          >
            {toasts
              .filter((toast) => (toast.customStyle?.placement ?? 'bottom-right') === 'bottom-right')
              .map(renderToast)}
          </div>
          <div
            style={{
              position: 'fixed',
              top: '96px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              zIndex: 9999,
              pointerEvents: 'none',
            }}
          >
            {toasts
              .filter((toast) => toast.customStyle?.placement === 'top-center')
              .map(renderToast)}
          </div>
        </>,
        container,
      )}
    </ToastContext.Provider>
  );
};
