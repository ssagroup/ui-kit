import { simpleGit, ResetMode } from 'simple-git';
import { chalk } from 'zx';

const git = simpleGit();

export async function ensureCleanWorkingDirectory() {
  const status = await git.status();
  if (status.files.length > 0) {
    console.error(
      chalk.red(
        '❌ Working directory is not clean, please commit or stash your changes.',
      ),
    );
    process.exit(1);
  }
}

// `pnpm publish` used to enforce this through its git checks, but publishing
// now happens before the release commit, so those checks are skipped.
export const ensureReleaseBranch = async (branch = 'main') => {
  const current = (await git.revparse(['--abbrev-ref', 'HEAD'])).trim();
  if (current !== branch) {
    console.error(
      chalk.red(
        `❌ Releases must run from "${branch}", current branch is "${current}".`,
      ),
    );
    process.exit(1);
  }
};

export async function commitRelease(message: string) {
  await git.add('.');
  await git.commit(message);
  // Packages are already on npm at this point, so pick up anything pushed
  // to the branch during the build/publish instead of failing the push.
  await git.raw(['pull', '--rebase']);
  await git.push();
}

export async function resetWorkingDirectory() {
  console.info(chalk.yellow('🚧 Resetting changes in the working directory'));
  await git.reset(ResetMode.HARD);
}

export async function getCurrentRevision() {
  return await git.revparse(['--short', 'HEAD']);
}

export async function getLastCommitDate() {
  const lastCommitDate = (
    await git.show(['--no-patch', '--format=%as', 'HEAD'])
  ).trim();
  return lastCommitDate;
}
