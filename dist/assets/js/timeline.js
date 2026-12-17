import { byId, selectAll, setActive } from "./dom.js";

const SCENARIOS = {
  late: {
    day: "16",
    position: "78%",
    message:
      "До надходження бракує <b>35 000 ₴</b>. Потрібно завчасно вирішити, як покрити цей проміжок.",
  },
  early: {
    day: "10",
    position: "39%",
    message:
      "Кошти приходять до платежу. Після оплати залишається <b>40 000 ₴</b>.",
  },
  same: {
    day: "12",
    position: "48%",
    message:
      "Надходження та платіж заплановані на одну дату. Важливо перевірити порядок їх фактичного зарахування.",
  },
};

export function initTimeline() {
  const buttons = selectAll("[data-timeline]");
  const incomeDay = byId("incomeDay");
  const incomeEvent = byId("incomeEvent");
  const result = byId("timelineResult");

  if (!buttons.length || !incomeDay || !incomeEvent || !result) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const scenario = SCENARIOS[button.dataset.timeline];
      if (!scenario) return;

      setActive(buttons, button);
      incomeDay.textContent = scenario.day;
      incomeEvent.style.left = scenario.position;
      result.innerHTML = scenario.message;
    });
  });
}
