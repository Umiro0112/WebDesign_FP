import { initializeUI } from "./ui.js?v=20261203-8";

const app = document.querySelector("#app");

if (app) {
  initializeUI(app);
  app.dataset.status = "ready";
}
