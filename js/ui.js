import {createTripLoading} from './trip-loading.js?v=trip-72';
import { initializeGame } from "./game.js?v=neighbors-88";
import { initializeDialoguePractice } from "./dialogue-practice.js?v=neighbors-88";
import { initializeInventory } from "./inventory.js?v=neighbors-88";
import { initializeInteractionUI, initializeInteriorDialogueTriggers, initializeInteriorExits } from "./interaction-ui.js?v=neighbors-88";
import { initializeHotel } from "./hotel.js?v=neighbors-88";
import { initializeKaraoke } from "./karaoke.js?v=neighbors-88";
import { initializeMall } from "./mall.js?v=neighbors-88";
import { readSavedPhrases } from "./lesson.js?v=neighbors-88";
import {decorateSavedCard} from './phrase-collection.js?v=neighbors-88';
import { initializeMarket } from "./market.js?v=neighbors-88";
import { initializeRestaurant } from "./restaurant.js?v=neighbors-88";
import { initializeStation } from "./station.js?v=neighbors-88";
import { initializeVenue } from "./venue.js?v=neighbors-88";
import { initializePlayerHUD, playerState } from "./player-state.js?v=comfort-76";
import { initializeExpeditionUI } from "./expedition-ui.js?v=comfort-76";
import { initializePasserby } from "./passerby.js?v=neighbors-88";

const screenNames = ["welcome", "language", "game"];

const encounters = {
  restaurant: {
    Japanese: "ご注文はお決まりですか？", Spanish: "¿Qué desea pedir?", French: "Vous avez choisi ?", German: "Was möchten Sie bestellen?", Chinese: "请问您要点什么？",
    en: "Are you ready to order?",
  },
  market: {
    Japanese: "何をお探しですか？", Spanish: "¿Qué está buscando?", French: "Vous cherchez quelque chose ?", German: "Was suchen Sie?", Chinese: "您在找什么？",
    en: "What are you looking for?",
  },
  bookstore: {
    Japanese: "どんな本をお探しですか？", Spanish: "¿Qué tipo de libro busca?", French: "Quel genre de livre cherchez-vous ?", German: "Was für ein Buch suchen Sie?", Chinese: "您在找什么样的书？",
    en: "What kind of book are you looking for?",
  },
  pharmacy: {
    Japanese: "今日はどうされましたか？", Spanish: "¿En qué puedo ayudarle?", French: "Comment puis-je vous aider ?", German: "Wie kann ich Ihnen helfen?", Chinese: "请问哪里不舒服？",
    en: "How can I help you today?",
  },
  cafe: {
    Japanese: "ご注文をどうぞ。", Spanish: "¿Qué desea tomar?", French: "Qu'est-ce que vous désirez ?", German: "Was darf es sein?", Chinese: "请问您想喝什么？",
    en: "What would you like?",
  },
  karaoke: {
    Japanese: "何時間ご利用ですか？", Spanish: "¿Cuántas horas desea?", French: "Pour combien d'heures ?", German: "Für wie viele Stunden?", Chinese: "请问您要唱几个小时？",
    en: "How many hours would you like?",
  },
  "shopping-mall": {
    Japanese: "何かお探しですか？", Spanish: "¿Busca algo en particular?", French: "Vous cherchez quelque chose en particulier ?", German: "Suchen Sie etwas Bestimmtes?", Chinese: "您在找什么吗？",
    en: "Are you looking for something?",
  },
  hotel: {
    Japanese: "ご予約のお名前をお願いします。", Spanish: "¿A nombre de quién está la reserva?", French: "À quel nom est la réservation ?", German: "Auf welchen Namen ist die Reservierung?", Chinese: "请问预订人姓名？",
    en: "May I have the name on the reservation?",
  },
  station: {
    Japanese: "どちらまで行かれますか？", Spanish: "¿Adónde quiere ir?", French: "Vous allez où ?", German: "Wohin möchten Sie fahren?", Chinese: "请问您要去哪里？",
    en: "Where are you traveling to?",
  },
  passerby: {
    Japanese: "どうされましたか？", Spanish: "¿Necesita ayuda?", French: "Vous avez besoin d'aide ?", German: "Brauchen Sie Hilfe?", Chinese: "需要帮忙吗？",
    en: "Do you need some help?",
  },
};

