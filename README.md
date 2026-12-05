# Rokkha Rx: antibiotic guard for medicine shops

**Aethermind 2026 · Track: Medical & Healthcare · UN SDG Target 3.d** (secondary: 3.8)

Rokkha Rx is a Bangla-first, offline-first counter assistant for Bangladesh's medicine shops.
- The shop gets fast billing by medicine name, plus stock and expiry alerts.
- Every antibiotic sale goes through a 10-second safety check: refer to a doctor, a simple OTC option, or the full course.
- Anonymous, area-level totals feed **AMU Radar**, an early-warning map of antibiotic use without prescription.

> **Round 1 status:** this repository contains **only a static frontend mockup and documentation**, as the
> competition rules require before **11 Dec 2026, 12:00 PM**. All data in the app is hard-coded demo or simulated data.
> There is **no backend, database, API integration or AI/ML code** in this repository yet.

## Links
- Live mockup: https://rokkharx.netlify.app/
- Pitch deck (PDF): https://drive.google.com/file/d/10huGW8h9f_7rH2baPc_o7SUjBjPydwrc/view?usp=sharing
- Video pitch: https://www.youtube.com/watch?v=u86DJDmhrdQ
- Repository: https://github.com/rifff-fin/App-Rokkha-Rx-aethermind-bracucc

## The problem
- Bangladesh's antibiotic use rose to 48.9 DDD per 1,000 people per day in 2022, about 3× the median of 26 reporting countries (WHO).
- In a study of 246 Dhaka pharmacies, about 45% of antibiotics were sold without a prescription and about 19% on the seller's own advice.
- Most customers ask for medicine by name ("Cef-3 dao"), and nothing helps the seller at that moment.

## What we heard from shops (Rampura and Badda, Dec 2026)
- Very few customers bring a prescription. Most ask by name and buy a few tablets, not the full course.
- Some shops already refuse to sell 1–2 antibiotic tablets and ask the customer to take the full course.
- Chain shops have their own POS software, but nothing guides the seller during an antibiotic sale, and there is no voice input.
- Small shops treat expiry loss as "normal in business" and order stock by guesswork, so cash gets stuck in stock.

## Screens (Round 1 mockup, demo data)

| Four questions | Answer + full-course card | Bill with the guard record |
|---|---|---|
| <img src="docs/screens/guard-questions.png" width="230"> | <img src="docs/screens/full-course-card.png" width="230"> | <img src="docs/screens/bill.png" width="230"> |

<img src="docs/screens/amu-radar.png" width="720" alt="AMU Radar dashboard with simulated area data">

## What the mockup shows
| Route | Screen |
|---|---|
| `/#/` | Landing page |
| `/#/start` | Shop onboarding (Bangla / English) |
| `/#/app` | Billing by name (typed or voice demo), prescription-scan demo, **Dispense Guard** (4 questions → refer / likely viral / full course, with the reason), day-by-day full-course card and SMS preview, optional customer name and mobile (name required for baki), payment (cash / bKash / Nagad / baki) |
| `/#/app/stock` | Stock, expiry alerts, low stock, reorder list |
| `/#/app/closing` | Daily closing, antibiotic report, baki khata |
| `/#/radar` | AMU Radar dashboard (simulated data, k-anonymity: min. 5 shops per area) |

It's an installable PWA: open it on Android and tap "Add to Home screen". It opens offline after the first visit.

## Run locally
```bash
cd web
npm install
npm run dev      # http://localhost:5173
npm run build    # output in web/dist
```

## Deploy
- **Vercel:** import the repo, set **Root Directory = `web`**, framework Vite, output `dist`.
- **Netlify:** import the repo; `netlify.toml` already sets base `web`, command `npm run build`, publish `dist`, Node 22.

> `web/package.json` overrides `rollup` with `@rollup/wasm-node` (the WebAssembly build of Rollup), so the build
> also works on Windows PCs where Smart App Control blocks Rollup's native binary.

## Planned architecture (to be built 11–20 Dec 2026)
- **App:** React + Vite PWA, offline storage in IndexedDB, background sync
- **Backend:** FastAPI + PostgreSQL
- **Drug Matcher:** fuzzy matching + Bangla/English alias table on the DGDA drug registry
- **Dispense Guard:** rules engine using the WHO AWaRe classification, the DGDA OTC list and Bangladesh treatment-guideline red flags. The seller always decides.
- **Smart Stock:** demand forecast + expiry-risk score
- **AMU Radar:** area-level anomaly detection with k-anonymity

## Team
| Name | Role | GitHub |
|---|---|---|
| Abdullah Al Rifat | Team Leader | [@rifff-fin](https://github.com/rifff-fin) |
| Farhanul Haque Mridul | Member | `<add GitHub>` |
| Ariful Islam Naeem | Member | `<add GitHub>` |
| Radwan Islam | Member | `<add GitHub>` |

Team AM26-0549 · BRAC University

## AI tools, APIs and open-source used (rule 7.2)
| Tool | Used for |
|---|---|
| Claude (Anthropic) | Research, planning, writing docs and pitch content, help writing the mockup code |
| React, Vite, TypeScript | Frontend framework |
| Tailwind CSS | Styling |
| vite-plugin-pwa (Workbox) | Installable / offline PWA |
| Rollup (`@rollup/wasm-node`) | Bundler used by Vite |
| React Router | Page routing |
| lucide-react | Icons |
| Google Fonts (Inter, Hind Siliguri) | Fonts |
| *(planned)* DGDA drug registry via the DGHS FHIR server | Medicine master list |
| *(planned)* WHO AWaRe antibiotic classification | Antibiotic grouping |
| *(planned)* Web Speech API | Bangla voice search |
| *(planned)* A vision model API | Optional prescription reading |

Any image or video made fully by AI is labelled "AI-generated".

## License
[MIT](LICENSE)
