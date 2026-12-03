# WebDesign_FP

An exploration-based language-learning website for a web design final project.

The project will let learners explore a shared neighborhood, choose the situations they want to practice, and collect useful expressions in one of five target languages.

## Current status

Phase 5 is in progress: the project now has a camera-following 2,500 × 1,800 neighborhood with nine reachable buildings, narrower connected roads, desktop and mobile controls, and a wider exploratory field of view. The restaurant is fully walkable and supports bilingual ordering, timed table service, eating, and checkout. The Market is a complete convenience-store experience with illustrated product displays, a cart, checkout, and a persistent backpack. The Café supports ordering, drink customization, preparation, and pickup; the Bookstore supports shelf browsing and staff recommendations; and the Pharmacy supports product browsing and symptom-based recommendations. The Karaoke has a complete check-in and singing flow. The Shopping Mall includes directory-guided shopping across three stores. The Hotel now supports reservation and walk-in check-in, room selection, a gated elevator, room-service calls, delayed towel delivery, temperature controls, hold-to-rest interaction, and itemized check-out.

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
    ├── venue-data.js
    ├── venue.js
    └── ui.js
```

## Planned platform support

- Desktop-first responsive layout
- Keyboard and mouse controls on desktop
- Touch controls on mobile
- Deployment through GitHub Pages
