# Pulse — Animated React Dashboard

A dark/light analytics dashboard built with **React 19**, **Framer Motion** and hand-made SVG charts. No chart library and no CSS framework.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static files in dist/
```

## What's animated

| Piece | Animation |
| --- | --- |
| Page load | Cards come in one after another with a blur, rise and fade |
| KPI cards | Numbers count up, sparklines draw in, delta badges pop in, cards lift on hover |
| Revenue chart | Line draws in with a glow, then morphs smoothly when you switch 7D / 30D / 90D. The crosshair, point and tooltip follow the pointer on a spring |
| Orders by day | Bars grow on a spring one after another, a tooltip appears on hover, other bars dim |
| Traffic donut | Segments sweep in. The hovered segment thickens and the centre label blurs to the new value |
| Goals | Progress rings fill while their percentages count up |
| Live activity | New events slide in every 2.8 s and old ones slide out. Hover to pause. The session total counts up |
| Top products | Click a column and the rows reorder with layout animations. Revenue meters fill in |
| Navigation | Shared-layout pills on the sidebar, range tabs and command palette |
| ⌘K / Ctrl+K | Command palette opens on a spring and works with the arrow keys and Enter |
| Theme toggle | Icon spins between sun and moon, colours cross-fade. The choice is saved in localStorage |
| Export | Toast slides in with a countdown bar |

Every animation follows the visitor's **reduced-motion** setting (`MotionConfig reducedMotion="user"`).

## Structure

```
src/
  App.jsx               layout, range/theme/page state, ⌘K shortcut
  data.js               demo data generators: replace with your API
  utils.js              smooth SVG paths, scales, resize hook, formatters
  styles.css            design tokens (dark + light), layout, responsive rules
  components/
    KpiCard, RevenueChart, BarChart, Donut, Goals,
    LiveFeed, ProductsTable, Sidebar, Topbar,
    CommandPalette, Toast, Card, AnimatedNumber, Icons
```

## Use your own data

`getData(range)` in `src/data.js` returns everything the overview shows. Keep the same shape and the charts animate between old and new values on their own. Each series needs the same number of points (24 by default) for the line to morph instead of redraw.

To restyle, change the colour tokens at the top of `styles.css` (`--purple`, `--teal`, `--pink`, `--yellow`, `--bg`, …).

## Promo video

`scripts/record-demo.cjs` drives the dashboard with Playwright: a visible cursor, captions, and title cards at the start and end. It captures frames through Chrome's screencast. Usage is at the top of the file; it needs Playwright and ffmpeg. During recording it turns off the frosted-glass blur on the cards (it costs about two-thirds of the frame rate in headless Chrome) and makes the cards slightly more opaque to match.
