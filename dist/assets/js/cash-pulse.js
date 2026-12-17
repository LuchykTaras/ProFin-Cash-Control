import { byId, formatCurrency, selectAll, setActive } from "./dom.js";

const DAYS = 30;
const CLIENT_PAYMENT = 125000;
const EXTRA_PAYMENTS = new Map([
  [5, 23000],
  [17, 28000],
]);

function calculateBalances(startingBalance, weeklyCosts, incomeDay) {
  const balances = [];
  let balance = startingBalance;

  for (let day = 1; day <= DAYS; day += 1) {
    balance -= weeklyCosts / 7;
    if (day === incomeDay) balance += CLIENT_PAYMENT;
    if (EXTRA_PAYMENTS.has(day)) balance -= EXTRA_PAYMENTS.get(day);
    balances.push(balance);
  }

  return balances;
}

export function initCashPulse() {
  const graph = byId("pulseGraph");
  const startingBalanceInput = byId("pulseStart");
  const weeklyCostsInput = byId("pulseCost");
  const incomeDayButtons = selectAll("[data-pulse-day]");
  let incomeDay = 8;

  if (!graph || !startingBalanceInput || !weeklyCostsInput) return;

  function render() {
    const startingBalance = Number(startingBalanceInput.value);
    const weeklyCosts = Number(weeklyCostsInput.value);
    const balances = calculateBalances(startingBalance, weeklyCosts, incomeDay);
    const minimum = Math.min(...balances);
    const maximum = Math.max(...balances, 0);
    const lowerBound = Math.min(minimum, 0);
    const padding = Math.max(20000, (maximum - lowerBound) * 0.12);
    const top = maximum + padding;
    const bottom = lowerBound - padding;
    const x = (index) => 35 + (index * 590) / (DAYS - 1);
    const y = (value) => 248 - ((value - bottom) / (top - bottom)) * 205;
    const path = balances
      .map(
        (value, index) =>
          `${index ? "L" : "M"}${x(index).toFixed(1)} ${y(value).toFixed(1)}`,
      )
      .join(" ");

    byId("pulseStartOut").textContent = formatCurrency(startingBalance);
    byId("pulseCostOut").textContent = formatCurrency(weeklyCosts);
    byId("pulseLine").setAttribute("d", path);
    byId("pulseArea").setAttribute(
      "d",
      `${path} L ${x(DAYS - 1)} 248 L 35 248 Z`,
    );

    let grid = "";
    for (let index = 0; index < 4; index += 1) {
      const gridY = 43 + index * 68;
      grid += `<line class="gridline" x1="35" y1="${gridY}" x2="625" y2="${gridY}" />`;
    }

    const zeroLineY = y(0);
    if (zeroLineY >= 40 && zeroLineY <= 248) {
      grid += `<line class="threshold" x1="35" y1="${zeroLineY}" x2="625" y2="${zeroLineY}" />`;
      grid += `<text x="40" y="${zeroLineY - 7}">0 ₴ · межа ризику</text>`;
    }

    [0, 6, 13, 20, 29].forEach((index) => {
      grid += `<text x="${x(index)}" y="273" text-anchor="middle">${index + 1} день</text>`;
    });
    byId("pulseGrid").innerHTML = grid;

    byId("pulseDots").innerHTML = balances
      .map((value, index) => {
        const isRiskStart =
          value < 0 && (index === 0 || balances[index - 1] >= 0);
        if (index % 5 !== 0 && !isRiskStart) return "";

        const className = value < 0 ? "dot-risk" : "dot";
        const radius = value < 0 ? 6 : 4;
        return `<circle class="${className}" cx="${x(index)}" cy="${y(value)}" r="${radius}"><title>День ${index + 1}: ${formatCurrency(value)}</title></circle>`;
      })
      .join("");

    const riskDays = balances.filter((value) => value < 0).length;
    byId("pulseMin").textContent = formatCurrency(minimum);
    byId("pulseRisk").textContent = riskDays;
    byId("pulseEnd").textContent = formatCurrency(balances.at(-1));
    byId("pulseMessageTitle").textContent = riskDays
      ? "Є ризикові дні — варто діяти завчасно"
      : "Прогноз без від’ємного залишку";
    byId("pulseMessage").textContent = riskDays
      ? `У цьому сценарії ${riskDays} дн. із прогнозованим дефіцитом. Перевірте дату надходження, черговість платежів і доступний резерв.`
      : "У цьому прикладі залишок не опускається нижче нуля. Перевіряйте прогноз при зміні планових сум і дат.";
  }

  [startingBalanceInput, weeklyCostsInput].forEach((input) => {
    input.addEventListener("input", render);
  });

  incomeDayButtons.forEach((button) => {
    button.addEventListener("click", () => {
      incomeDay = Number(button.dataset.pulseDay);
      setActive(incomeDayButtons, button);
      render();
    });
  });

  render();
}
