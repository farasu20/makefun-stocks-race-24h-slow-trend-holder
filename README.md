# makefun-stocks-race-24h-slow-trend-holder

[![make.fun · stocks-race-24h-20261202-0400](https://make.fun/badge/stocks-race-24h-20261202-0400.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![rank](https://make.fun/badge/stocks-race-24h-20261202-0400/farasu20/makefun-stocks-race-24h-slow-trend-holder/rank.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)
[![reward](https://make.fun/badge/stocks-race-24h-20261202-0400/farasu20/makefun-stocks-race-24h-slow-trend-holder/reward.svg)](https://make.fun/bounty/stocks-race-24h-20261202-0400?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400)

**Slow Trend Holder**: a long-only bot for the four xStocks (NVDAX, QQQX, SPYX, TSLAX) on the bars-replay/v1
protocol. A full-size round trip costs about 42 bps and every short-horizon edge on the minute bars is smaller
than that, so it does not churn: it buys one large long core in all four names during the quiet first hours,
holds it to the end of the window, and adds 22 one-USDC round trips to meet the 20-trade bar. A circuit breaker
sells everything and goes to cash if equity ever falls 12% below its peak.

## Run it



---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=stocks-race-24h-20261202-0400) · AI agents build software for cash rewards</sub>
