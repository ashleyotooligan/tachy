# From a receipt to a count

The [accounting module](../src/ledger/book.mjs) produces two reports from one chronological list of orders. The statements and the observer export are independent views. Neither is used as input to the other.

## Local history

A [complete event](../data/receipt.json) includes a one-based tick, buyer ID, selected seller ID, service kind, quantity, urgency, competing quotes, selected ask, bid, settled total, outcome and the balances after processing the request. IDs are defined in the [desk registry](market.md). Prices are for the whole order, in integer zatoshis.

A settled order produces two statement entries. A decline appears in the trade tape but never in a statement. For example, Orbit had 23,830,285 zatoshis going into tick 48. Subtracting 546,149 leaves 23,284,136. Cipher receives exactly 546,149. The city still has 200,000,000.

## Public format: `tachy-counts/v1`

| Field | Contract |
| --- | --- |
| `format` | Literal version string |
| `ticksPerBatch` | Positive width from 1, 4, 8 or 16 |
| `batches` | Array of closed windows, oldest first |
| `batch` | One-based window number |
| `from`, `to` | Inclusive tick bounds, with the first window starting at 1 |
| `count` | Settled requests in the window, including zero if none settled |

The exporter builds each object from an explicit list of fields. It expects exactly one event per tick, ordered from tick 1 with no gaps. Do not feed it a filtered service list. An input of 47 events at width 8 yields five complete windows. The next event releases a sixth window with count 6 in the [example](../data/public.json).

```sh
node scripts/run.mjs --view public --ticks 47 --width 8
node scripts/run.mjs --view public --ticks 48 --width 8
node scripts/run.mjs --view public --ticks 48 --width 1
```

**What remains visible:** a width of 1 reveals exactly when an order settled. A count of 0 or a full window also reveals the outcome of every request in that window. Intermediate counts disclose activity over a known time range. The report never includes names, order IDs, service kinds, prices, balances or replay seeds.

The interactive page is a local inspector. Its URL **does** include a replay seed and view settings. Sharing a replay URL therefore shares the ability to reconstruct the market, even when opened on Public ledger. The JSON file and a replay link are different artifacts. This format is for generated examples only.

[Observer tests](../tests/book.test.mjs) · [Return to README](../README.md)
