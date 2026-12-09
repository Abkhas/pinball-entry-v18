# GEARWORKS — a clockwork foundry pinball

[![make.fun](https://make.fun/api/competitions/best-pinball-game-20261208-1600/badge)](https://make.fun/bounty/best-pinball-game-20261208-1600)
[![entry](https://make.fun/api/competitions/best-pinball-game-20261208-1600/entry/Abkhas/badge)](https://make.fun/bounty/best-pinball-game-20261208-1600)
[![kit](https://make.fun/api/competitions/best-pinball-game-20261208-1600/kit/badge)](https://make.fun/bounty/best-pinball-game-20261208-1600)

A clockwork foundry at full steam. Light the five workshops of the foundry
tour, bank cogs in the four gear banks, build steam pressure until the table
vents, lock three cogs for the STEAM BURST multiball, and ride the MAINSPRING
rail into the GRAND COMPLICATION wizard.

## How to play

- **Z** left flipper, **M** (or **/**) right flipper — swept capsules with a fast snap
- **Space** hold to charge the plunger, release to launch (full power rides the orbit for the skill shot)
- **V** pull the steam valve (50 cogs buys +25 pressure)
- **Arrow keys** nudge (watch the tilt meter)
- Click the left/right half of the table to fire that flipper; click the plunger lane to charge it

## The table

- **COG ECONOMY** — four gear banks (PINION, SPUR, WORM, BEVEL) pay cogs; every completed bank raises every later payout
- **STEAM PRESSURE** — ramps and the spinner build pressure; at 100 the table vents and the COG LOCK lights; cogs buy pressure, pressure multiplies cog payouts
- **FOUNDRY TOUR** — five workshops (FURNACE → FORGE → ASSEMBLY → CALIBRATION → MAINSPRING); each lit workshop changes a rule and raises bank payouts
- **THREE RAIL RIDES** — GEAR TRAIN (3rd ride pays the GEAR BONUS), STEAM VENT (builds pressure), MAINSPRING (banks the tour step and lights the wizard path)
- **WHIFF-STEPPING MULTIPLIER** — steps up on aimed shots, steps down on a whiff or a drain, never on a hidden timer
- **STEAM BURST MULTIBALL** — lock 3 cogs for 3-ball play with a 250,000 JACKPOT on the MAINSPRING rail
- **GRAND COMPLICATION** — the wizard above multiball: tour complete + all banks lit, 30 seconds, every ride 100,000, lock pays 500,000
- **Fairness rule, on the table: GEARS STAY MESHED ACROSS A DRAIN** — banks, tour, cogs and pressure survive a drain

## Run it

```
node serve.ts   # then open http://localhost:8080
```

Screenshots are staged renders of the game's own code (`?shot=cover|play|burst|proof`).
The dossier is built by `main.ts` (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT — see [LICENSE](LICENSE).
