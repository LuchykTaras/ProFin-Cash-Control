import { byId, selectAll, setActive } from "./dom.js";

const EVENT_STATES = [
  {
    title: "01 число · 40 000 ₴",
    description:
      "Стартовий залишок позитивний. Наступні платежі можуть створити дефіцит ще до надходження грошей.",
    coordinates: [18, 38],
  },
  {
    title: "08 число · −15 000 ₴",
    description:
      "Після обов’язкового платежу виникає від’ємний залишок. Саме тут потрібне управлінське рішення.",
    coordinates: [130, 92],
  },
  {
    title: "12 число · −35 000 ₴",
    description:
      "Операційні витрати поглиблюють тимчасовий дефіцит. Ризик триває до очікуваного надходження.",
    coordinates: [244, 117],
  },
  {
    title: "16 число · 40 000 ₴",
    description:
      "Надходження повертає залишок у плюс. Підсумок позитивний, але ризикові дні вже були.",
    coordinates: [366, 18],
  },
];

const FLOW_SCENARIOS = {
  base: {
    name: "За планом",
    description:
      "Після двох платежів виникає тимчасовий дефіцит, який закривається надходженням 16 числа.",
    values: [40, -15, -35, 40, 33, 52],
  },
  late: {
    name: "Оплата затримується",
    description:
      "Якщо клієнт заплатить пізніше, від’ємний залишок зберігається довше. Потрібно переглянути дати платежів.",
    values: [40, -15, -35, -35, -42, 52],
  },
  early: {
    name: "Оплата надходить раніше",
    description:
      "Раніше надходження зменшує кількість ризикових дат, але не замінює регулярного контролю.",
    values: [40, 60, 40, 40, 33, 52],
  },
};

const FLOW_DAYS = ["01", "08", "12", "16", "22", "30"];

function initEventTimeline() {
  const buttons = selectAll("[data-event]");
  const title = byId("scenario-event-title");
  const description = byId("scenario-event-copy");
  const dot = byId("scenario-dot");

  if (!buttons.length || !title || !description || !dot) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const eventState = EVENT_STATES[Number(button.dataset.event)];
      if (!eventState) return;

      setActive(buttons, button);
      title.textContent = eventState.title;
      description.textContent = eventState.description;
      dot.setAttribute("cx", eventState.coordinates[0]);
      dot.setAttribute("cy", eventState.coordinates[1]);
    });
  });
}

function renderFlowScenario(scenarioId) {
  const scenario = FLOW_SCENARIOS[scenarioId];
  const bars = byId("scenario-bars");
  const readout = byId("flow-mode-description");

  if (!scenario || !bars || !readout) return;

  bars.replaceChildren(
    ...scenario.values.map((value, index) => {
      const bar = document.createElement("div");
      const label = document.createElement("span");
      const amount = document.createElement("i");

      bar.className = `scenario-bar${value < 0 ? " risk" : ""}`;
      bar.style.height = `${(Math.abs(value) / 65) * 125 + 12}px`;
      label.textContent = `${FLOW_DAYS[index]} д.`;
      amount.textContent = `${value > 0 ? "+" : ""}${value} тис.`;
      bar.append(amount, label);
      return bar;
    }),
  );

  byId("flow-mode-description")?.querySelector("strong").replaceChildren(scenario.name);
  byId("flow-mode-description")
    ?.querySelector("p")
    .replaceChildren(scenario.description);
}

function initFlowScenarios() {
  const buttons = selectAll("[data-flow-mode]");
  if (!buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      setActive(buttons, button);
      renderFlowScenario(button.dataset.flowMode);
    });
  });

  renderFlowScenario("base");
}

export function initScenarioInsights() {
  initEventTimeline();
  initFlowScenarios();
  initReadinessChecklist();
}
