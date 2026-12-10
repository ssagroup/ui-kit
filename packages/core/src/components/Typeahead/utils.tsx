import {
  TypeaheadChipColors,
  TypeaheadOptionProps,
  TypeaheadValue,
} from './types';

export const highlightInputMatch = (
  item: string | undefined,
  keyword: string,
) => {
  if (!item || !keyword) return item;
  const lowerCasedInputValue = keyword.toLowerCase();
  const hitIndex = item
    .toString()
    .toLocaleLowerCase()
    .indexOf(lowerCasedInputValue);
  if (hitIndex === -1) return item;
  const before = item.slice(0, hitIndex);
  const match = item.slice(hitIndex, hitIndex + keyword.length);
  const after = item.slice(hitIndex + keyword.length);
  return (
    <span>
      {before}
      <b>{match}</b>
      {after}
    </span>
  );
};

/**
 * Palette `chipColors="auto"` picks from: outlined Chip colours plus two theme
 * hues. Grey (`default`/`secondary`) is left out as it looks uncoloured, and
 * `error` because red reads as a problem.
 *
 * Keep this list stable: each value's colour depends on the list's length, so
 * adding an entry recolours most chips.
 */
export const TYPEAHEAD_AUTO_CHIP_COLORS: readonly string[] = [
  'primary',
  'success',
  'warning',
  'purple',
  'turquoise',
];

/** FNV-1a: a small, stable string hash; the same value always lands on the same colour. */
const hashString = (text: string) => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
};

/**
 * Resolves the chip colour for a selected value: the option's own `color`
 * first, then `chipColors`. Returns `undefined` for a plain grey chip.
 *
 * @param value - The selected value.
 * @param option - The value's option props, if it is in the list.
 * @param chipColors - The Typeahead's `chipColors` prop.
 *
 * @example
 * ```ts
 * getTypeaheadChipColor('qa', { value: 'qa', color: 'error' }, 'auto'); // 'error'
 * getTypeaheadChipColor('qa', undefined, ['purple']); // 'purple'
 * getTypeaheadChipColor('qa', undefined, undefined); // undefined (grey chip)
 * ```
 */
export const getTypeaheadChipColor = (
  value: TypeaheadValue,
  option: TypeaheadOptionProps | undefined,
  chipColors: TypeaheadChipColors | undefined,
): string | undefined => {
  if (option?.color !== undefined) return String(option.color);
  if (!chipColors) return undefined;
  if (typeof chipColors === 'function') {
    const label = option?.label;
    return chipColors(value, label === undefined ? undefined : String(label));
  }
  const palette =
    chipColors === 'auto' ? TYPEAHEAD_AUTO_CHIP_COLORS : chipColors;
  if (!palette.length) return undefined;
  return palette[hashString(String(value)) % palette.length];
};
