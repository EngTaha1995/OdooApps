{
    'name': 'OdooPlusStyle',
    'summary': 'Navy backend theme, left app rail and per-user appearance settings',
    'description': """
OdooPlusStyle
=============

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
    'company': 'IBN Global',
    'maintainer': 'IBN Global',
    'version': '1.1',
    'category': 'Theme/Backend',
    'Price':4.99,
    'currency':'USD'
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
    'installable': True,
    'application': False,
    'auto_install': False,
    'license': 'LGPL-3',
}
