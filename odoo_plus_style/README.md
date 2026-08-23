# OdooPlusStyle

A backend theme for **Odoo 19 Community**. It replaces the purple top-navbar
layout with a dark, navy-based interface built around a collapsible left app
rail, and lets every user choose their own appearance without affecting anyone
else.

Independent of any business module — the only dependency is `web`.

---

## A genuinely dark backend

Odoo 19 Community ships the *scaffolding* for dark mode — the per-component
`*.dark.scss` patches and the `web.assets_web_dark` bundle — but not the dark
base palette that makes them work. Out of the box that bundle compiles with the
same `#f8f9fa` background as the light one.

OdooPlusStyle supplies the missing palette, prepended so it wins every
`!default` beneath it. The bundle therefore **compiles** dark rather than being
repainted afterwards — which is the only way to reach the greys Odoo bakes into
its compiled CSS as literals. Page backgrounds, sheets, lists, dialogs and menus
all follow.

Which bundle a user receives is decided per request by `ir.http.color_scheme()`,
so the light/dark split stays per user.

| Scheme | Surfaces | Bundle |
| --- | --- | --- |
| **Navy** | deep navy, blue accent ramp | dark |
| **Midnight** | near-black navy | dark |
| **Odoo Purple** | original light interface | light |

## Left app rail

- A 56px rail of app icons pinned to the left or right edge, replacing the top
  navbar on desktop.
- Hover expands it to 260px **over** the content, so nothing reflows as the
  pointer moves in and out.
- Menus cascade: an item with children folds and unfolds, and only on an
  explicit click. Grouping sections that carry no action render as inert labels
  rather than dead toggles.
- Messages, activities, notifications and the user menu sit at the foot of the
  rail as a standard horizontal Odoo systray strip, revealed by the same hover,
  with the user's avatar and name above them.
- Below the `md` breakpoint the rail steps aside and Odoo's own navbar and
  burger menu take over unchanged.

## Per-user preferences

A new **Appearance** tab in *My Preferences*:

- **Colour scheme** — Navy, Midnight or Odoo Purple.
- **App panel** — docked left or right.
- **Interface font** — upload a `woff2`, `woff`, `ttf` or `otf` file and it is
  applied across the backend for that user alone.

Settings live on the user record and are delivered through `session_info`, so
the theme lands on the first frame with no flash of the default colours.

## Installation

1. Place `odoo_plus_style` on your `addons_path`.
2. Restart Odoo, then **Apps → Update Apps List**.
3. Install **OdooPlusStyle**.
4. Hard-refresh the browser (`Ctrl+F5`) — asset bundles are cached per URL.

## Notes and limitations

- The brand accent is recompiled at SCSS level, which is **per database**. The
  light/dark choice and every runtime token remain per user.
- Navy and Midnight share one compiled dark bundle: they differ in rail and menu
  tint, while the page surfaces behind them are common to both.
- Odoo's own stylesheets pin light-mode colours as literals in a number of
  places (roughly 160 rules carry a near-black text colour). The ones that
  matter are corrected in `static/src/scss/theme_dark.scss`; that file is the
  intended home for any further corrections you find.

## Compatibility

Odoo **19.0** Community. Not tested against Enterprise, though nothing in the
module depends on it.

## Licence

**OPL-1** (Odoo Proprietary License). You may use and modify this
module, but not resell or redistribute it.
