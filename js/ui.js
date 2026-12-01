import { initializeGame } from "./game.js";
import { readSavedPhrases } from "./lesson.js";
import { initializeRestaurant } from "./restaurant.js";

const screenNames = ["welcome", "language", "game"];

const encounters = {
  restaurant: {
    eyebrow: "Restaurant encounter",
    title: "Order something you want.",
    description: "Practice a useful ordering conversation with the restaurant staff.",
  },
  market: {
    eyebrow: "Market encounter",
    title: "Find an item in the market.",
    description: "Ask where something is, understand the answer, and continue shopping.",
  },
  bookstore: {
    eyebrow: "Bookstore encounter",
    title: "Ask for a recommendation.",
    description: "Describe what you like and practice asking a bookseller for help.",
  },
  pharmacy: {
    eyebrow: "Pharmacy encounter",
    title: "Explain what you need.",
    description: "Practice asking for medicine and understanding basic directions.",
  },
  cafe: {
    eyebrow: "Café encounter",
    title: "Order a drink your way.",
    description: "Ask about the menu, choose a size, and customize your order.",
  },
  karaoke: {
    eyebrow: "Karaoke encounter",
    title: "Book a karaoke room.",
    description: "Ask about room sizes, prices, and how long you can stay.",
  },
  "shopping-mall": {
    eyebrow: "Shopping encounter",
    title: "Find what you are looking for.",
    description: "Ask for a store, check a size, and understand the price.",
  },
  hotel: {
    eyebrow: "Hotel encounter",
    title: "Check in at the hotel.",
    description: "Give your name, confirm your booking, and ask about the room.",
  },
  station: {
    eyebrow: "Station encounter",
    title: "Catch the right train.",
    description: "Ask about tickets, platforms, and departure times.",
  },
  passerby: {
    eyebrow: "Street encounter",
    title: "Ask a local for directions.",
    description: "Start a short, practical conversation with someone in the neighborhood.",
  },
};

export function initializeUI(app) {
  const backdrop = app.querySelector(".backdrop");
  let activePanel = null;
  let selectedLanguage = "Japanese";
  let currentScene = "map";

  function renderBag(phrases = readSavedPhrases()) {
    const emptyState = app.querySelector("[data-bag-empty]");
    const list = app.querySelector("[data-bag-list]");
    const count = app.querySelector(".bag-count");
    count.textContent = String(phrases.length);
    emptyState.hidden = phrases.length > 0;
    list.replaceChildren();

    phrases
      .slice()
      .reverse()
      .forEach((item) => {
        const card = document.createElement("article");
        card.className = "phrase-card";

        const language = document.createElement("p");
        language.className = "phrase-language";
        language.textContent = item.language;

        const phrase = document.createElement("h3");
        phrase.lang = item.locale;
        phrase.textContent = item.phrase;

        const guide = document.createElement("p");
        guide.className = "phrase-guide";
        guide.textContent = item.guide;
        guide.hidden = !item.guide;

        const meaning = document.createElement("p");
        meaning.className = "phrase-meaning";
        meaning.textContent = item.meaning;

        card.append(language, phrase, guide, meaning);
        list.append(card);
      });
  }

  function showScene(name) {
    currentScene = name;
    app.querySelectorAll("[data-scene]").forEach((scene) => {
      scene.hidden = scene.dataset.scene !== name;
    });

    const isMap = name === "map";
    app.querySelector("[data-scene-controls]").innerHTML = isMap
      ? "<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys to move"
      : "<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>E</kbd> interact · <kbd>R</kbd> switch menu language";
    app.querySelector("[data-scene-instructions]").textContent = isMap
      ? "Walk up to a person or a door to interact."
      : "Choose a table, order, eat, then pay by the exit.";
  }

  const restaurant = initializeRestaurant(app);

  function openEncounter(name) {
    if (name === "restaurant") {
      closePanel();
      showScene("restaurant");
      restaurant.start();
      return;
    }

    const encounter = encounters[name];
    if (!encounter) return;

    app.querySelector("[data-dialogue-eyebrow]").textContent = encounter.eyebrow;
    app.querySelector("[data-dialogue-title]").textContent = encounter.title;
    app.querySelector("[data-dialogue-description]").textContent = encounter.description;
    openPanel("dialogue");
  }

  const game = initializeGame(app, {
    onEncounter: openEncounter,
    isPaused: () => activePanel !== null || currentScene !== "map" || !app.querySelector('[data-screen="game"]').classList.contains("is-active"),
  });

  function showScreen(name) {
    if (!screenNames.includes(name)) return;

    app.querySelectorAll("[data-screen]").forEach((screen) => {
      const isActive = screen.dataset.screen === name;
      screen.classList.toggle("is-active", isActive);
      screen.setAttribute("aria-hidden", String(!isActive));
    });

    closePanel();
    if (name !== "game") showScene("map");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openPanel(name) {
    closePanel();
    const panel = app.querySelector(`[data-panel="${name}"]`);
    if (!panel) return;

    activePanel = panel;
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    backdrop.hidden = false;

    app.querySelectorAll(`[data-panel-target="${name}"]`).forEach((button) => {
      button.setAttribute("aria-expanded", "true");
    });
  }

  function closePanel() {
    if (activePanel) {
      activePanel.classList.remove("is-open");
      activePanel.setAttribute("aria-hidden", "true");
    }

    app.querySelectorAll("[data-panel-target]").forEach((button) => {
      button.setAttribute("aria-expanded", "false");
    });

    backdrop.hidden = true;
    activePanel = null;
  }

  app.addEventListener("click", (event) => {
    const languageButton = event.target.closest("[data-language]");
    const encounterButton = event.target.closest("[data-encounter]");
    const panelButton = event.target.closest("[data-panel-target]");
    const actionButton = event.target.closest("[data-action]");

    if (languageButton) {
      selectedLanguage = languageButton.dataset.language;
      app.querySelectorAll("[data-selected-language]").forEach((label) => {
        label.textContent = selectedLanguage;
      });
      showScene("map");
      showScreen("game");
      game.reset();
      return;
    }

    if (encounterButton) {
      openEncounter(encounterButton.dataset.encounter);
      return;
    }

    if (panelButton) {
      openPanel(panelButton.dataset.panelTarget);
      return;
    }

    if (!actionButton) return;

    const actions = {
      "choose-language": () => showScreen("language"),
      "go-home": () => showScreen("welcome"),
      "close-panel": closePanel,
      "game-interact": game.interact,
      "exit-interior": () => {
        restaurant.closeOverlay();
        showScene("map");
      },
    };

    actions[actionButton.dataset.action]?.();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (activePanel) closePanel();
    else if (currentScene === "restaurant" && restaurant.closeOverlay()) return;
    else if (currentScene !== "map") showScene("map");
  });

  renderBag();
}
