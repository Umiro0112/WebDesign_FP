import { initializeUI } from "./ui.js?v=station-31";
import { initializeStreetDecor } from './street-decor.js?v=solid-25';
import { initializeBuildingFacades } from './building-facades.js?v=facades-26';
import {initializeLocale} from './locale-core.js?v=l10n-28';

const app = document.querySelector("#app");

if (app) {
  initializeStreetDecor(app);
  initializeBuildingFacades(app);
  initializeLocale(app);
  initializeUI(app);
  app.dataset.status = "ready";
}
