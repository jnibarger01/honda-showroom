# Honda Showroom — independent, local prototype

A React 19 / Vite 8 / TypeScript / Tailwind single-page concept for a fictional 35,000 sq ft Honda-inspired showroom. This repository is **not affiliated with, approved by, or connected to Honda or a dealership**.

## Run locally

Requires Node 26+ and npm.

```bash
cd ~/projects/honda-showroom
npm ci
npm run dev
```

Open http://127.0.0.1:3000 on the same computer. The development server is bound to loopback by default.

For a production-mode preview:

```bash
npm run verify
npm run preview -- --host 127.0.0.1 --port 4176 --strictPort
```

Open http://127.0.0.1:4176. In another shell, `npm run smoke` checks the production UI using locally installed Google Chrome.

## Supported local journeys

- Showroom blueprint / zone exploration
- Gallery model selection -> configurator -> VIP reveal with selected model and paint
- Save Build: last 20 builds in this browser's `localStorage`, **not** HondaLink, a DMS, or a server
- Real WebGL GLB viewer: original generic concept car at `public/models/generic-concept-car.glb`
- Service, charger, HondaLink, biometric, hospitality and construction modules use **simulated or example data**
- Schedule Visit is a **form preview only**, no appointments or personal information are sent or stored

## 3D assets

The original repository contained JPG showroom imagery, **no GLB models**. The bundled 68 KB GLB was generated locally from unbranded boxes and cylinders. It is a **generic demonstration model, not a Honda Civic, Prologue, Passport, official vehicle mesh, or approved Honda rendering**.

Re-generate with:

```bash
npm run model:generate
```

To display a licensed real 3D vehicle, place its GLB under `public/models/` and pass its URL to `<Vehicle3DViewer modelUrl="/models/your-licensed-model.glb" />`. Verify copyright/redistribution rights and model alignment first. Do not fetch or publish unlicensed manufacturer assets.

## Architecture

- `src/App.tsx`: navigation and cross-component vehicle handoff.
- `src/components/`: presentation and interactive zones.
- `src/data/showroomData.ts`: static demonstration vehicles, bay conditions, and facilities.
- `src/components/Vehicle3DViewer.tsx`: dynamically loaded Three.js GLB loader, WebGL viewer, orbit controls and cleanup.
- `src/test/App.flow.test.tsx`: UI regression tests.
- `scripts/smoke-local.mjs`: browser-based local production acceptance test.
- `scripts/generate-demo-glb.mjs`: original GLB asset generator.

There is **no production backend, identity, dealership inventory feed, CRM/DMS, scheduler, HondaLink OAuth integration, payment/finance lender API, or telemetry service** in this repository. Do not advertise appointment reservations, pricing quotes, key access, or measurements as live. Authentic integrations require owner authorization, documented APIs, privacy/security design, and separately verified end-to-end tests.

No GitHub push, merge, or production deployment is part of the local setup.
