# DealVerdict — Black Friday 2026 deals, checked deal by deal

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sibetzy07/black-friday-deal-finder-01-rektc/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sibetzy07/black-friday-deal-finder-01-rektc/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A static Black Friday deal finder: 16 real Black Friday 2026 deals, each
checked on the store's own product page (Best Buy, Walmart, Target), with
sale price, usual price, discount, a store link, the check time — and an
honest verdict on whether it is really a deal.

## How it works

- `app/` — the site as plain static files, no build step, no network
  requests at runtime. Open `app/index.html` in a browser.
  - `data.js` — the 16 deals, each with store, store link, sale and usual
    price, source, and the note behind its verdict.
  - `views.js` — the deal list and deal detail views, with search and
    filters by category, store and discount that actually work, plus
    sorting by saving, discount or price.
  - `main.js` — hash routing (`#/` list, `#/deal/<slug>` detail).
  - `style.css` — the site's own design, system fonts only.
- `main.ts` — the entry program (Node 22, stdlib only): copies `app/` and
  `screenshots/` to the output directory and writes `dossier.json`.
- `screenshots/` — real renders of the site.
- `vendor/makefun-frontend.ts` — the kit's file, unchanged.

## Check it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the deals were checked

Every price was read from the store's own product page, or from a source
that checked that page live on Black Friday, 27 Nov 2026, and re-read in
the build session on 28 Nov 2026, 03:00 WIB. The verdict on each deal is
computed from the two verified prices: 50%+ off is a standout, 30–49% a
strong deal, 20–29% decent, under 20% a routine sale. Prices move and
stock runs out — confirm on the store page before you pay.

---

Built for the make.fun Black Friday deal finder bounty — [make.fun](https://make.fun/?ref=vrw8s2cx)
