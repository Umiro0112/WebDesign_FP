import { initializeUI } from "./ui.js?v=songs-41";
import { initializeStreetDecor } from './street-decor.js?v=solid-25';
import { initializeBuildingFacades } from './building-facades.js?v=lights-38';
import {initializeLocale} from './locale-core.js?v=stay-36';
import {initializeNightLighting} from './night-lighting.js?v=lights-39';

const app = document.querySelector("#app");

if (app) {
  initializeStreetDecor(app);
  initializeBuildingFacades(app);
  initializeLocale(app);
  initializeUI(app);
  initializeNightLighting(app);
  app.dataset.status = "ready";
}
