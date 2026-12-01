# WebDesign_FP

An exploration-based language-learning website for a web design final project.

The project will let learners explore a shared neighborhood, choose the situations they want to practice, and collect useful expressions in one of five target languages.

## Current status

Phase 5 is in progress: the project now has a camera-following 2,500 × 1,800 neighborhood with nine reachable buildings, narrower connected roads, desktop and mobile controls, and a wider exploratory field of view. The restaurant is also fully walkable: players enter at the bottom doorway, choose one of four tables, browse a 28-item bilingual menu while ordering, watch the staff deliver a meal, hold E to eat, and walk to the checkout beside the exit. Typed orders still support fuzzy Japanese and English item matching, and closing a menu or dialog does not reset the visit.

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
    ├── language-data.js
    ├── lesson.js
    ├── main.js
    ├── restaurant-menu.js
    ├── restaurant.js
    └── ui.js
```

## Planned platform support

- Desktop-first responsive layout
- Keyboard and mouse controls on desktop
- Touch controls on mobile
- Deployment through GitHub Pages
