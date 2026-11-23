# TechStock AI web interface

React + Vite interface for the existing FastAPI backend. It keeps the same workflows:
guided request, comparison, product choice, separate purchase confirmation, catalog,
orders and activity.

## Run

From the repository root:

```bash
cd frontend
npm install
cd ..
python scripts/run_web.py
```

Open http://127.0.0.1:5173.

The launcher starts the sandbox mail capture, FastAPI and Vite together. It uses
port `8000` for the API by default. If that port is busy, set `API_PORT` in `.env`
(for example `API_PORT=8010`); the launcher passes the same address to Vite.

To run the front end by itself:

```bash
cd frontend
VITE_API_TARGET=http://127.0.0.1:8010 npm run dev
```

Production build and local preview (the preview server also proxies `/api`):

```bash
cd frontend
npm run build
VITE_API_TARGET=http://127.0.0.1:8010 npm run preview
```

## Interface choices

- Base type is 18 px, with Normal / Large / Extra large settings saved on the device.
- High-contrast mode and visible keyboard focus.
- Large buttons (48 px minimum) and labels on every field.
- Plain-language help drawer with definitions and a four-step guide.
- Category illustrations, optional retailer photos, and text status badges (never colour alone).
- Two separate checkpoints: choosing a product does not approve a purchase.
- Mobile layout keeps navigation labels visible and avoids horizontal page overflow.

## Structure

```text
src/App.jsx              hash navigation, session preferences, page routing
src/api.js               session token and API calls
src/constants.js         categories, labels, money and friendly errors
src/components/          shared UI, header/footer, guide, product cards
src/pages/               Home, Assistant, Catalog, Orders, Monitoring
public/illustrations/    hand-drawn SVG category and hero illustrations
```
