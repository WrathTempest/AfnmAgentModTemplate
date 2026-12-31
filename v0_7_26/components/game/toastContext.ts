import { createContext, ReactNode } from 'react';
import type { ToastStyle, ToastCustomStyle } from './ToastApi';

export interface ToastContextValue {
  showToast: (message: ReactNode, timeout?: number, style?: ToastStyle, customStyle?: ToastCustomStyle) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);
