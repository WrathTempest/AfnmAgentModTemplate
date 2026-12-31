export type ControllerTabButtons = 'bumpers' | 'triggers';

export interface ControllerTextInputRequest {
  multiline: boolean;
  numeric: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ControllerTextInputResult {
  available: boolean;
}

declare global {
  interface Window {
    controllerAPI?: {
      editText: (request: ControllerTextInputRequest) => Promise<ControllerTextInputResult>;
    };
  }
}
