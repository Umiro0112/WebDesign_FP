import { initializeUI } from "./ui.js?v=mobile-66";
import { initializeStreetDecor } from './street-decor.js?v=tasks-64';
import {initializeNeighborhood} from './neighborhood.js?v=tasks-64';
import { initializeBuildingFacades } from './building-facades.js?v=lights-38';
import {initializeLocale} from './locale-core.js?v=stay-36';
import {initializeNightLighting} from './night-lighting.js?v=lights-39';
import {initializeBackgroundMusic} from './background-music.js?v=music-62';
import {initializeHoverEnglish} from './hover-english.js?v=gloss-61';
import {initializePhraseCollection} from './phrase-collection.js?v=collection-57';

const app = document.querySelector("#app");

if (app) {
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
