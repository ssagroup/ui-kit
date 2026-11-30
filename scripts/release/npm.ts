import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';

import semver from 'semver';
import { $, chalk } from 'zx';

// npm trusted publishing (OIDC) needs at least this npm CLI version.
// `pnpm publish` packs the tarball and hands it to `npm publish`, so this is
// the npm on PATH, not pnpm.
const MIN_OIDC_NPM_VERSION = '11.5.1';

// GitHub sets these only when the workflow has `id-token: write`.
const isOidcAvailable = () =>
  Boolean(
    process.env.ACTIONS_ID_TOKEN_REQUEST_URL &&
    process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN,
  );

const npmSupportsOidc = async () => {
  const version = (await $`npm --version`).stdout.trim();
  return { version, supported: semver.gte(version, MIN_OIDC_NPM_VERSION) };
};

export async function setAccessToken(npmAccessToken?: string) {
  const token = npmAccessToken ?? process.env.NPM_TOKEN;

  if (isOidcAvailable()) {
    const { version, supported } = await npmSupportsOidc();
    if (!supported && !token) {
      console.error(
        chalk.red(
          `❌ npm ${version} can't use trusted publishing (needs >= ${MIN_OIDC_NPM_VERSION}) and no NPM access token was provided`,
        ),
      );
      process.exit(1);
    }
    if (supported) {
      console.info(
        chalk.blue(
          `🔐 Publishing via npm trusted publishing (OIDC)${token ? ', NPM access token kept as fallback' : ''}`,
        ),
      );
    } else {
      console.warn(
        chalk.yellow(
          `🚧 npm ${version} can't use trusted publishing (needs >= ${MIN_OIDC_NPM_VERSION}), falling back to the NPM access token`,
        ),
      );
    }
  }

  if (token) {
    await $`pnpm config set '//registry.npmjs.org/:_authToken' ${token}`;
    return;
  }

  if (isOidcAvailable() || existsSync(resolve('.npmrc'))) {
    return;
  }

  console.error(
    chalk.red(
      '❌ NPM access token is required. Please provide it via --npm-access-token or NPM_TOKEN environment variable or create a .npmrc file with the token',
    ),
  );
  process.exit(1);
}

export async function promptForOTP() {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let otp: string | undefined;

  while (!otp) {
    otp = await rl.question('NPM 2FA auth code: ');
  }

  rl.close();
  return otp;
}
