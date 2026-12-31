declare const __PERFORMANCE_CAPTURE__: boolean;

export const PERFORMANCE_CAPTURE_ENABLED =
  typeof __PERFORMANCE_CAPTURE__ !== 'undefined' && __PERFORMANCE_CAPTURE__;
