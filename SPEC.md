# .yash format specification, v0.1 (draft)

A `.yash` file describes an interactive, animated piece of media (an invitation, a card, a tiny story) as plain data. Any tool can read it, and no file can run code.

## 1. Basics
- Extension: `.yash`. Encoding: UTF-8 JSON. Provisional media type: `application/yash+json` (not registered).
- Everything is declarative. There is no scripting, by design: opening a stranger's file must be safe.
- Units: positions and sizes are percentages (0-100) of the scene, so files scale to any screen. Text size is in percent of scene width.

## 2. Document
```json
{ "yash": "0.1", "meta": { ... }, "scenes": [ ... ] }
```
| Field | Required | Meaning |
|---|---|---|
| `yash` | yes | Spec version, e.g. `"0.1"` |
| `meta.title` | yes | Human-readable title |
| `meta.author` | no | Author name |
| `meta.aspect` | no | `"W:H"`, default `"9:16"` |
| `meta.background` | no | Default scene color |
| `scenes` | yes | Non-empty array. The first scene is shown first |

## 3. Scenes
`{ "id": "cover", "background": "#d6246e", "elements": [ ... ] }`. `id` is required and unique. Only one scene is visible at a time.

## 4. Elements
Common fields: `type`, `id` (optional, unique, needed as a toggle target), `x`, `y` (top-left, %), `w`, `h` (%), `hidden` (bool), `anim`, `on`.

| `type` | Extra fields |
|---|---|
| `text` | `text`, `size` (default 6), `color`, `bold`, `align` (`left`/`center`/`right`) |
| `button` | same as `text`, plus `fill` (background) |
| `shape` | `shape` (`rect` default, `circle`), `fill` |
| `image` | `src` (`https:` or `data:image/...`), `alt` |

Colors are plain values only: hex, a color name, `rgb()/rgba()`, `hsl()/hsla()`. Gradients and `url()` are not allowed.

## 5. Animation
`"anim": { "name": "pop", "delay": 0.2, "duration": 0.8, "loop": false }`

Names: `fade`, `slide-up`, `pop` (play once) and `float`, `pulse` (loop by default). Animations restart each time a scene is shown. Viewers must skip animation when the user prefers reduced motion.

## 6. Interaction
`"on": { "tap": [ action, ... ] }`. Actions run in order.

| `do` | Fields | Effect |
|---|---|---|
| `goto` | `scene` | Show that scene |
| `toggle` | `target` | Show or hide the element with that `id` |
| `url` | `href` | Open a link (`http:`, `https:`, `mailto:`, `tel:` only) in a new tab |

## 7. Security rules for viewers
1. Never execute content from a file. Insert text with `textContent`, never as HTML.
2. Accept only the URL schemes and image sources listed above.
3. Accept only plain color values.
4. Ignore unknown fields, so files stay readable as the format grows.

## 8. Versioning and roadmap
Version 0.x may change. A viewer should warn, not fail, on a newer minor version. Planned: a ZIP container for bundled assets, audio, more actions and triggers, a JSON Schema.
