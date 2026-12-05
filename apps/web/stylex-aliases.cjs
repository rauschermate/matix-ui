/**
 * StyleX import aliases and module resolution shared by BOTH compile passes —
 * the PostCSS plugin (extracts the CSS) and the webpack babel-loader (compiles
 * the JS). The library build (tooling/build/stylex.ts) uses the same module.
 *
 * The passes must resolve `@matixui/tokens/*.stylex` identically or their
 * outputs disagree: class hashes derive from resolved values, and
 * `defineConsts` can only inline a value the pass managed to resolve.
 */
module.exports = require('../../tooling/build/stylex-resolution.cjs');
