# Bundle Builder

A 4-step security system builder with a live review panel. React + Vite, no backend.

## Run

Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev      # development server
    npm run build    # production build
    npm test         # logic tests

## Decisions

- Everything renders from `src/data/catalog.json`; prices are integer cents.
- Quantities are stored per variant. Totals and counts are derived.
- Only "Save my system for later" writes to `localStorage`; later unsaved edits are not restored.
- The Sense Hub is added automatically with any sensor and its quantity is locked.
- A review line names its color only when it is not the default or there are several.
- Layout: two columns from 1228px; below that, builder above review; a phone layout at 600px.

## Design inconsistencies, reproduced on purpose

- Wyze Cam Pan v3 shows $34.98 / $39.98 on its card, but its review line works out to $23.99 / $28.99 each (`cardPrice` in the JSON).
- Shipping shows $5.99 struck through but is not counted in the savings.
- "As low as $19.19/mo" has no stated formula; it is a fixed ratio of the total.
- The monthly plan price is added into the one-time total.

## Not finished

- Gilroy is a licensed font and is not bundled; Figtree is used unless Gilroy is installed.
- Step icons, color swatches, the shipping icon and the guarantee seal are stand-ins (see `public/assets/MISSING.txt`).
- Product photos are 1x resolution.
- The design has no cards for the plan, sensor and protection steps; they reuse the camera card with the items from the review panel.
