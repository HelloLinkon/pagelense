/** Track B offscreen document. DOM parsing/PDF extraction lives here. */
import { MESSAGE_TYPES } from "../lib/messaging.js";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === MESSAGE_TYPES.OFFSCREEN_PING) {
    sendResponse({ ok: true, pong: true });
    return false;
  }
  if (message?.type === MESSAGE_TYPES.OFFSCREEN_EXTRACT_HTML) {
    // Real extraction in task 3.3.
    sendResponse({ ok: false, error: "HTML extraction not implemented yet" });
    return false;
  }
  if (message?.type === MESSAGE_TYPES.OFFSCREEN_EXTRACT_PDF) {
    sendResponse({ ok: false, error: "PDF extraction not implemented yet" });
    return false;
  }
  return false;
});
