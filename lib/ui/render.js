/** Track E: UI render helpers skeleton. */
export function renderDigest() { return document.createElement("div"); }
export function renderStateMessage(message) {
  const el = document.createElement("p");
  el.textContent = message;
  return el;
}
