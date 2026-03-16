# Fantasy Kézilabda Platform

Valós idejű fantasy kézilabda webplatform, amely EHF Champions League, Bundesliga és Magyar NB I meccsadataira épül.

## Funkciók

- 🏐 **Csapatépítés** - 80+ valós játékos közül választhatsz, 100M virtuális büdzsével
- 🏆 **Ligák** - Globális és privát ligák, meghívókódos csatlakozással  
- 📊 **Élő pontozás** - Valós idejű pontfrissítés meccsnapokon
- 🔴 **Live Meccscenter** - Élő meccs követés és fantasy pontkövetés
- 👤 **Játékosprofilok** - Statisztikák, forma görbe, ármozgás
- 🛠️ **Admin felület** - Versenyek, pontozási szabályok, felhasználókezelés

## Technológiai Stack

### Frontend
- React + TypeScript (Vite)
- Tailwind CSS + shadcn/ui
- Wouter (routing)
- TanStack Query (data fetching)
- Recharts (grafikonok)

### Backend
- Node.js + Express
- Drizzle ORM (schema)
- In-memory storage (könnyen cserélhető PostgreSQL-re)
- bcrypt (jelszókezelés)

## Fejlesztési indítás

```bash
npm install
npm run dev
```

App elérhető: http://localhost:5000

## Demo fiók

- Email: `demo@fantasy.hu`
- Jelszó: `demo123`

## Admin fiók

- Email: `admin@fantasy.hu`  
- Jelszó: `admin123`

## Pontozási rendszer

| Esemény | Pont |
|---------|------|
| Gól | +2 (GK/PIVOT: +3) |
| Assziszt | +1 |
| Védés (kapus) | +1 |
| 7m-es hárítás | +3 |
| 2 perces kiállítás | -1 |
| Piros lap | -3 |
| Csapatgyőzelem | +1 |
| Kapitány | ×2 szorzó |

## Versenysorozatok

- EHF Champions League (PSG HB, FC Barcelona, Veszprém HC, THW Kiel...)
- Bundesliga (THW Kiel, SG Flensburg, Rhein-Neckar Löwen...)
- Magyar NB I (Telekom Veszprém, Pick Szeged, Tatabányai SC...)

## Architektúra

Microservice-orientált tervezett architektúra (jelenlegi MVP monolith):
- Auth & Identity Service
- Fantasy Game Engine Service  
- Leagues & Competitions Service
- Live Data Ingestion Service (Sportradar / Statorium / Sportbex integráció)
- Scoring Engine Service
- Leaderboard & Stats Service
- Notification Service

## Build

```bash
npm run build
# Frontend: dist/public/
# Backend: dist/index.cjs
NODE_ENV=production node dist/index.cjs
```

---
*Created with [Perplexity Computer](https://www.perplexity.ai/computer)*
