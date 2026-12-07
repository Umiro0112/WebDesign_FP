import { initializeUI } from "./ui.js?v=20261207-3";

const app = document.querySelector("#app");

if (app) {
  initializeUI(app);
  app.dataset.status = "ready";
}
