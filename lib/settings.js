/** Track F: settings/consent skeleton. */
import { getDefaultSettings } from "./config.js";
export async function loadSettings() { return getDefaultSettings(); }
export async function saveSettings() { throw new Error("settings.saveSettings not implemented yet"); }
export async function clearApiKey() { throw new Error("settings.clearApiKey not implemented yet"); }
export async function resetSettings() { throw new Error("settings.resetSettings not implemented yet"); }
