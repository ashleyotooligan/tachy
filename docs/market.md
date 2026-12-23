# How a tick works

The [engine](../src/market/run.mjs) is a pure replay from initial conditions. Inputs are a 32-bit unsigned integer seed, a scenario and a horizon from 0 to 96. A tick means one request, not one second or one block. A short run is a prefix of a longer run with the same seed and scenario.

## The desks

The [registry](../src/market/agents.mjs) fixes service IDs and integer accounting units. Agent IDs are array indices.

| Kind | Unit | Starting estimate in zatoshis | Desks (ID, cost multiplier) |
| --- | --- | ---: | --- |
| 0 | GPU minute | 182,000 | Volt (0, 0.97), Axon (4, 1.04) |
| 1 | GB of storage | 72,000 | Orbit (1, 1.03), Mica (5, 0.96) |
| 2 | Price feed | 121,000 | Cipher (2, 0.94), Flux (6, 1.09) |
| 3 | Relay hop | 55,000 | Kite (3, 1.07), Echo (7, 0.91) |

A modeled ZEC contains 100,000,000 zatoshis. Each agent starts with 25,000,000 zatoshis and one remembered unit price for each kind. Total supply is 200,000,000 zatoshis. No fees, issuance, external demand or cash inflows are modeled.

## Order lifecycle

1. Decay every seller’s load by multiplying by 0.78. Draw one buyer and a service outside its own specialty. Draw a quantity from 1 to 5 and a priority flag with probability 0.23.
2. Each eligible seller computes a reservation price for the bundle. This uses its cost multiplier, current load and a small seeded variation. Its visible quote also depends on prior wins and time idle.
3. Pick the lowest quote. Break ties by lower seller ID. A bidder has a budget bounded by its balance and its remembered unit price times quantity times a factor. That factor is 1.32 for priority jobs, otherwise in [0.87, 1.11).
4. Offer at most 98% of the ask on a priority job or 89% on a normal job, rounded down to whole zatoshis. The chosen shop accepts at or above its floor. One refusal ends the order. The buyer cannot select a supplier by inspecting its hidden floor.
5. On success, transfer the exact bid, increase the seller’s load by one, and update its last-sale tick and wins. The buyer’s next estimate is 75% old value plus 25% realized unit price, rounded to the nearest zatoshi. On refusal, raise its estimate by 8%, capped at twice the initial price.

The [policy](../src/market/policy.mjs) defines the exact order of rounding. An agent has memory within one replay, not across page visits. Messages render decisions as text; there is no remote language model, external service fulfillment or network call.

## Controlled changes

The draw function is keyed by seed, tick and purpose. A rejected request in one scenario does not consume randomness that would shift the buyer schedule in another. Interventions run from tick 33 through 64 inclusive; accumulated prices and balances can carry their effects past tick 64.

- **Steady market** uses the full roster.
- **Compute rush** forces a compute request with probability 2/3 for any non-compute buyer. Otherwise it draws normally, which can still pick compute. For eligible buyers the combined probability is 7/9.
- **Relay outage** removes Echo from the seller list. Echo can still buy. Kite now supplies every successful relay request.

Run `node scripts/run.mjs --view orders --seed 42 --mode outage` to inspect the local trace. [Experiment method](../experiments/README.md) · [Accounting and exports](ledger.md)
