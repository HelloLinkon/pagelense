# pageLense

Boilerplate **Google Chrome extension** in plain JavaScript.

- **Manifest V3** (required for new Chrome Web Store submissions)
- **No build step, no dependencies** — load the folder directly in Chrome
- Popup, options page, background service worker, and content script wired together
- `chrome.storage.sync` for settings, message passing between contexts

## Layout

```
manifest.json              Extension manifest (MV3)
background/
  service-worker.js        Event-driven background worker (ES module)
content/
  content.js               Injected into matching pages
  content.css              Styles injected into matching pages
popup/
  popup.html/.js/.css      Toolbar popup (chrome.action)
options/
  options.html/.js/.css    Full-page settings (options_page)
icons/
  icon-{16,32,48,128}.png  Generated from icons/icon.svg
package.json               Optional; only used for lint/format scripts
```

## Run it locally

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and select this folder
4. Click the extension's toolbar icon to open the popup

After editing files, click the **reload** (↻) button on the extension card.
Content-script changes also require reloading any already-open pages.

No `npm install` is needed to run the extension. `npm run check` (Node ≥ 18)
syntax-checks the JS files; `npm run lint` / `npm run format` fetch
ESLint/Prettier on demand.

## Manifest V3 notes

- **Background is a service worker**, not a persistent page. It has no DOM,
  can be killed at any time, and is restarted on events. Don't keep state in
  globals — use `chrome.storage`. Top-level `await` works in module workers.
- **Permissions**: request the minimum. `storage` + `activeTab` are enabled;
  add `host_permissions` only for sites you must read/modify, or use
  `optional_permissions` + `chrome.permissions.request()` at runtime.
- **No remote code**: all JS/CSS must ship in the extension. No `eval`, no
  loading scripts from the network. Page CSP does not apply to extension
  pages, but extension CSP still blocks inline `<script>`.
- **Content scripts** run in an isolated world (shared DOM, separate JS
  globals). Communicate with `chrome.runtime.sendMessage` / `onMessage`.
  Files loaded by a page must be declared in `web_accessible_resources`.
- **`chrome.*` APIs return promises in MV3** — `await` them. Prefer
  `chrome.action` (not `browserAction`), `chrome.scripting` (not `tabs.executeScript`).
- `"type": "module"` on the background worker enables `import`/`export`.
  Popup/options pages use `<script type="module">`.

## Where to build

- `background/service-worker.js` — react to events (`onInstalled`, `onMessage`,
  `onClicked`, `alarms`, …); keep it event-driven.
- `content/content.js` — page DOM work; keep matches in `manifest.json` narrow.
- `popup/popup.js` — quick actions; read/write settings via `chrome.storage`.
- `options/options.js` — full settings UI.

## Package for the store

`chrome://extensions` → **Pack extension**, or zip the folder (excluding
`node_modules`, `.git`, etc.) for upload. Icons at 16/32/48/128 are included.

See the official docs: <https://developer.chrome.com/docs/extensions>
