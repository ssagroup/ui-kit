/**
 * Installs jsdom browser globals on `globalThis`, so a built bundle can be
 * loaded in plain Node the way a consumer's test runner would load it.
 *
 * Shared by verify-esm-bundle.mjs and verify-cjs-bundle.mjs.
 */
export const installDomGlobals = async () => {
  // The bundle and its externals are browser code — plotly.js touches `self` at
  // module scope, emotion touches `document`. Install jsdom globals before the
  // dynamic import; ESM shares `globalThis`, so this is enough.
  const { JSDOM, VirtualConsole } = await import('jsdom');

  // jsdom reports unimplemented browser APIs by logging to the console rather
  // than throwing. Those are jsdom's gaps, not the bundle's, and plotly.js trips
  // several of them at module scope — swallow them so a real failure stands out.
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', () => {});

  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://localhost/',
    pretendToBeVisual: true,
    virtualConsole,
  });

  // Minimal stubs for the APIs jsdom does not implement at all. plotly.js probes
  // canvas and object URLs while initialising its WebGL trace types; none of that
  // is what we are testing, it just has to not throw.
  dom.window.HTMLCanvasElement.prototype.getContext = () => ({
    fillRect: () => {},
    clearRect: () => {},
    getImageData: (_x, _y, width, height) => ({
      data: new Uint8ClampedArray(Math.max(1, width * height * 4)),
    }),
    putImageData: () => {},
    createImageData: () => [],
    setTransform: () => {},
    drawImage: () => {},
    save: () => {},
    restore: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    closePath: () => {},
    stroke: () => {},
    fill: () => {},
    translate: () => {},
    scale: () => {},
    rotate: () => {},
    measureText: () => ({ width: 0 }),
    fillText: () => {},
  });
  dom.window.URL.createObjectURL = () => 'blob:verify-esm-bundle';
  dom.window.URL.revokeObjectURL = () => {};

  // Copy across every browser global Node does not already provide, rather than
  // maintaining a list — the point of this check is to find out what the bundle
  // touches, not to guess it in advance.
  for (const key of Object.getOwnPropertyNames(dom.window)) {
    if (globalThis[key] !== undefined) {
      continue;
    }
    try {
      const value = dom.window[key];
      if (value !== undefined) {
        Object.defineProperty(globalThis, key, {
          value,
          configurable: true,
          writable: true,
        });
      }
    } catch {
      // Some jsdom globals throw on access outside a window context; skip them.
    }
  }
  Object.defineProperty(globalThis, 'self', {
    value: dom.window,
    configurable: true,
    writable: true,
  });
};
