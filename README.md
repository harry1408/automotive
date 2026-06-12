# AutoDrive 🔧

**Auto Repair Shop Management Platform** — built with React + Vite, deployed on GitHub Pages.

Live site: https://harry1408.github.io/automotive

---

## Features

- 🏪 **Create Your Shop** — set profile, hours, tax & currency
- 🔧 **Add a Job** — customer, vehicle, service selector with live pricing
- 🔍 **Work & Inspect** — live job timer + 10-point inspection checklist
- 🧾 **Invoice Generator** — editable line items, discount, tax, export to JSON/TXT
- 🗄 **Data Vault** — browse, inspect, and export all saved records as JSON
- 💾 **localStorage persistence** — all data survives page reloads

---

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:5173/automotive/

---

## Build & Deploy to GitHub Pages

```bash
npm install          # install dependencies (first time only)
npm run build        # build for production → dist/
npm run deploy       # push dist/ to gh-pages branch
```

After `npm run deploy`, your app will be live at:
**https://harry1408.github.io/automotive**

> First deploy may take 1–2 minutes to go live on GitHub Pages.

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI components |
| Vite 5 | Build tool & dev server |
| gh-pages | GitHub Pages deployment |
| localStorage | Client-side data persistence |

---

## Project Structure

```
autodrive/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx        # All components & workflows
│   ├── main.jsx       # React entry point
│   └── index.css      # Minimal global reset
├── index.html
├── vite.config.js
└── package.json
```
