# Take one shop offline

What changes when only one relay seller remains? The experiment compares each generated day with two alternatives. The UI shows one seed at a time; the command line pools 128 seeds.

```sh
npm run experiment
node experiments/compare.mjs --check
```

The first command prints results. The second also compares the regenerated CSV against the committed [trial rows](../data/trials.csv). To intentionally refresh them after changing the [market policy](../src/market/policy.mjs), run `node experiments/compare.mjs --write`.

## Design

- Seeds 1–128. For each seed run `normal`, `surge` and `outage` for 96 ticks. All three are identical through tick 32.
- Measure ticks 33–64, inclusive. There are 32 order attempts per seed per condition. Compare conditions on the same seeds. The final 32 ticks feed the full-day metric only.
- Each row records `seed`, `mode`, `fullFills`, `windowFills`, `gpuUnits`, `gpuZats` and `relaySales`. The last three fields include only completed trades during the intervention.
- Compute fill rate as the sum of window fills divided by 4,096. Divide total GPU spending by total sold minutes and by 100,000,000 for the unit price in modeled ZEC. An unweighted average of the per-run prices would answer a different question.

## Read the result

Across these seeds, the outage lowers successful relay orders from 750 to 602. A seller can still accept an order that the two-seller market declined: the buyer selects the lowest **ask**, and that shop can have a higher **floor**. Its refusal ends the request. Inspect paired runs to distinguish a lost order from a newly completed one.

In the compute rush, GPU minutes sold rise from 2,311 to 5,490. This scenario deliberately changes demand composition. Its relay count falls even though both suppliers remain available. Reduced sales alone do not identify a supply outage.

These are properties of the [chosen rules](../docs/market.md) and seed range. There is no calibration to a real service market or blockchain. Source: [compare.mjs](compare.mjs).
