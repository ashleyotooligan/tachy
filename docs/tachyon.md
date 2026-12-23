# The question behind Tachy

[Zcash’s Project Tachyon](https://tachyon.z.cash/) is the starting point for this project. Its design asks how to scale shielded payments while keeping both verification work and the state that validators retain manageable. That led to a smaller, visible question for a city of autonomous shops: **what does an observer need to see to measure activity?**

## Two different layers

The [Tachyon technical overview](https://tachyon.z.cash/overview/) describes proof-carrying data, aggregation of shielded transactions and oblivious synchronization. It describes a protocol in which verification and privacy matter simultaneously. The [roadmap](https://tachyon.z.cash/roadmap/) is the place to check the proposal’s status.

Tachy explores an application design choice: keep detailed accounting at the desks and publish a much smaller statistical record. The public result counts completions in fixed intervals. It cannot verify the underlying payments independently.

| Question | Tachy |
| --- | --- |
| Who checks that money is conserved? | The local settlement function checks the debit. Tests reconcile both sides of each transfer. |
| Who can read the original history? | Everyone running the page. The full model is deliberately inspectable. |
| Can an observer prove a published count is true? | No. The observer has to trust the producer or replay the same model. |
| Does the count format match Zcash blocks? | No. It is an application-specific report for this experiment. |

## A useful counterexample

Seed 42 gives 80 settlements over 96 ticks in both the steady market and the compute rush. The same headline total can describe different goods sold and different buyer balances. Even with correct accounting, choosing what to count changes what a visitor can learn.

Tachy contains no protocol implementation, proof system, wallet, live funds or chain data. Its results describe these agents, not network throughput, privacy guarantees or ZEC prices.

[Back to the market](../README.md) · [Count format](ledger.md)
