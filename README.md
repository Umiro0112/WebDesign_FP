# WebDesign_FP

An exploration-based language-learning website for a web design final project.

The project will let learners explore a shared neighborhood, choose the situations they want to practice, and collect useful expressions in one of five target languages.

## Current status

Phase 5 now includes complete interactive interiors for all nine reachable buildings. The Restaurant supports ordering, timed table service, eating, and checkout. The Market has illustrated product displays, a cart, checkout, and a persistent backpack. The Café supports drink customization and pickup; the Bookstore supports shelf browsing and recommendations; and the Pharmacy supports symptom-based recommendations. The Karaoke has a complete check-in and singing flow. The Shopping Mall includes directory-guided shopping across three stores. The Hotel supports a full stay and checkout. The Station now supports route lookup, dynamic fares, ticket purchase, gated platform access, live arrival countdown, train boarding, and destination arrival.

## Run locally

Open `index.html` in a browser, or serve the repository with any local static server.

## Project structure

```text
.
├── index.html
├── css/
│   ├── main.css
│   └── responsive.css
└── js/
    ├── game.js
    ├── hotel.js
    ├── language-data.js
    ├── lesson.js
    ├── inventory.js
    ├── karaoke.js
    ├── mall-data.js
    ├── mall.js
    ├── catalog.js
    ├── market-data.js
    ├── market.js
    ├── main.js
    ├── restaurant-menu.js
    ├── restaurant.js
    ├── station.js
    ├── venue-data.js
    ├── venue.js
    └── ui.js
```

## Planned platform support

- Desktop-first responsive layout
- Keyboard and mouse controls on desktop
- Touch controls on mobile
- Deployment through GitHub Pages