export function initializeUI(app) {
  const tripLoading=createTripLoading(app);
  function exitToWelcome(){playerState.restartJourney(selectedLanguage);playerState.stopJourney();showScreen("welcome");window.location.reload();}
  let selectedLanguage = playerState.snapshot().journey.language || "Japanese";
  app.dataset.learningLanguage = selectedLanguage;
  initializePlayerHUD(app);
  const journeyUI = initializeExpeditionUI(app, {
    onExit: exitToWelcome,
    onRestart: () => { playerState.restartJourney(selectedLanguage); window.location.reload(); },
    onContinue: () => { showScreen("game"); },
  });
  const passerby = initializePasserby(app, { close: () => closePanel(), onSaved: renderBag });
  initializeInteractionUI(app);
  const backdrop = app.querySelector(".backdrop");
  let activePanel = null;
  let currentScene = "map";
  let practice = null;

  function renderBag(phrases = readSavedPhrases()) {
    phrases=phrases.filter(item=>item.language===selectedLanguage);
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

        const phrase = document.createElement("h3");
        phrase.lang = item.locale;
        phrase.textContent = item.phrase;

        const guide = document.createElement("p");
        guide.className = "phrase-reading";
        const source=document.createElement('p');source.className='phrase-source';source.textContent=item.source||item.guide||'';source.hidden=!source.textContent;

        const meaning = document.createElement("p");
        meaning.className = "phrase-meaning";
        meaning.textContent = item.meaning;

        card.append(phrase, guide, source, meaning);
        list.append(card);
        decorateSavedCard(card,item);
      });
  }
  window.addEventListener('phrases-changed',()=>renderBag());

  function showScene(name) {
    currentScene = name;
    if (name === "map") practice?.leave();
    app.querySelectorAll("[data-scene]").forEach((scene) => {
      scene.hidden = scene.dataset.scene !== name;
    });

    const copy = name === "map"
      ? ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys to move", "Walk up to a person or a door to interact."]
      : name === "market"
        ? ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> view · <kbd>B</kbd> take", "Browse shelves, check out, then open your backpack with Tab."]
        : name === "venue"
          ? ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> interact", "Explore displays, speak with staff, and complete the visit at the counter."]
          : name === "karaoke"
            ? ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> interact / hold to sing", "Check in at reception, enter your room, choose a song, and take the microphone."]
            : name === "mall"
              ? ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> interact", "Use the directory, follow the route, enter a store, and speak with staff to complete a purchase."]
              : name === "hotel"
                ? ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> interact / hold to rest", "Check in at the desk, take the elevator, use your room, then return to check out."]
                : name === "station"
                  ? ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> interact", "Check the route, buy a ticket, pass the gate, and board the correct train."]
          : ["<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> interact · <kbd>R</kbd> switch menu language", "Choose a table, order, eat, then pay by the exit."];
    app.querySelector("[data-scene-controls]").innerHTML = copy[0];
    app.querySelector("[data-scene-instructions]").textContent = copy[1];
  }

  const restaurant = initializeRestaurant(app);
  let market;
  let venue;
  let karaoke;
  let mall;
  let hotel;
  let station;
  practice = initializeDialoguePractice(app, { getLanguage: () => selectedLanguage, onSaved: renderBag });
  const inventory = initializeInventory(app, { onBeforeOpen: () => { practice?.close(); market?.closeOverlay(); venue?.closeOverlay(); karaoke?.closeOverlay(); mall?.closeOverlay(); hotel?.closeOverlay(); station?.closeOverlay(); restaurant.closeOverlay(); closePanel(); } });
  market = initializeMarket(app, { inventory, getLanguage: () => selectedLanguage });
  venue = initializeVenue(app, { inventory });
  karaoke = initializeKaraoke(app, { inventory });
  mall = initializeMall(app, { inventory });
  hotel = initializeHotel(app, { inventory });
  station = initializeStation(app, { inventory, onExit: () => {practice.leave();showScene("map");game.returnToCenter();} });

  function exitInterior() {
    if(currentScene==='station'&&!station.requestExit())return;
    if (currentScene === "karaoke" && !karaoke.requestExit()) return;
    if (currentScene === "restaurant" && !restaurant.requestExit()) return;
    if (currentScene === "market" && !market.requestExit()) return;
    if (currentScene === "venue" && !venue.requestExit()) return;
    practice?.leave();
    restaurant.closeOverlay(); market.closeOverlay(); venue.closeOverlay(); karaoke.closeOverlay();
    mall.closeOverlay(); hotel.closeOverlay(); station.closeOverlay();
    showScene("map");
  }
  initializeInteriorExits(app, { onExit: exitInterior });
  const dialogueTriggers = initializeInteriorDialogueTriggers(app, { onTalk: () => currentScene === "mall" ? mall.openConcierge() : currentScene === "hotel" ? hotel.openDesk() : practice.open() });

  function openEncounter(name,passerbyId) {
    if (name === "restaurant") {
      closePanel();
      showScene("restaurant");
      restaurant.start();
      practice.prepare(name); dialogueTriggers.prepare(name);
      return;
    }
    if (name === "market") {
      closePanel();
      showScene("market");
      market.start();
      practice.prepare(name); dialogueTriggers.prepare(name);
      return;
    }
    if (["cafe", "bookstore", "pharmacy"].includes(name)) {
      closePanel();
      showScene("venue");
      venue.start(name);
      practice.prepare(name); dialogueTriggers.prepare(name);
      return;
    }
    if (name === "karaoke") {
      closePanel();
      showScene("karaoke");
      karaoke.start();
      practice.prepare(name); dialogueTriggers.prepare(name);
      return;
    }
    if (name === "shopping-mall") {
      closePanel();
      showScene("mall");
      mall.start();
      practice.prepare(name); dialogueTriggers.prepare(name);
      return;
    }
    if (name === "hotel") {
      closePanel();
      showScene("hotel");
      hotel.start();
      practice.prepare(name); dialogueTriggers.prepare(name);
      return;
    }
    if (name === "station") {
      closePanel();
      showScene("station");
      station.start();
      practice.prepare(name); dialogueTriggers.prepare(name);
      return;
    }

    const encounter = encounters[name];
    if (!encounter) return;

    const primary = app.querySelector("[data-dialogue-primary]");
    primary.textContent = encounter[selectedLanguage] || encounter.Japanese;
    primary.lang = { Japanese: "ja", Spanish: "es", French: "fr", German: "de", Chinese: "zh" }[selectedLanguage] || "ja";
    app.querySelector("[data-dialogue-translation]").textContent = encounter.en;
    openPanel("dialogue");
    if (name === "passerby") passerby.open(selectedLanguage,passerbyId);
  }

  const game = initializeGame(app, {
    onEncounter: openEncounter,
    isPaused: () => app.dataset.gamePaused==='true'||Boolean(app.querySelector('[data-journey-dialog][open]'))||inventory.isOpen() || practice?.isOpen() || activePanel !== null || currentScene !== "map" || !app.querySelector('[data-screen="game"]').classList.contains("is-active"),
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
    if(name==='bag')renderBag();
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
      if(activePanel.contains(document.activeElement))document.activeElement.blur();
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

    if(tripLoading.busy)return;
    if (languageButton) {
      selectedLanguage = languageButton.dataset.language;
      app.dataset.learningLanguage = selectedLanguage;
      playerState.restartJourney(selectedLanguage);
      playerState.setPaused(true);
      app.querySelectorAll("[data-selected-language]").forEach((label) => {
        label.textContent = { Japanese: "日本語", Spanish: "Español", French: "Français", German: "Deutsch", Chinese: "中文" }[selectedLanguage] || selectedLanguage;
      });
      tripLoading.start(()=>{showScene("map");showScreen("game");game.reset();playerState.setPaused(false);});
      return;
    }

    if (encounterButton) {
      if(encounterButton.dataset.encounter==='passerby'){game.interact(encounterButton);return;}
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
      "go-home": exitToWelcome,
      "close-panel": closePanel,
      "game-interact": game.interact,
    };

    actions[actionButton.dataset.action]?.();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (inventory.isOpen()) return;
    if (practice?.close()) return;
    if (activePanel) closePanel();
    else if (currentScene === "restaurant" && restaurant.closeOverlay()) return;
    else if (currentScene === "market" && market.closeOverlay()) return;
    else if (currentScene === "venue" && venue.closeOverlay()) return;
    else if (currentScene === "karaoke" && karaoke.closeOverlay()) return;
    else if (currentScene === "mall" && mall.closeOverlay()) return;
    else if (currentScene === "hotel" && hotel.closeOverlay()) return;
    else if (currentScene === "station" && station.closeOverlay()) return;
    else if (currentScene !== "map") return;
  });

  renderBag();
  playerState.subscribe(({ journey }) => {
    if (!journey.active && journey.acknowledged && app.querySelector('[data-screen="game"]').classList.contains("is-active")) { journeyUI.close(); showScreen("welcome"); }
  });
  const savedJourney = playerState.snapshot().journey;
  if (savedJourney.active || (["failed","won"].includes(savedJourney.status) && !savedJourney.acknowledged)) {
    selectedLanguage = savedJourney.language; app.dataset.learningLanguage = selectedLanguage;
    app.querySelectorAll("[data-selected-language]").forEach((label) => { label.textContent = { Japanese:"日本語", Spanish:"Español", French:"Français", German:"Deutsch", Chinese:"中文" }[selectedLanguage] || selectedLanguage; });
    showScreen("game"); game.reset(); playerState.sync();
  }
}
