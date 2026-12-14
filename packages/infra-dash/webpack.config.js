const path = require('path');
const nodeExternals = require('webpack-node-externals');
const createConfig = require('../../webpack.packages.base');

module.exports = () => {
  const currentConfig = createConfig({
    libraryName: 'SSAInfraDash',
    outputPath: path.resolve(__dirname, 'dist'),
    alias: {
      '@shared': path.resolve(__dirname, './src/shared'),
      '@components': path.resolve(__dirname, './src/components'),
      '@entities': path.resolve(__dirname, './src/entities'),
      '@features': path.resolve(__dirname, './src/features'),
      'react-use/lib/usePrevious': path.resolve(
        __dirname,
        '../../node_modules/react-use/lib/usePrevious.js',
      ),
    },
    // react-error-boundary 6 is ESM-only (`"type": "module"`, no `require`
    // condition), so this CommonJS build cannot `require()` it — Jest fails
    // to load the package at all. Bundle it instead; it is a direct
    // dependency, not a peer, so nothing needs to dedupe it.
    // scripts/verify-cjs-bundle.mjs enforces this after every build.
    externals: [nodeExternals({ allowlist: [/^react-error-boundary(\/|$)/] })],
  });

  return currentConfig;
};
