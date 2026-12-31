/**
 * A deferred translation object. Instead of calling t() immediately,
 * store the key and variables to be resolved at render time.
 * This ensures language changes take effect without reload.
 */
export interface TranslatableString {
  readonly _translatable: true; // Type discriminator
  readonly key: string;
  readonly variables?: Record<string, Translatable | number>;
  readonly context?: string; // Optional context for disambiguation (e.g., 'speed', 'itemKind')
}

/**
 * A deferred plural translation object. Stores both singular and plural keys
 * to be resolved at render time based on a count value.
 */
export interface TranslatablePlural {
  readonly _translatable: true;
  readonly _plural: true;
  readonly countVar: string; // The variable name holding the count
  readonly one: string; // Key for count === 1
  readonly other: string; // Key for count !== 1
  readonly variables?: Record<string, Translatable | number>;
}

/**
 * A value that can be either a plain string or a deferred translation object.
 * Plain strings are translated as-is. TranslatableString objects are resolved
 * at render time with their stored variables.
 */
export type Translatable = string | TranslatableString | TranslatablePlural;
