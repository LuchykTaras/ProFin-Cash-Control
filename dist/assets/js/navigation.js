import { selectAll } from "./dom.js";

const PANEL_IDS = ["problem", "demo", "how"];

function panelFromHash(hash) {
  const id = hash.replace("#", "");
  if (PANEL_IDS.includes(id)) return id;
  if (id === "versions") return "how";
  if (id === "live") return "demo";
  return null;
}

export function initWorkspaceNavigation() {
  const tabs = selectAll("[data-panel]");
  const panels = selectAll("[data-workspace-panel]");

  if (!tabs.length || !panels.length) return;

  function showPanel(id) {
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.workspacePanel !== id;
    });

    tabs.forEach((tab) => {
      const isActive = tab.dataset.panel === id;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showPanel(tab.dataset.panel));
  });

  selectAll(
    'a[href="#problem"], a[href="#demo"], a[href="#how"], a[href="#versions"], a[href="#live"]',
  ).forEach((link) => {
    link.addEventListener("click", () => {
      const panelId = panelFromHash(link.hash);
      if (panelId) showPanel(panelId);
    });
  });

  const initialPanel = panelFromHash(window.location.hash);
  if (initialPanel) showPanel(initialPanel);
}
