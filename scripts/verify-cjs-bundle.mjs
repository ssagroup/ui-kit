#!/usr/bin/env node
/**
 * Loads a package's built `dist/index.js` the way Jest would — through
 * CommonJS `require()`, with no ability to load ES modules — and fails the
 * build if it cannot.
 *
 * Why this exists: the CommonJS build is the one Jest consumers load, and it
 * `require()`s every external. When an external is ESM-only (`"type":
 * "module"`, no `require` condition), the kit cannot be imported in a test at
 * all:
 *
 *   SyntaxError: Cannot use import statement outside a module   (Jest 29)
 *   Must use import to load ES Module                            (Jest 30)
 *
 * Nothing in this repo noticed — Node 22.12+ can `require()` ES modules, and
 * our own Jest runs against `src`, not `dist` — so @tanstack/react-table 9
 * shipped that way from 3.27.0 until consumers hit it.
 *
 * Two checks, in order:
 *
 *   1. Static — every external must resolve to CommonJS under both of Jest's
 *      condition sets (`jsdom` adds "browser", `node` adds "node"). This is
 *      the check with the actionable error message: it names the package.
 *   2. Runtime — actually `require()` the bundle under jsdom globals, with
 *      Node's own `require(esm)` support switched off, so it fails the same
 *      way Jest would. The backstop for anything the static check misses.
 *
 * Only the bundle's own externals are checked statically. A transitive
 * dependency of an external (for example nanoid under @rjsf/core) is that
 * package's business, and a consumer fixes it in their Jest config.
 *
 * Run from a package directory: `node ../../scripts/verify-cjs-bundle.mjs`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import Module, { builtinModules, createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { installDomGlobals } from './install-dom-globals.mjs';

// Node 22.12+ loads ES modules through `require()` by default, which would
// let an ESM-only external pass here and still break under Jest. Re-run with
// that switched off; on older Node the feature does not exist to begin with.
if (process.features.require_module) {
  const { status } = spawnSync(
    process.execPath,
    [
      '--no-experimental-require-module',
      fileURLToPath(import.meta.url),
      ...process.argv.slice(2),
    ],
    { stdio: 'inherit' },
  );
  process.exit(status ?? 1);
}

const cwd = process.cwd();
const label = basename(cwd);
const bundlePath = resolve(cwd, 'dist/index.js');

const errors = [];

if (!existsSync(bundlePath)) {
  console.error(
    `verify-cjs-bundle(${label}): dist/index.js not found — build first`,
  );
  process.exit(1);
}

/* ------------------------------------------------------------------ *
 * 1. Static: does every external resolve to CommonJS under Jest?
 * ------------------------------------------------------------------ */

// jest-environment-jsdom and jest-environment-node respectively, plus the
// "require" and "default" conditions Jest always adds for `require()`.
const JEST_CONDITION_SETS = {
  jsdom: ['require', 'default', 'browser'],
  node: ['require', 'default', 'node'],
};

const ASSET = /\.(css|scss|sass|less|svg|png|jpe?g|gif|woff2?)$/;

