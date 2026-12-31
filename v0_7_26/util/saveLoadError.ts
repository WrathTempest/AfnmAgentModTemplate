/** Details retained when a save cannot be loaded. */
export interface SaveLoadErrorDetails {
  error: Error;
  /** The raw save text, when the file was readable before a later stage failed. */
  saveData?: string;
}
