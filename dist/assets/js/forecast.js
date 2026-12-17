import { byId, formatCurrency, selectAll, setActive } from "./dom.js";

const DAYS_IN_FORECAST = 30;
const FIELD_IDS = ["opening", "income", "payments", "delay"];
const INITIAL_VALUES = {
  opening: 120000,
  income: 170000,
  payments: 245000,
  delay: 0,
};
const INCOME_WEIGHTS = [0.3, 0.42, 0.28];
const PAYMENT_DAYS = [3, 8, 12, 18, 25, 29];
const PAYMENT_WEIGHTS = [0.1, 0.14, 0.25, 0.18, 0.2, 0.13];
const MODE_TITLES = {
  balance: "Динаміка залишку",
  flows: "Коли гроші приходять і йдуть",
  risk: "Коли залишок стає ризиковим",
};

const state = {
  mode: "balance",
  selectedDay: 12,
};

function readNumber(id) {
  return Math.max(0, Number(byId(id)?.value) || 0);
}

function calculateForecast() {
  const openingBalance = readNumber("opening");
  const totalIncome = readNumber("income");
  const totalPayments = readNumber("payments");
  const delay = readNumber("delay");
  const incomeDays = [5 + delay, 13 + delay, 22 + delay];
  const forecast = [];
  let balance = openingBalance;

  for (let day = 1; day <= DAYS_IN_FORECAST; day += 1) {
    let inflow = 0;
    let outflow = 0;

    incomeDays.forEach((incomeDay, index) => {
      if (incomeDay === day) inflow += totalIncome * INCOME_WEIGHTS[index];
    });

    PAYMENT_DAYS.forEach((paymentDay, index) => {
      if (paymentDay === day) {
        outflow += totalPayments * PAYMENT_WEIGHTS[index];
      }
    });

    balance += inflow - outflow;
    forecast.push({ day, balance, inflow, outflow });
  }

  return forecast;
}

function createLinePath(values, minimum, maximum, width = 650, height = 215) {
  const range = Math.max(1, maximum - minimum);

  return values
    .map((value, index) => {
      const x = 20 + (index * (width - 40)) / (DAYS_IN_FORECAST - 1);
      const y = 20 + ((maximum - value) / range) * (height - 40);
      return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function renderChart(forecast, minimum, maximum) {
  const chart = byId("mainChart");
  const values = forecast.map(({ balance }) => balance);
  const range = Math.max(1, maximum - minimum);
  const y = (value) => 20 + ((maximum - value) / range) * 175;
  const zeroLineY = y(0);
  let svg = `
    <defs>
      <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
        <stop stop-color="#75b88a" stop-opacity=".35" />
        <stop offset="1" stop-color="#75b88a" stop-opacity="0" />
      </linearGradient>
    </defs>`;

  for (let index = 0; index < 5; index += 1) {
    const gridY = 20 + index * 43.75;
    svg += `<line x1="20" x2="630" y1="${gridY}" y2="${gridY}" stroke="#dce6db" stroke-dasharray="4 5" />`;
  }

  svg += `<line x1="20" x2="630" y1="${zeroLineY}" y2="${zeroLineY}" stroke="#d47e73" stroke-width="2" stroke-dasharray="7 5" />`;

  if (state.mode === "flows") {
    const peak = Math.max(
      1,
      ...forecast.flatMap(({ inflow, outflow }) => [inflow, outflow]),
    );

    forecast.forEach(({ inflow, outflow }, index) => {
      const x = 20 + index * 20.2;
      const inflowHeight = (inflow / peak) * 165;
      const outflowHeight = (outflow / peak) * 165;

      svg += `<rect x="${x}" y="${205 - inflowHeight}" width="7" height="${inflowHeight}" rx="2" fill="#4e9c69" />`;
      svg += `<rect x="${x + 8}" y="${205 - outflowHeight}" width="7" height="${outflowHeight}" rx="2" fill="#d88779" />`;
    });
  } else {
    const path = createLinePath(values, minimum, maximum);
    const stroke = state.mode === "risk" ? "#d17d6c" : "#39895b";

    svg += `<path d="${path} L606 205 L20 205 Z" fill="url(#area)" />`;
    svg += `<path class="line-anim" d="${path}" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />`;

    forecast.forEach(({ balance }, index) => {
      if (balance >= 0) return;

      const x = 20 + (index * 610) / (DAYS_IN_FORECAST - 1);
      svg += `<circle cx="${x}" cy="${y(balance)}" r="4.2" fill="#d76e64" stroke="white" stroke-width="1.5" />`;
    });
  }

  [1, 10, 20, 30].forEach((day) => {
    const x = 20 + ((day - 1) * 610) / (DAYS_IN_FORECAST - 1);
    svg += `<text x="${x}" y="240" fill="#7d8e7f" font-size="11" text-anchor="middle">${day}</text>`;
  });

  svg += `<text x="628" y="${Math.max(13, zeroLineY - 7)}" text-anchor="end" fill="#c26b61" font-size="10">0 ₴</text>`;
  chart.innerHTML = svg;
}

function renderCalendar(forecast, maximum) {
  const days = byId("days");
  const dayDetail = byId("dayDetail");

  days.innerHTML = forecast
    .map(({ day, balance }) => {
      const riskClass = balance < 0 ? "risk" : balance < maximum * 0.16 ? "low" : "";
      const selectedClass = state.selectedDay === day ? "selected" : "";

      return `<button class="day ${riskClass} ${selectedClass}" data-day="${day}" title="День ${day}: ${formatCurrency(balance)}">${day}</button>`;
    })
    .join("");

  selectAll("[data-day]", days).forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedDay = Number(button.dataset.day);
      renderForecast();
    });
  });

  const selected = forecast[state.selectedDay - 1];
  dayDetail.innerHTML = `<b>День ${state.selectedDay}:</b> ${formatCurrency(selected.balance)} · надходження ${formatCurrency(selected.inflow)} · платежі ${formatCurrency(selected.outflow)}`;
}

