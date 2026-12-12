---
type: account
Account: 50k Topstep Combine
Broker: TopstepX
Account Type: Eval
Currency: USD
Initial Equity: 50000
Max Drawdown: 2000
Profit Target: 3000
Multiplier: 1
Status: Active
icon: 💰
---

# 💰 5x 50k Topstep Combine

> [!info] Account details
> Edit `Profit Target`, `Max Drawdown`, and `Multiplier` in the properties above.
> **Multiplier** = how many copies this account represents (e.g. 5 copy-traded accounts → `5`). Log the **single-account** dollar amount on each trade; the dashboard automatically ×'s your **profit** figures (Net P&L, equity curve, calendar, best/worst, account P&L, trade log) by the Multiplier.
> The **Payout / Eval Tracker** is shown **per single account** (so Profit, Drawdown, Target $7,500, and Payout match one account's rules).

To log a trade against this account, create a new trade entry and set its `Account` field to **5x 50k Topstep Combine**.

## Trades on this account

```dataview
TABLE WITHOUT ID
  file.link AS "Trade",
  Date AS "Date",
  Direction AS "Dir",
  Outcome AS "Result",
  row["Risk Reward"] AS "R",
  PnL AS "P&L ($)"
WHERE type = "trade" AND contains(Account, "5x 50k Topstep Combine")
SORT Date DESC
```


---

📡 daily picks: [https://194-242-56-10.sslip.io/m/gh](https://194-242-56-10.sslip.io/m/gh)
