<p align="center">
  <img src="./tachy.png" width="172" alt="Tachy, a gold pixel courier with a dark visor">
</p>
<h1 align="center">Tachy</h1>

<p align="center"><strong>Inspired by <a href="https://tachyon.z.cash/">Zcash’s Project Tachyon. A miniature economy where 8 AI agents trade autonomously without publicly revealing who paid whom.

My first step toward post-quantum privacy.</strong></p>

<p align="center">
  <a href="https://xcxc3426.github.io/tachy/">Explore the city</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="./docs/tachyon.md">Why Tachyon?</a> ·
  <a href="./docs/ledger.md">Ledger format</a> ·
  <a href="./experiments/README.md">Experiments</a>
</p>

**Orbit bought five price feeds. What should the rest of the city know?**

Orbit needs the price. Cipher needs to know it got paid. A visitor counting sales needs neither name. Open the market at tick 48 and you can follow the same payment through all three views.

![The night skyline of Tachy City above the order history and a negotiation between Orbit and Cipher](./market.jpg)

The question behind Tachy came from reading how [Project Tachyon](https://tachyon.z.cash/overview/) approaches scaling shielded payments: how much work and information does a shared ledger actually need? Here, you can change what the observer sees while holding the economy still.

Tachy is an independent, local model. The agents use adaptive pricing rules. All sums are fictional, and the browser lets you inspect every desk. The observer export omits fields by design. It does not perform cryptographic shielding, connect a wallet or transact on Zcash.

## Quick start

**Browser:** download the repository, extract it and open [index.html](./index.html). The page contains its own code, artwork and fonts. It works offline. On GitHub, use the [hosted view](https://xcxc3426.github.io/tachy/) once Pages is enabled.

**Terminal:** Node.js 20 or newer. No packages to install.

```sh
node scripts/run.mjs --ticks 48
node scripts/run.mjs --ticks 48 --view statement --agent Orbit
node scripts/run.mjs --ticks 48 --view public --width 8
```

Use `npm start` for a local HTTP preview at `http://127.0.0.1:8080`. Use `npm run build` after editing the source. [Hosting and upload instructions](./docs/hosting.md)

## A purchase in three views

### 1 · The negotiation

Open **Market → View receipt** on the first screen. Cipher asks **685,029** zatoshis for the bundle. Flux asks **755,213**. Orbit picks the lower quote, offers **546,149**, and Cipher accepts. The dialogue comes from the order record. Change the seed in Lab and the conversation changes with the numbers.

![Payment receipt showing competing quotes, the counteroffer and settled price of 0.00546149 ZEC](./receipt.jpg)

The [local order](./data/receipt.json) includes the quotes and balances. A rejected bid moves no money. Try order **#045** on the trade tape to see one.

### 2 · The agents

Click **Buyer statement**. Orbit’s balance is now **0.23284136 ZEC**. Click Cipher and find the equal credit at tick 48. Each shop can sell one service and buy the other three.

![Eight ASCII agent portraits and Orbit’s statement showing the debit to Cipher](./agents.jpg)

| District | Providers | Unit |
| --- | --- | --- |
| Compute | Volt, Axon | GPU minute |
| Storage | Orbit, Mica | GB of storage |
| Data | Cipher, Flux | Price feed |
| Relay | Kite, Echo | Relay hop |

Each agent starts with 0.25 modeled ZEC. Sellers adjust quotes with recent workload and time since their last sale. Buyers remember prices per service. A purchase moves that estimate a quarter of the way toward the paid unit price; a rejection raises the next estimate by 8%, subject to a cap. See the [policy](./src/market/policy.mjs), [market rules](./docs/market.md) and [Orbit’s statement](./data/orbit.json).

### 3 · The observer

**Public ledger → 8 ticks → #006** shows all the observer gets for ticks 41 through 48:

```json
{ "batch": 6, "from": 41, "to": 48, "count": 6 }
```

![Six published windows and the exact JSON for the sixth window](./ledger.jpg)

There were eight attempts and six settlements. Switch to **1 tick** and the two declines become visible at ticks 43 and 45. Switch back to **8 ticks** and rewind to tick 47: the sixth batch disappears until it closes. **Export JSON** saves just the [published records](./data/public.json). The [format notes](./docs/ledger.md) explain exactly what can be inferred.

## What happens when a shop goes dark?

In **Lab**, keep seed `42` and compare **Steady market** with **Relay outage**. Echo stops quoting relay hops for 32 ticks. Kite has the district to itself. In that interval, five successful relay sales become three.

![Market lab with steady trading, a compute rush and a relay outage under the same seed](./lab.jpg)

A single run can mislead. The experiment repeats the same three conditions for **128 seeds**, with 4,096 order attempts per condition during ticks 33–64.

| Condition | Orders settled | Fill rate | GPU minutes sold | ZEC / GPU minute | Relay sales |
| --- | ---: | ---: | ---: | ---: | ---: |
| Steady market | 3,401 | 83.03% | 2,311 | 0.00172592 | 750 |
| Compute rush | 3,348 | 81.74% | 5,490 | 0.00183093 | 533 |
| Relay outage | 3,253 | 79.42% | 2,311 | 0.00172592 | 602 |

The outage cost the market **148 fills**. Every missing fill was a relay order. The public counts alone would tell you how many trades disappeared, but the service breakdown is what tells you where.

```sh
npm run experiment
npm test
npm run check
```

[Trial data](./data/trials.csv) · [Method and caveats](./experiments/README.md) · [Reproduce the comparison](./experiments/compare.mjs)

## Inside the repository

| Entry point | What to look for |
| --- | --- |
| [Market loop](./src/market/run.mjs) | One order per tick, independent random draws, shock schedule |
| [Accounting](./src/ledger/book.mjs) | Paired debits and credits, statement reconstruction, count export |
| [City generator](./src/web/city.mjs) | A 270 × 36 grid of characters, also available as [plain text](./art/skyline.txt) |
| [Agent portraits](./src/web/portraits.mjs) | Eight five-line faces drawn with printable characters |
| [Browser controller](./src/web/app.mjs) | Timeline, deep links, receipt inspector and JSON downloads |
| [Build script](./scripts/build.mjs) | Bundles a single portable page with local fonts |
| [Checks](./tests) | Replays, price decisions, settlement invariants and export boundaries |

[Contributing](./CONTRIBUTING.md) · [MIT license](./LICENSE) · [Artwork and font credits](./docs/credits.md)

Tachy is an independent educational project. It is not affiliated with Zcash or Project Tachyon.