const source = readFileSync(bundlePath, 'utf8');
const specifiers = [
  ...new Set([...source.matchAll(/\brequire\("([^"]+)"\)/g)].map((m) => m[1])),
]
  .filter(
    (specifier) =>
      !specifier.startsWith('.') &&
      !specifier.startsWith('node:') &&
      !builtinModules.includes(specifier) &&
      // Asset specifiers are a consumer's moduleNameMapper concern.
      !ASSET.test(specifier),
  )
  .sort();

/** Splits `@scope/pkg/deep/path` into its package name and `./deep/path`. */
const splitSpecifier = (specifier) => {
  const segments = specifier.split('/');
  const name = specifier.startsWith('@')
    ? segments.slice(0, 2).join('/')
    : segments[0];
  const subpath = specifier.slice(name.length);
  return { name, subpath: subpath ? `.${subpath}` : '.' };
};

/** Walks up `node_modules` directories the way `require()` does. */
const findPackageRoot = (name, fromDir) => {
  for (let dir = fromDir; ; dir = dirname(dir)) {
    const candidate = join(dir, 'node_modules', name);
    if (existsSync(join(candidate, 'package.json'))) {
      return realpathSync(candidate);
    }
    if (dir === dirname(dir)) {
      return null;
    }
  }
};

/** Picks a target out of an `exports` value for the given conditions. */
const resolveConditions = (node, conditions) => {
  if (typeof node === 'string' || node === null) {
    return node;
  }
  if (Array.isArray(node)) {
    for (const entry of node) {
      const target = resolveConditions(entry, conditions);
      if (target) {
        return target;
      }
    }
    return null;
  }
  for (const [condition, value] of Object.entries(node)) {
    if (condition === 'default' || conditions.includes(condition)) {
      const target = resolveConditions(value, conditions);
      if (target !== undefined) {
        return target;
      }
    }
  }
  return undefined;
};

/** Finds the `exports` entry for a subpath, including `./*` patterns. */
const selectSubpath = (exportsField, subpath) => {
  const isSubpathMap =
    exportsField &&
    typeof exportsField === 'object' &&
    !Array.isArray(exportsField) &&
    Object.keys(exportsField).every((key) => key.startsWith('.'));
  const map = isSubpathMap ? exportsField : { '.': exportsField };

  if (subpath in map) {
    return { entry: map[subpath], star: null };
  }
  const pattern = Object.keys(map)
    .filter((key) => key.includes('*'))
    .map((key) => ({
      key,
      prefix: key.split('*')[0],
      suffix: key.split('*')[1],
    }))
    .filter(
      ({ prefix, suffix }) =>
        subpath.startsWith(prefix) && subpath.endsWith(suffix),
    )
    .sort((a, b) => b.prefix.length - a.prefix.length)[0];

  return pattern
    ? {
        entry: map[pattern.key],
        star: subpath.slice(
          pattern.prefix.length,
          subpath.length - pattern.suffix.length,
        ),
      }
    : null;
};

/** Is this file ESM to Node's loader (and therefore to Jest)? */
const isEsmFile = (file) => {
  if (file.endsWith('.mjs')) {
    return true;
  }
  if (file.endsWith('.cjs')) {
    return false;
  }
  for (let dir = dirname(file); dir !== dirname(dir); dir = dirname(dir)) {
    const pkgPath = join(dir, 'package.json');
    if (existsSync(pkgPath)) {
      return JSON.parse(readFileSync(pkgPath, 'utf8')).type === 'module';
    }
  }
  return false;
};

/**
 * Resolves a specifier the way Jest's `require()` would under one condition
 * set. Returns `{ file }` or `{ problem }`.
 */
const resolveForJest = (specifier, conditions) => {
  const { name, subpath } = splitSpecifier(specifier);
  const root = findPackageRoot(name, cwd);
  if (!root) {
    return { problem: 'is not installed' };
  }
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

  if (pkg.exports === undefined) {
    // Legacy resolution: main for the root, a plain file path otherwise.
    // Jest ignores the `module` field, so a package that ships ESM only
    // through it is CommonJS as far as this check is concerned.
    const request =
      subpath === '.' ? (pkg.main ?? 'index.js') : subpath.slice(2);
    try {
      return {
        file: createRequire(join(root, 'noop.js')).resolve(`./${request}`),
      };
    } catch {
      return { problem: `"${request}" does not resolve` };
    }
  }

  const selected = selectSubpath(pkg.exports, subpath);
  const target = selected && resolveConditions(selected.entry, conditions);
  if (!target) {
    return {
      problem: `its exports map has no entry for "${subpath}" under the conditions [${conditions.join(', ')}]`,
    };
  }
  const file = join(
    root,
    selected.star === null ? target : target.replaceAll('*', selected.star),
  );
  return existsSync(file)
    ? { file }
    : { problem: `exports point at a missing file (${target})` };
};

for (const specifier of specifiers) {
  const failures = Object.entries(JEST_CONDITION_SETS)
    .map(([environment, conditions]) => {
      const { file, problem } = resolveForJest(specifier, conditions);
      if (problem) {
        return `${environment}: ${problem}`;
      }
      return isEsmFile(file)
        ? `${environment}: resolves to an ES module (${basename(file)})`
        : null;
    })
    .filter(Boolean);

  if (failures.length) {
    errors.push(
      `"${specifier}" cannot be require()d under Jest — ${failures.join('; ')}. ` +
        `Jest fails to load the whole package because of it. If it is a ` +
        `dependency, bundle it into the CommonJS build (see ` +
        `cjsOnlyExternalsAllowlist in packages/core/webpack.config.js); if it ` +
        `is a peer, it has to publish CommonJS.`,
    );
  }
}

/* ------------------------------------------------------------------ *
 * 2. Runtime: does it actually load through require()?
 * ------------------------------------------------------------------ */

await installDomGlobals();

// Asset requires (infra-dash's react-grid-layout CSS) are stubbed, as a
// consumer's Jest moduleNameMapper would — consistent with the static check.
for (const extension of ['.css', '.scss', '.sass', '.less']) {
  Module._extensions[extension] = () => {};
}

const warnings = [];
let exportsObject;
try {
  exportsObject = createRequire(bundlePath)(bundlePath);
} catch (error) {
  // "require() of ES Module <esm> from <requirer> not supported."
  const requirer =
    error.code === 'ERR_REQUIRE_ESM' &&
    error.message.match(/ from (\S+?) not supported/)?.[1];

  if (requirer && realpathSync(requirer) !== realpathSync(bundlePath)) {
    // An external's own CommonJS build requires an ESM-only package — e.g.
    // @grafana/data's CJS requiring d3-interpolate. The static check above
    // has already cleared our own externals, so this is the external's bug;
    // consumers work around it in their Jest config (transformIgnorePatterns).
    warnings.push(
      `a dependency of an external cannot be require()d under Jest, so ` +
        `consumers need a Jest workaround for it: ${error.message.split('\n')[0]}`,
    );
  } else {
    errors.push(
      `the bundle does not load through require() with require(esm) ` +
        `disabled, as under Jest: ${error.message}`,
    );
  }
}

/* ------------------------------------------------------------------ */

for (const warning of warnings) {
  console.warn(`verify-cjs-bundle(${label}): warning: ${warning}`);
}

if (errors.length) {
  for (const error of errors) {
    console.error(`verify-cjs-bundle(${label}): error: ${error}`);
  }
  process.exit(1);
}

console.log(
  exportsObject
    ? `verify-cjs-bundle(${label}): ok — ${specifiers.length} externals, ` +
        `${Object.keys(exportsObject).length} exports load through require()`
    : `verify-cjs-bundle(${label}): ok — ${specifiers.length} externals ` +
        `resolve to CommonJS (runtime load blocked by a dependency, see warning)`,
);
process.exit(0);
