# Zayn | justzayn.com

The original Windows 98 desktop homepage, with social links, DokkaDoki,
streams, games and working web apps.

## Routes

- `/`: the restored retro homepage, with Heat loss survey, Pipe sizing,
  Cylinder sizing and QR generator shortcuts on the desktop and in My Links.
- `/desktop/`: the compatible retro desktop route, with the same apps and links.
- `/links/`: script-free social and web-app links with normal document scrolling.

Shortcuts open apps in a separate tab, keeping the desktop available. The About
window retains Zayn's surveying and renewables identity. Existing Twitch,
Overwatch, Spotify, Minesweeper, keyboard and window controls remain unchanged.
The original social preview is `img/og.png`. The previous business-card page and
its assets are retained in Git at `backup/before-retro-home-20261207`.
Restore that tree with a new commit, never a force push.

## Desktop extras

- `/links/` provides the same social destinations plus Steam in a script-free,
  normally scrolling page. It links back to the desktop and has its own canonical
  URL in the sitemap. A browser test checks that social destinations stay in sync.
- Each application has a maximise/restore control. Windows remain above the taskbar;
  Minesweeper keeps its original board size. Twitch can now restore to a smaller
  window on phones rather than being permanently fullscreen.
- Hover or focus the taskbar clock to see the local date. Escape dismisses the date
  tooltip. It updates with the clock, including across midnight.
- Twitch status refreshes every two minutes after the previous check completes.
  Hidden tabs skip network polling. A dismissible in-page notification appears on
  the first recognised live result, without starting the player or requesting
  browser notification permission. It is suppressed for the rest of that tab's
  session until a confirmed offline result re-arms it. If storage is blocked,
  suppression lasts for the current page only. Missed offline periods between
  checks cannot be inferred, so a later stream may not alert in a long-lived tab.
- An unavailable or malformed status is unknown, not offline or live. Requests time
  out after six seconds, and outages do not re-arm a previously shown notification.
  The direct Twitch link remains available. Browser tests use controlled response
  fixtures rather than claiming to verify a real live stream.

## Run locally

No build step or package installation is required. Start any static file server
from the repository root, for example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Quality checks

Run:

```sh
npm install
npx playwright install chromium
npm test
```

The Node suite checks document structure, window and focus-management hooks,
Content Security Policy, local module and asset references, external-link
safety, duplicate IDs, reduced-motion behavior, and Minesweeper keyboard
support. Playwright then exercises the important interactions in Chromium,
including focus restoration, taskbar state, CSP errors, keyboard play, and lazy
embeds. GitHub Actions runs both suites for pushes and pull requests.

For a release, also verify the page in a real browser at mobile and desktop
sizes. Test keyboard-only navigation, every simulated window, the About dialog,
external-service error states, and the browser console.

## Structure

- `index.html`: restored retro homepage and security/share metadata
- `home.css`: retained business-card stylesheet (not loaded by the retro page)
- `desktop/index.html`: compatible Windows 98 route
- `test/homepage.test.js`: homepage structure, CSP, asset and social-preview checks
- `test/browser/homepage.spec.js`: responsive, keyboard, no-JS and route regression checks
- `styles.css` — Windows 98 visual design and responsive styles
- `app.js` — lightweight application bootstrap, clock, CRT, and boot behavior
- `js/desktop.js` — windows, taskbar, Start menu, dragging, and focus management
- `js/overwatch.js` — Overwatch profile loading and safe rendering
- `js/minesweeper.js` — game state and pointer, touch, and keyboard controls
- `js/media.js` — Twitch, Spotify, and games launch behavior
- `js/twitch-status.js`: bounded polling and session-scoped live notifications
- `links/index.html`: script-free social links
- `test/browser/extras.spec.js`: desktop extras, failure cases and local screenshots
- `img/` — local images and icons
- `test/site.test.js` — dependency-free quality checks
- `test/browser/site.spec.js` — browser-level interaction and CSP checks
- `playwright.config.js` — local Chromium test server and runner configuration

## External services

The page connects to:

- OverFast API for the public Overwatch profile summary
- DecAPI for public Twitch status and game information
- Twitch and Spotify for embedded players
- GoatCounter for privacy-friendly traffic analytics

The Content Security Policy in `index.html` and `desktop/index.html` allow-lists these services. Update
the policy deliberately if an integration host changes.

## Keyboard controls

Use Tab to reach desktop icons, window controls, and taskbar buttons. The Start
menu supports Up, Down, Home, End, and Escape. In Minesweeper, use the arrow
keys to move between cells, Enter or Space to reveal a cell, and F to flag or
unflag it.

## Deployment

The repository is intended for static hosting with the custom domain in
`CNAME`. Deployment should publish the repository contents without a build
step. Confirm `justzayn.com`, `www.justzayn.com`, and `localhost` remain valid
Twitch embed parents if the hosting domain changes.
