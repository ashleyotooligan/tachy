# Working on Tachy

Use Node.js 20+ from the repository root. No install step is needed. The market and ledger modules use normal ES module imports. The files under `src/web` share one browser scope in the order listed by [the build script](scripts/build.mjs). That script inlines the fonts, mark, CSS and JavaScript. Keep module imports on one line and avoid colliding top-level names.

1. Reproduce the change with a seed, scenario and tick. Use `node scripts/run.mjs --help` to inspect the available reports.
2. Change the source files. Keep money in integer zatoshis at settlement and keep new participant details out of the public record.
3. If behavior changed intentionally, regenerate the examples with `node scripts/examples.mjs --write` and the trials with `node experiments/compare.mjs --write`. Review the differences and update the README figures.
4. Run `npm run build` and `npm test`. Open the regenerated page with `npm start` or directly in a browser. Try a declined bid, a buyer receipt, an open window and an outage.
5. Check `npm run check`, `node scripts/examples.mjs` and `node experiments/compare.mjs --check` before submitting.

For display changes, capture the same seed and tick noted in [credits](docs/credits.md). If a data contract changes, version the format and document which readers are affected.
