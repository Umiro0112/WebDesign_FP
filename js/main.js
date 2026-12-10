import {initializePlayerAvatars} from './player-avatar.js?v=scale-83';
import { initializeUI } from "./ui.js?v=scale-83";
import { initializeStreetDecor } from './street-decor.js?v=tasks-64';
import {initializeNeighborhood} from './neighborhood.js?v=tasks-64';
import { initializeBuildingFacades } from './building-facades.js?v=scale-83';
import {initializeLocale} from './locale-core.js?v=scale-83';
import {initializeNightLighting} from './night-lighting.js?v=night-69';
import {initializeBackgroundMusic} from './background-music.js?v=music-62';
import {initializeHoverEnglish} from './hover-english.js?v=scale-83';
import {initializePhraseCollection} from './phrase-collection.js?v=scale-83';

const app = document.querySelector("#app");

if (app) {
  initializePlayerAvatars(app);
  initializeNeighborhood(app);
  initializeStreetDecor(app);
  initializeBuildingFacades(app);
  initializeLocale(app);
  initializeUI(app);
  initializeNightLighting(app);
  initializeBackgroundMusic(app);
  initializeHoverEnglish(app);
  initializePhraseCollection(app);
  app.dataset.status = "ready";
}
