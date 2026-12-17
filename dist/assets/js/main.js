import { initCashPulse } from "./cash-pulse.js";
import { initForecast } from "./forecast.js";
import { initLeadForm } from "./lead-form.js";
import { initWorkspaceNavigation } from "./navigation.js";
import { initRevealAnimations } from "./reveal.js";
import { initScenarioInsights } from "./scenario-insights.js";
import { initTimeline } from "./timeline.js";

function initializeSite() {
  initWorkspaceNavigation();
  initRevealAnimations();
  initTimeline();
  initForecast();
  initLeadForm();
  initScenarioInsights();
  initCashPulse();
}

initializeSite();
