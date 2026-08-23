# -*- coding: utf-8 -*-
"""Ship the current user's appearance preferences with the session.

Putting them in session_info means the theme is applied on the very first
frame, instead of flashing the default colours while an RPC round-trips.
"""

from odoo import models


class IrHttp(models.AbstractModel):
    _inherit = 'ir.http'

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
