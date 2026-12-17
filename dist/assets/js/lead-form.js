import { byId, selectAll, setActive } from "./dom.js";

const CHANNEL_SETTINGS = {
  email: {
    label: "Email",
    type: "email",
    placeholder: "name@example.com",
    autocomplete: "email",
  },
  telegram: {
    label: "Telegram username",
    type: "text",
    placeholder: "@username",
    autocomplete: "off",
  },
};

export function initLeadForm() {
  const form = byId("leadForm");
  const contact = byId("contact");
  const contactLabel = byId("contactLabel");
  const message = byId("formMsg");
  const channelButtons = selectAll("[data-channel]");
  let currentChannel = "email";

  if (!form || !contact || !contactLabel || !message) return;

  function selectChannel(button) {
    const channel = button.dataset.channel;
    const settings = CHANNEL_SETTINGS[channel];
    if (!settings) return;

    currentChannel = channel;
    setActive(channelButtons, button);
    contactLabel.textContent = settings.label;
    contact.type = settings.type;
    contact.placeholder = settings.placeholder;
    contact.autocomplete = settings.autocomplete;
    contact.value = "";
    message.textContent = "";
  }

  channelButtons.forEach((button) => {
    button.addEventListener("click", () => selectChannel(button));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const contactValue = contact.value.trim();

    if (
      currentChannel === "telegram" &&
      !/^@[A-Za-z0-9_]{5,32}$/.test(contactValue)
    ) {
      message.textContent =
        "Вкажіть коректний Telegram username, наприклад @username.";
      return;
    }

    message.textContent =
      "Це демонстраційна форма. Дані не надсилаються, а видачу шаблону потрібно підключити перед запуском.";
  });
}
