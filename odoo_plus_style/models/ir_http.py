# -*- coding: utf-8 -*-
"""Ship the current user's appearance preferences with the session.

Putting them in session_info means the theme is applied on the very first
frame, instead of flashing the default colours while an RPC round-trips.
"""

from odoo import models


class IrHttp(models.AbstractModel):
    _inherit = 'ir.http'

    # Schemes that want the dark-compiled bundle rather than the light one.
    OPS_DARK_SCHEMES = ('navy', 'midnight')

    def color_scheme(self):
        """Serve web.assets_web_dark to users on a dark scheme.

        Odoo decides light vs dark here, per request, and the webclient
        template picks the bundle from it. Routing the choice through this
        hook is what makes the whole backend -- body, sheets, tables, not
        just the surfaces we name -- follow the user's preference, and it
        stays per-user because it is evaluated per request.
        """
        if self.env.user.ops_color_scheme in self.OPS_DARK_SCHEMES:
            return 'dark'
        return super().color_scheme()

    def session_info(self):
        info = super().session_info()
        user = self.env.user
        info['ops_color_scheme'] = user.ops_color_scheme or 'navy'
        info['ops_panel_position'] = user.ops_panel_position or 'left'
        info['ops_ui_font_filename'] = user.ops_ui_font_filename or False
        if user.ops_has_ui_font:
            # write_date in the path busts the browser cache when the user
            # uploads a different font, so the response can be cached hard.
            version = user.write_date and int(user.write_date.timestamp()) or 0
            info['ops_ui_font_url'] = f'/odoo_plus_style/ui_font/{version}'
        else:
            info['ops_ui_font_url'] = False
        return info
