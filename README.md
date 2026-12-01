# Economics Lab

An interactive economics site: six working models, all live on canvas, in one
static page with no dependencies and no build step.

**Live:** https://jackbobddddd-eng.github.io/economics-lab/

## The models

| Tab | What you control | What it teaches |
|---|---|---|
| Supply & demand | demand shift, supply shift, demand steepness | equilibrium price and quantity, consumer and producer surplus |
| Taxes & elasticity | tax per unit, demand and supply elasticity | tax incidence, revenue, deadweight loss |
| Price controls | legal price | binding vs non-binding ceilings and floors, shortages and surpluses |
| Comparative advantage | hours per unit for two countries, hours available | opportunity cost, gains from specialisation |
| Inflation & the Fed | demand shock, policy response, persistence | a Taylor-rule economy, disinflation vs output cost |
| Quiz | — | six questions, one per model |

Every number on screen is computed from the sliders. Nothing is hard-coded:
shift a curve and the equilibrium, the surpluses, the tax wedge and the
deadweight loss all move with it.

## The maths

```
Demand        Qd = (a − P) / b            a = 120 + demand shift
Supply        Qs = (P − c) / e            c = 10 + supply shift / 2
Equilibrium   Qd = Qs
Tax wedge     Qd(Pb) = Qs(Ps),  Pb − Ps = t
Incidence     buyer share = e / (b + e)
Opportunity   cloth = h_cloth / h_wine wine
Policy rule   r = r* + φ(π − π*)
```

## Run it locally

Any static server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser — there is no build step.

## Test

```bash
node scripts/selftest.cjs
```

The self-test loads the page's own script in a stubbed DOM, sweeps every slider
across its full range, runs the money simulation for 60 periods and asserts that
no stat box ever shows `NaN`, `undefined` or an empty value. Exit code 0 means
clean.

## Deploying

GitHub Pages serves the repository root of `main`. Push and it is live in about a
minute.

## Licence

MIT. The models are teaching simplifications, not forecasts.
