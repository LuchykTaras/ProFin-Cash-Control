export function select(selector, scope = document) {
  return scope.querySelector(selector);
}

export function selectAll(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

export function byId(id) {
  return document.getElementById(id);
}

export function setActive(elements, activeElement, className = "active") {
  elements.forEach((element) => {
    element.classList.toggle(className, element === activeElement);
  });
}

export function formatCurrency(value) {
  return `${Math.round(value).toLocaleString("uk-UA")} ₴`;
}
