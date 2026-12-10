import { darkenColor, ensureContrast, getReadableColor } from './colorUtils';

const WHITE = 'rgba(255, 255, 255, 1)';
const DARK = 'rgba(43, 45, 49, 1)';

describe('colorUtils', () => {
  describe('getReadableColor', () => {
    it.each([
      ['rgb(0, 0, 0)', WHITE],
      ['rgba(255, 255, 255, 0.5)', DARK],
      ['#000000', WHITE],
      ['000000', WHITE],
      ['#000', WHITE],
      ['#123', WHITE],
      ['#fff', DARK],
      ['#000f', WHITE],
      ['#ffffff80', DARK],
      ['#10203080', WHITE],
      ['  #000  ', WHITE],
    ])('reads %s', (color, expected) => {
      expect(getReadableColor(color)).toBe(expected);
    });

    it('falls back to dark text for colours it cannot read', () => {
      // jsdom has no canvas, so names and hsl() are unreadable here.
      expect(getReadableColor('var(--brand)')).toBe(DARK);
      expect(getReadableColor('black')).toBe(DARK);
    });
  });

  describe('darkenColor', () => {
    it('expands short hex before darkening', () => {
      expect(darkenColor('#fff', 0.5)).toBe('rgb(128, 128, 128)');
    });

    it('returns colours it cannot read unchanged', () => {
      expect(darkenColor('var(--brand)')).toBe('var(--brand)');
    });
  });

  describe('in a browser', () => {
    const NAMED: Record<string, string> = {
      black: '#000000',
      navy: '#000080',
      'hsl(0 0% 100%)': '#ffffff',
    };

    let utils: typeof import('./colorUtils');
    const userAgent = jest.spyOn(navigator, 'userAgent', 'get');
    const getContext = jest.spyOn(HTMLCanvasElement.prototype, 'getContext');

    beforeAll(() => {
      userAgent.mockReturnValue('Mozilla/5.0 Chrome/140');
      // A canvas that, like a browser, ignores colours it doesn't know.
      getContext.mockImplementation(() => {
        let fillStyle = '#000000';
        return {
          get fillStyle() {
            return fillStyle;
          },
          set fillStyle(value: string) {
            if (value.startsWith('#')) fillStyle = value;
            else if (value in NAMED) fillStyle = NAMED[value];
          },
        } as unknown as CanvasRenderingContext2D;
      });
      jest.isolateModules(() => {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        utils = require('./colorUtils');
      });
    });

    afterAll(() => {
      userAgent.mockRestore();
      getContext.mockRestore();
    });

    it('reads named and hsl() colours through the canvas', () => {
      expect(utils.getReadableColor('black')).toBe(WHITE);
      expect(utils.getReadableColor('navy')).toBe(WHITE);
      expect(utils.getReadableColor('hsl(0 0% 100%)')).toBe(DARK);
    });

    it('rejects colours the canvas ignores', () => {
      expect(utils.getReadableColor('not-a-colour')).toBe(DARK);
      expect(utils.darkenColor('var(--brand)')).toBe('var(--brand)');
    });
  });

  describe('ensureContrast', () => {
    it('keeps a colour that already reaches 4.5:1 on white', () => {
      expect(ensureContrast('rgb(14, 75, 193)')).toBe('rgb(14, 75, 193)');
    });

    it('darkens a light colour until it is readable, keeping its hue', () => {
      const result = ensureContrast('#41bbbb');
      expect(result).not.toBe('#41bbbb');
      // Teal: green and blue still equal and above red.
      const [r, g, b] = result.match(/\d+/g)!.map(Number);
      expect(g).toBe(b);
      expect(g).toBeGreaterThan(r);
      expect(getReadableColor(result)).toBe(WHITE);
    });

    it('returns colours it cannot read unchanged', () => {
      expect(ensureContrast('var(--brand)')).toBe('var(--brand)');
    });
  });
});
