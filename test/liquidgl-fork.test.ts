import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

const liquidGLPath = existsSync(resolve(process.cwd(), 'src/liquidGL.js'))
  ? resolve(process.cwd(), 'src/liquidGL.js')
  : resolve(process.cwd(), 'webGL/src/liquidGL.js');
const liquidGLSource = readFileSync(liquidGLPath, 'utf8');
type RectLike = {left: number; top: number; width: number; height: number};

function createFake2DContext() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    clip: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arcTo: vi.fn(),
    closePath: vi.fn(),
  };
}

function createFakeGL() {
  return {
    ARRAY_BUFFER: 0x8892,
    CLAMP_TO_EDGE: 0x812f,
    COLOR_BUFFER_BIT: 0x4000,
    COMPILE_STATUS: 0x8b81,
    FLOAT: 0x1406,
    FRAGMENT_SHADER: 0x8b30,
    LINEAR: 0x2601,
    LINK_STATUS: 0x8b82,
    MAX_TEXTURE_SIZE: 0x0d33,
    RGBA: 0x1908,
    SCISSOR_TEST: 0x0c11,
    STATIC_DRAW: 0x88e4,
    TEXTURE0: 0x84c0,
    TEXTURE_2D: 0x0de1,
    TEXTURE_MAG_FILTER: 0x2800,
    TEXTURE_MIN_FILTER: 0x2801,
    TEXTURE_WRAP_S: 0x2802,
    TEXTURE_WRAP_T: 0x2803,
    TRIANGLES: 0x0004,
    UNPACK_FLIP_Y_WEBGL: 0x9240,
    UNSIGNED_BYTE: 0x1401,
    VERTEX_SHADER: 0x8b31,
    activeTexture: vi.fn(),
    attachShader: vi.fn(),
    bindBuffer: vi.fn(),
    bindTexture: vi.fn(),
    bufferData: vi.fn(),
    clear: vi.fn(),
    clearColor: vi.fn(),
    compileShader: vi.fn(),
    createBuffer: vi.fn(() => ({})),
    createProgram: vi.fn(() => ({})),
    createShader: vi.fn(() => ({})),
    createTexture: vi.fn(() => ({})),
    deleteShader: vi.fn(),
    disable: vi.fn(),
    drawArrays: vi.fn(),
    enable: vi.fn(),
    enableVertexAttribArray: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    getParameter: vi.fn(() => 4096),
    getProgramInfoLog: vi.fn(() => ''),
    getProgramParameter: vi.fn(() => true),
    getShaderInfoLog: vi.fn(() => ''),
    getShaderParameter: vi.fn(() => true),
    getUniformLocation: vi.fn(() => ({})),
    linkProgram: vi.fn(),
    pixelStorei: vi.fn(),
    scissor: vi.fn(),
    shaderSource: vi.fn(),
    texImage2D: vi.fn(),
    texParameteri: vi.fn(),
    texSubImage2D: vi.fn(),
    uniform1f: vi.fn(),
    uniform1i: vi.fn(),
    uniform2f: vi.fn(),
    uniform4f: vi.fn(),
    useProgram: vi.fn(),
    vertexAttribPointer: vi.fn(),
    viewport: vi.fn(),
  };
}

function createVisualViewportMock() {
  const listeners = new Map<string, Set<() => void>>();
  const viewport = {
    offsetLeft: 0,
    offsetTop: 0,
    width: 390,
    height: 844,
    scale: 1,
    addEventListener(eventName: string, callback: () => void) {
      if (!listeners.has(eventName)) listeners.set(eventName, new Set());
      listeners.get(eventName)?.add(callback);
    },
    removeEventListener(eventName: string, callback: () => void) {
      listeners.get(eventName)?.delete(callback);
    },
    dispatch(eventName: string) {
      listeners.get(eventName)?.forEach((callback) => callback());
    },
  };

  Object.defineProperty(window, 'visualViewport', {
    configurable: true,
    value: viewport,
  });

  return viewport;
}

function setRect(el: Element, rect: RectLike) {
  Object.defineProperty(el, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({
      x: rect.left,
      y: rect.top,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      toJSON: () => ({}),
    }),
  });
}

function flushMicrotasks() {
  return Promise.resolve().then(() => Promise.resolve());
}

