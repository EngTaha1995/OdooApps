{
    'name': 'OdooPlusStyle',
<<<<<<< HEAD
    'summary': 'Navy backend theme, left app rail and per-user appearance settings',
=======
    'summary': 'Dark navy backend theme with a collapsible left app rail and per-user appearance settings',
>>>>>>> main
    'description': """
OdooPlusStyle
=============

<<<<<<< HEAD
Backend restyling, independent of any business module.

- Navy colour scheme across the whole backend, replacing the default purple
  at SCSS level so derived colours follow too.
- A collapsible left app rail with hover-to-expand and cascading menus,
  replacing the top navbar on desktop.
- The systray (activities, messages, user menu) re-hosted at the top of the rail.
- Navy radio styling in the user dropdown's presence selector.
- Per-user appearance preferences: colour scheme and an uploadable interface font.
""",
    'author': 'Taha Mohamed',
    'company': 'egstars',
    'maintainer': 'egstars',
    'version': '1.1',
    'category': 'Theme/Backend',
    'price': 4.99,
    'currency': 'USD',
=======
A backend theme for Odoo 19 Community. It replaces the purple top-navbar
layout with a dark, navy-based interface built around a collapsible left app
rail, and lets every user choose their own appearance without affecting
anyone else.

Independent of any business module - the only dependency is ``web``.


A genuinely dark backend
------------------------

Odoo 19 Community ships the scaffolding for dark mode - the per-component
``*.dark.scss`` patches and the ``web.assets_web_dark`` bundle - but not the
dark base palette that makes them work; out of the box that bundle compiles
with the same light background as the normal one. OdooPlusStyle supplies the
missing palette, so the bundle **compiles** dark instead of being repainted
afterwards. Page backgrounds, sheets, lists, dialogs and menus all follow,
including the greys Odoo bakes into its compiled CSS as literals.

Three colour schemes, chosen per user:

- **Navy** - deep navy surfaces with a blue accent ramp.
- **Midnight** - a near-black edition of the same family.
- **Odoo Purple** - the original light interface.


Left app rail
-------------

- A 56px rail of app icons pinned to the left or right edge, replacing the
  top navbar on desktop.
- Hovering expands it to 260px over the content, so nothing reflows as the
  pointer moves in and out.
- Menus cascade: an item with children folds and unfolds, and only ever on an
  explicit click. Grouping sections that carry no action render as inert
  labels rather than dead toggles.
- Messages, activities, notifications and the user menu sit at the foot of
  the rail as a standard horizontal Odoo systray strip, revealed by the same
  hover, with the user's avatar and name above them.
- Below the ``md`` breakpoint the rail steps aside and Odoo's own navbar and
  burger menu take over unchanged.


Per-user preferences
--------------------

A new **Appearance** tab in *My Preferences*:

- Colour scheme - Navy, Midnight or Odoo Purple.
- App panel docked left or right.
- An uploadable interface font (``woff2``, ``woff``, ``ttf`` or ``otf``)
  applied across the backend for that user alone.

Settings live on the user record and are delivered through ``session_info``,
so the theme lands on the first frame with no flash of the default colours,
and one person's choices never reach anyone else's session.


Notes
-----

- The brand accent is recompiled at SCSS level, which is per database. The
  light/dark choice and every runtime token remain per user.
- Navy and Midnight share one compiled dark bundle: they differ in rail and
  menu tint, while the page surfaces behind them are common to both.
""",
    'author': 'Taha Mohamed',
    'company': 'EGStars',
    'maintainer': 'EGStars',
    'version': '1.1',
    'category': 'Theme/Backend',
>>>>>>> main
    # Community-only, and deliberately just 'web'. user_menu.scss styles a
    # mail component (.o-mail-ImStatusDropdown) but purely by CSS selector,
    # so it degrades to a no-op when mail is absent rather than needing it.
    'depends': ['web'],
    'assets': {
        # Prepended so its non-!default assignments land before Odoo's own
        # primary_variables.scss and win, recolouring the derived palette.
        'web._assets_primary_variables': [
            ('prepend', 'odoo_plus_style/static/src/scss/primary_variables.scss'),
        ],
        # Prepended so it lands before this bundle's ('include',
        # 'web.assets_web') and wins every !default beneath it.
        'web.assets_web_dark': [
            ('prepend', 'odoo_plus_style/static/src/scss/dark_variables.scss'),
            'odoo_plus_style/static/src/scss/theme_dark.scss',
        ],
        'web.assets_backend': [
            'odoo_plus_style/static/src/scss/theme.scss',
            'odoo_plus_style/static/src/scss/navbar_color.scss',
            'odoo_plus_style/static/src/scss/app_sidebar.scss',
            'odoo_plus_style/static/src/scss/user_menu.scss',
            'odoo_plus_style/static/src/js/theme_service.js',
            'odoo_plus_style/static/src/js/app_sidebar.js',
            'odoo_plus_style/static/src/xml/app_sidebar.xml',
        ],
    },
    'data': [
        'views/res_users_views.xml',
    ],
<<<<<<< HEAD
    'installable': True,
    'application': False,
    'auto_install': False,
    'license': 'LGPL-3',
=======
    'price': 4.99,
    'currency': 'USD',
    'installable': True,
    'application': False,
    'auto_install': False,
    'license': 'OPL-1',
>>>>>>> main
}