function renderWaterfall(forecast) {
  const waterfall = byId("wf");
  const summary = byId("wfValue");
  const openingBalance = readNumber("opening");
  const totalIncome = forecast.reduce((sum, { inflow }) => sum + inflow, 0);
  const totalPayments = forecast.reduce((sum, { outflow }) => sum + outflow, 0);
  const closingBalance = forecast.at(-1).balance;
  const values = [openingBalance, totalIncome, totalPayments, Math.abs(closingBalance)];
  const labels = ["Старт", "Надходж.", "Платежі", "Фініш"];
  const colors = [
    "#547c61",
    "#6cae77",
    "#d68a7b",
    closingBalance < 0 ? "#c96259" : "#335d40",
  ];
  const peak = Math.max(1, ...values);

  waterfall.innerHTML = values
    .map(
      (value, index) => `
        <div class="wf-col">
          <div class="bar" style="--h:${Math.max(5, (value / peak) * 95)}px;--c:${colors[index]}"></div>
          <small>${labels[index]}</small>
        </div>`,
    )
    .join("");

  const closingColor = closingBalance < 0 ? "#c96259" : "#317c4b";
  summary.innerHTML = `Підсумковий залишок: <b style="color:${closingColor}">${formatCurrency(closingBalance)}</b>. Надходження після 30-го дня в підсумок не включені.`;
}

function renderForecast() {
  const forecast = calculateForecast();
  const balances = forecast.map(({ balance }) => balance);
  const minimum = Math.min(0, ...balances);
  const maximum = Math.max(1, ...balances);
  const riskDays = forecast.filter(({ balance }) => balance < 0).length;

  byId("delayValue").textContent = `${readNumber("delay")} днів`;
  byId("riskCount").textContent = `${riskDays} ризикових днів`;
  byId("graphTitle").textContent = MODE_TITLES[state.mode];

  renderChart(forecast, minimum, maximum);
  renderCalendar(forecast, maximum);
  renderWaterfall(forecast);
}

function resetForecast() {
  Object.entries(INITIAL_VALUES).forEach(([id, value]) => {
    byId(id).value = value;
  });

  state.mode = "balance";
  state.selectedDay = 12;

  const modeButtons = selectAll("[data-mode]");
  const balanceButton = modeButtons.find(({ dataset }) => dataset.mode === state.mode);
  setActive(modeButtons, balanceButton);
  renderForecast();
}

export function initForecast() {
  if (!byId("mainChart")) return;

  FIELD_IDS.forEach((id) => byId(id)?.addEventListener("input", renderForecast));

  const modeButtons = selectAll("[data-mode]");
  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.mode = button.dataset.mode;
      setActive(modeButtons, button);
      renderForecast();
    });
  });

  byId("reset")?.addEventListener("click", resetForecast);
  renderForecast();
}
