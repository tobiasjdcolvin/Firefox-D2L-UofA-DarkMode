# D2L Dark Mode

A small, homemade Firefox extension that adds a dark mode to D2L / Brightspace (set up for `d2l.arizona.edu`).

---

## Files

| File | What it does |
|---|---|
| `manifest.json` | Tells Firefox what the extension is, which sites it runs on, and which files to inject. |
| `dark.css` | Does the actual darkening. It inverts the colors of the whole page, then flips images, videos and iframes back so they look normal. |
| `content.js` | D2L builds much of its interface from web components that use **shadow DOM**, which normal CSS can't reach. This script finds every shadow DOM area on the page (including ones D2L loads later) and injects the "flip images back" rule into each one. |

### How it works

1. `html { filter: invert(...) hue-rotate(180deg); }` flips every color on the page: white becomes dark, dark text becomes light. The hue rotation keeps colors roughly the same hue, so blue stays blue-ish.
2. Images and videos get inverted a second time, which cancels out, so they look normal.
3. Iframes (lesson content) darken themselves, because the CSS is injected into every frame. The main page flips iframes back so they aren't darkened twice and end up white again.
4. `html` gets a dark background and `body` a white one (which inverts to dark). This keeps the area past the top and bottom of the page dark when you scroll too far.
5. `content.js` handles images inside D2L's components, such as course images and profile pictures, that the CSS can't reach.

---

## Installing

### Option A: Signed version (permanent, recommended)

1. Download the signed `.xpi` file (from this repo's Releases, or from the add-on's page on the Mozilla developer site).
   - In Firefox, clicking an `.xpi` link installs it immediately. To save the file instead, right-click the link and choose **Save Link As…**
2. Drag the `.xpi` into a Firefox window, or go to `about:addons` → gear icon → **Install Add-on From File**.
3. Click **Add** when prompted.
4. If D2L doesn't go dark, click the puzzle-piece icon in the toolbar, find **D2L Dark Mode**, and allow it on `d2l.arizona.edu`.

Do this on each computer. Firefox Sync does **not** sync unlisted add-ons.

### Option B: Temporary (for testing changes)

1. Go to `about:debugging` → **This Firefox**.
2. Click **Load Temporary Add-on…** and select `manifest.json`.
3. Allow site access through the puzzle-piece icon if needed, then refresh D2L.

A temporary add-on is removed when Firefox closes. Remove the signed version first if both are installed, so they don't apply on top of each other.

---

## Editing

After any change, while testing as a temporary add-on: go to `about:debugging` → click **Reload** on the extension → refresh the D2L page. Both steps are needed.

### Use it on a different school's D2L

In `manifest.json`, change the `matches` line to your school's D2L address (whatever is in the address bar):

```json
"matches": ["*://d2l.yourschool.edu/*", "*://*.brightspace.com/*"],
```

### Make it darker or lighter

In `dark.css`, change the number in the first rule, and change the `html` background to match so overscrolling stays seamless:

```css
html {
  filter: invert(0.91) hue-rotate(180deg);
  background: #171717 !important;
}
```

| invert | look | matching background |
|---|---|---|
| `0.85` | lighter gray | `#262626` |
| `0.9` | dark gray | `#1a1a1a` |
| `0.91` | dark gray | `#171717` |
| `0.95` | darker | `#0d0d0d` |
| `1` | pure black | `#000` |

(Background = `1 − invert`, as a gray. For example, `0.09 × 255 ≈ 23 = #17`.)

### An image looks like a photo negative

Every flip toggles an image between normal and negative, so a negative image has been flipped one time too many or one time too few.

1. Right-click the image → **Inspect**.
2. Look up the tree for a line that says `#shadow-root`. The tag just above it (it'll start with `d2l-`) is the component the image is in.
3. Add that tag to `dark.css`:
   ```css
   d2l-profile-image-base, d2l-some-other-tag {
     filter: invert(1) hue-rotate(180deg);
   }
   ```
4. If that makes it worse, remove the rule instead. The image was already being flipped by `content.js`.

The **Rules** panel in the Inspector shows every `filter:` applied to the selected element, which helps when tracking down double flips.

### Something stays white

- **Inside lesson content:** right-click → Inspect, find the `<iframe>` it's in, look at its `src`, and add that site to `matches` in `manifest.json`.
- **PDFs:** D2L draws PDF pages on `<canvas>`, so `canvas` is intentionally **left out** of the "flip back" lists in both `dark.css` and `content.js`. Adding it back makes PDFs white again.

---

## Publishing an update (signing)

Firefox only keeps unsigned extensions until it restarts, so changes have to be signed by Mozilla to install permanently. It's free and private.

1. Raise `"version"` in `manifest.json` (for example `1.0` → `1.1`). Mozilla rejects a version number it has already seen.
2. Select **the three files** (`manifest.json`, `dark.css`, `content.js`) and zip them. Zip the files themselves, **not the folder**, or Mozilla won't find `manifest.json`.
3. Go to [addons.mozilla.org/developers](https://addons.mozilla.org/developers/), open the add-on, and upload the zip as a **new version** (not a new add-on). For a brand-new add-on, choose **"On your own"** so it stays unlisted.
4. Once it's signed (usually minutes), go to **Manage Status & Versions**, open the version, and right-click the `.xpi` link → **Save Link As…**
5. Install the new `.xpi` on each computer. It replaces the old version.

The `browser_specific_settings` section in `manifest.json` is required for signing:

```json
"browser_specific_settings": {
  "gecko": {
    "id": "d2l-dark@yourname",
    "data_collection_permissions": { "required": ["none"] }
  }
}
```

The `id` must stay the same across versions, or Mozilla treats it as a different add-on. If you fork this repo, change it to your own ID.

---

## Known limitations

- **Brief light flash when pages load.** Firefox draws the page for a moment before an extension's CSS applies. The only full fix is Firefox's `userContent.css`, which applies CSS before the page draws, but that requires profile-folder setup and a Firefox restart after each edit.
- **Colors aren't exact.** This is an inversion, not a hand-made theme, so some colors (like brand colors) come out slightly shifted.
- **Charts drawn on `<canvas>`** appear inverted, since canvas is left alone so PDFs go dark.
- **D2L updates** can change component names, so a new image might occasionally show up as a negative. See "An image looks like a photo negative" above.