describe('liquidGL fork', () => {
  let html2canvasMock: ReturnType<typeof vi.fn>;
  let fakeGl: ReturnType<typeof createFakeGL>;

  beforeEach(() => {
    vi.useFakeTimers();
    document.head.innerHTML = '';
    document.body.innerHTML = `
      <canvas id="bgCanvas"></canvas>
      <div id="glassSnapshot"></div>
      <button id="glassButton"></button>
    `;

    fakeGl = createFakeGL();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function(type) {
      if (type === '2d') return createFake2DContext() as never;
      if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') {
        return fakeGl as never;
      }
      return null;
    });

    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    createVisualViewportMock();

    const bgCanvas = document.getElementById('bgCanvas') as HTMLCanvasElement;
    const glassButton = document.getElementById('glassButton') as HTMLButtonElement;
    bgCanvas.width = 390;
    bgCanvas.height = 844;
    bgCanvas.style.position = 'absolute';
    bgCanvas.style.zIndex = '1';
    glassButton.style.position = 'relative';
    glassButton.style.zIndex = '9999';

    const snapshot = document.getElementById('glassSnapshot') as HTMLDivElement;
    Object.defineProperty(snapshot, 'scrollWidth', {configurable: true, value: 390});
    Object.defineProperty(snapshot, 'scrollHeight', {configurable: true, value: 844});

    setRect(bgCanvas, {left: 0, top: 0, width: 390, height: 844});
    setRect(snapshot, {left: 0, top: 0, width: 390, height: 844});
    setRect(document.getElementById('glassButton') as HTMLButtonElement, {
      left: 32,
      top: 280,
      width: 318,
      height: 66,
    });

    html2canvasMock = vi.fn(async (_el, opts: {width?: number; height?: number; scale?: number}) => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((opts.width ?? 1) * (opts.scale ?? 1)));
      canvas.height = Math.max(1, Math.round((opts.height ?? 1) * (opts.scale ?? 1)));
      return canvas;
    });
    vi.stubGlobal('html2canvas', html2canvasMock);

    const testWindow = window as any;
    delete testWindow.liquidGL;
    delete testWindow.__liquidGLRenderer__;
    delete testWindow.__liquidGLDebug__;
    window.eval(liquidGLSource);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('captures initialization, snapshot lifecycle and canvas live-source registration', async () => {
    const testWindow = window as any;
    const liquidGL = testWindow.liquidGL as (options: object) => unknown;
    const bgCanvas = document.getElementById('bgCanvas') as HTMLCanvasElement;

    liquidGL({
      target: '#glassButton',
      snapshot: '#glassSnapshot',
      shadow: false,
      liveSources: [bgCanvas],
    });

    await flushMicrotasks();

    const debug = testWindow.__liquidGLDebug__ as {
      events: Array<{stage: string; details: Record<string, unknown>}>;
    };
    expect(debug.events.some((event) => event.stage === 'public:init')).toBe(true);
    expect(debug.events.some((event) => event.stage === 'snapshot:capture:start')).toBe(true);
    expect(debug.events.some((event) => event.stage === 'snapshot:capture:success')).toBe(true);
    expect(
      debug.events.some((event) =>
        event.stage === 'live-source:registered' &&
        event.details.kind === 'canvas'
      )
    ).toBe(true);

    expect(html2canvasMock).toHaveBeenCalled();
    expect(html2canvasMock.mock.calls[0]?.[1]?.scale).toBeTypeOf('number');
    expect(Number.isNaN(html2canvasMock.mock.calls[0]?.[1]?.scale)).toBe(false);
  });

  it('draws a registered canvas live source and records the first successful draw', async () => {
    const testWindow = window as any;
    const liquidGL = testWindow.liquidGL as (options: object) => unknown;
    const bgCanvas = document.getElementById('bgCanvas') as HTMLCanvasElement;

    liquidGL({
      target: '#glassButton',
      snapshot: '#glassSnapshot',
      shadow: false,
      liveSources: [bgCanvas],
    });

    await flushMicrotasks();

    const renderer = testWindow.__liquidGLRenderer__ as {render: () => void};
    renderer.render();

    const debug = testWindow.__liquidGLDebug__ as {
      events: Array<{stage: string; details: Record<string, unknown>}>;
    };
    expect(
      debug.events.some((event) =>
        event.stage === 'live-source:first-draw' &&
        event.details.kind === 'canvas'
      )
    ).toBe(true);
  });

  it('reacts to visualViewport shifts with sync logs and a debounced recapture', async () => {
    const testWindow = window as any;
    const liquidGL = testWindow.liquidGL as (options: object) => unknown;
    const bgCanvas = document.getElementById('bgCanvas') as HTMLCanvasElement;
    const visualViewport = window.visualViewport as any;

    liquidGL({
      target: '#glassButton',
      snapshot: '#glassSnapshot',
      shadow: false,
      liveSources: [bgCanvas],
    });

    await flushMicrotasks();
    const initialCaptureCount = html2canvasMock.mock.calls.length;

    visualViewport.offsetTop = 48;
    visualViewport.dispatch('scroll');
    await vi.advanceTimersByTimeAsync(300);
    await flushMicrotasks();

    const debug = testWindow.__liquidGLDebug__ as {
      events: Array<{stage: string}>;
    };
    expect(debug.events.some((event) => event.stage === 'viewport:sync')).toBe(true);
    expect(
      debug.events.some((event) => event.stage === 'viewport:recapture:scheduled')
    ).toBe(true);
    expect(html2canvasMock.mock.calls.length).toBeGreaterThan(initialCaptureCount);
  });

  it('uses floored live-source upload dimensions for iPhone-sized fractional snapshot scales', async () => {
    const testWindow = window as any;
    const liquidGL = testWindow.liquidGL as (options: object) => unknown;
    const bgCanvas = document.getElementById('bgCanvas') as HTMLCanvasElement;
    const snapshot = document.getElementById('glassSnapshot') as HTMLDivElement;

    bgCanvas.width = 375;
    bgCanvas.height = 667;
    Object.defineProperty(snapshot, 'scrollWidth', {configurable: true, value: 375});
    Object.defineProperty(snapshot, 'scrollHeight', {configurable: true, value: 667});
    setRect(bgCanvas, {left: 0, top: 0, width: 375, height: 667});
    setRect(snapshot, {left: 0, top: 0, width: 375, height: 667});

    html2canvasMock.mockImplementationOnce(async (_el, opts: {width?: number; height?: number; scale?: number}) => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor((opts.width ?? 1) * (opts.scale ?? 1)));
      canvas.height = Math.max(1, Math.floor((opts.height ?? 1) * (opts.scale ?? 1)));
      return canvas;
    });

    liquidGL({
      target: '#glassButton',
      snapshot: '#glassSnapshot',
      shadow: false,
      resolution: 1.5,
      liveSources: [bgCanvas],
    });

    await flushMicrotasks();

    const renderer = testWindow.__liquidGLRenderer__ as {render: () => void};
    renderer.render();

    const uploadCanvas = fakeGl.texSubImage2D.mock.calls.at(-1)?.[6] as HTMLCanvasElement;
    expect(uploadCanvas?.width).toBe(562);
    expect(uploadCanvas?.height).toBe(1000);

    const debug = testWindow.__liquidGLDebug__ as {
      events: Array<{stage: string; details: Record<string, unknown>}>;
    };
    expect(
      debug.events.some((event) =>
        event.stage === 'texture:sub-upload' &&
        event.details.stage === 'live-source' &&
        event.details.uploadWidth === 562 &&
        event.details.uploadHeight === 1000
      )
    ).toBe(true);
  });

  it('uploads a cropped sub-rectangle when clipping trims the live-source update region', async () => {
    const testWindow = window as any;
    const liquidGL = testWindow.liquidGL as (options: object) => unknown;
    const bgCanvas = document.getElementById('bgCanvas') as HTMLCanvasElement;

    setRect(bgCanvas, {left: -10, top: -8, width: 390, height: 844});

    liquidGL({
      target: '#glassButton',
      snapshot: '#glassSnapshot',
      shadow: false,
      resolution: 1,
      liveSources: [bgCanvas],
    });

    await flushMicrotasks();

    const renderer = testWindow.__liquidGLRenderer__ as {render: () => void};
    renderer.render();

    const uploadCanvas = fakeGl.texSubImage2D.mock.calls.at(-1)?.[6] as HTMLCanvasElement;
    expect(uploadCanvas?.width).toBe(380);
    expect(uploadCanvas?.height).toBe(836);

    const debug = testWindow.__liquidGLDebug__ as {
      events: Array<{stage: string; details: Record<string, unknown>}>;
    };
    expect(
      debug.events.some((event) =>
        event.stage === 'texture:sub-upload' &&
        event.details.stage === 'live-source' &&
        event.details.cropped === true &&
        event.details.srcX === 10 &&
        event.details.srcY === 8 &&
        event.details.updW === 380 &&
        event.details.updH === 836
      )
    ).toBe(true);
  });
});
