export type LiquidGLInitOptions = {
  target?: string;
  snapshot?: string;
  resolution?: number;
  refraction?: number;
  bevelDepth?: number;
  bevelWidth?: number;
  frost?: number;
  shadow?: boolean;
  specular?: boolean;
  reveal?: "none" | "fade";
  tilt?: boolean;
  tiltFactor?: number;
  magnify?: number;
  liveSources?: Array<Element>;
  on?: {
    init?: (instance: unknown) => void;
  };
};

export interface LiquidGLGlobal {
  (options?: LiquidGLInitOptions): unknown;
  registerDynamic: (elements: string | Element | NodeList | Element[]) => void;
  registerLiveSources: (
    elements: string | Element | NodeList | Element[]
  ) => unknown[];
  syncWith: (config?: unknown) => unknown;
}

declare global {
  interface Window {
    liquidGL: LiquidGLGlobal;
    __liquidGLRenderer__?: unknown;
    __liquidGLDebug__?: unknown;
  }
}

export {};
