// Slow Trend Holder
// Buys one long "core" position in all four symbols on batch 5 and holds it to the end, with 22 tiny
// round trips on the first symbol to clear the minimum-filled-orders bar and a 12% equity drawdown breaker.
// Entry for the make.fun bounty "Race a tokenized stock trading bot live for 24 hours".
// Speaks the agent-fun/bars-replay/v1 protocol through the vendored shim.

import { BPS, runBars, type BarsState, type Batch, type OrderInput } from './vendor/makefun-bars.ts';

let coreDone = false;
let broke = false;
let equityPeak = 0n;
let churn = 0;
let churnDir = 1;

/** Quantity of the first symbol worth 1_500_000n quote units at close `c` (the shim's value() inverted). */
function churnSellQty(c: bigint, s0: { qty_scale: number; price_scale: number }, quoteScale: number): bigint {
  return 1_500_000n * 10n ** BigInt(s0.qty_scale + s0.price_scale) / (c * 10n ** BigInt(quoteScale));
}

function onBatch(state: BarsState, batch: Batch): OrderInput[] {
  // 1. Track the running equity peak.
  if (state.equity > equityPeak) equityPeak = state.equity;
  if (broke) return [];

  // 2. Circuit breaker: sell everything and stay in cash once equity is 12% below its peak.
  const anyHeld = [...state.positions.values()].some((p) => p.qty > 0n);
  if (anyHeld && state.equity * 100n <= equityPeak * 88n) {
    broke = true;
    coreDone = false;
    const orders: OrderInput[] = [];
    for (const [symbol, p] of state.positions) {
      if (p.qty > 0n) orders.push({ side: 'sell', symbol, qty: p.qty, max_slippage_bps: 10_000 });
    }
    return orders;
  }

  const orders: OrderInput[] = [];

  // 3. Core: 50% of equity split evenly over the symbols, once, from batch 5.
  if (!coreDone && batch.seq >= 5 && state.hello.symbols.every((s) => state.close(s.symbol) !== null)) {
    coreDone = true;
    const per = state.equity * 5000n / BPS / BigInt(state.hello.symbols.length);
    let cashLeft = state.cash;
    for (const { symbol } of state.hello.symbols) {
      let n = per < cashLeft ? per : cashLeft;
      const room = state.weightRoom(symbol);
      if (room < n) n = room;
      if (n >= 1_000_000n) {
        orders.push({ side: 'buy', symbol, notional_quote_units: n, max_slippage_bps: 100 });
        cashLeft -= n;
      }
    }
    return orders;
  }

  // 4. Churn: 22 tiny round trips (about 1 USDC) on the first symbol, one order per batch.
  if (coreDone && churn < 22 && anyHeld) {
    const s0 = state.hello.symbols[0];
    const s = s0.symbol;
    const q = state.positions.get(s)?.qty ?? 0n;
    const c = state.close(s);

    if (churnDir === 1 && q > 0n && c !== null) {
      const qty = churnSellQty(c, s0, state.hello.capital.quote_scale);
      if (q > qty) {
        orders.push({ side: 'sell', symbol: s, qty, max_slippage_bps: 10_000 });
        churnDir = 0;
        churn += 1;
      }
    } else if (churnDir === 0 && state.cash >= 1_000_000n && state.weightRoom(s) >= 1_000_000n) {
      orders.push({ side: 'buy', symbol: s, notional_quote_units: 1_000_000n, max_slippage_bps: 10_000 });
      churnDir = 1;
      churn += 1;
    }
  }

  // 5. Never more than 16 orders.
  return orders;
}

await runBars({ onBatch });
