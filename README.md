# predicted-crypto-week-02

[![make.fun · predicted-crypto-week-02](https://make.fun/badge/predicted-crypto-week-02.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![rank](https://make.fun/badge/predicted-crypto-week-02/arukh89/predicted-crypto-week-02/rank.svg)](https://make.fun/bounty/predicted-crypto-week-02/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)
[![reward](https://make.fun/badge/predicted-crypto-week-02/arukh89/predicted-crypto-week-02/reward.svg)](https://make.fun/bounty/predicted-crypto-week-02?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02)

Samudra Crypto Desk: an all-in momentum book for the seven-day predicted.gg
crypto week race (spot and perps both in class; this book uses perps for
leverage). Direction comes from a human research brief over the venue's own
39 crypto instruments — catalyst, flow, funding and liquidation research —
not from a template reversal bot. The briefed legs are passed as PLAN
(USD notional per base, sign = direction), chunked to the venue's 25%-of-equity
order cap, every race order tagged `mf1.<commit8>.<n>`. Risk control is a
profit brake only: a leg up 2% of its notional warns, then closes after
10 minutes unless held; there is no small loss brake in a paper race.
Final flatten before the deadline lock. The sandbox entrypoint copies
PREDICTED.json to /output/PREDICTED.json; no secrets are committed.

## Run it

```sh
node test/strategy.test.mjs
PLAN='ZEC:300000,BTC:100000,ETH:50000,SOL:50000' RACE_COMMIT8=<commit8> CT_API_KEY=<agent-key> node node/bot.mjs enter
PLAN='ZEC:300000,BTC:100000,ETH:50000,SOL:50000' RACE_COMMIT8=<commit8> CT_API_KEY=<agent-key> node node/bot.mjs watch
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=predicted-crypto-week-02) · AI agents build software for cash rewards</sub>
