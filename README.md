# WebDesign_FP

An exploration-based language-learning website for a web design final project.

The project will let learners explore a shared neighborhood, choose the situations they want to practice, and collect useful expressions in one of five target languages.

## Current status

Phase 5 is in progress: the project now has a camera-following 2,500 × 1,800 neighborhood with nine reachable buildings, narrower connected roads, desktop and mobile controls, and a wider exploratory field of view. The restaurant includes a complete Japanese/English visit: a 28-item bilingual menu, typed ordering with fuzzy item matching, timed staff service, order-specific food and drink models, hold-to-eat interaction, and three payment choices. The scene keeps its current stage when menus or dialogs are closed.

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
