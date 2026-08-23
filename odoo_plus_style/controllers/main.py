# -*- coding: utf-8 -*-
"""Serve the logged-in user's uploaded interface font."""

import base64

from odoo import http
from odoo.http import request

FONT_MIMETYPES = {
    'woff2': 'font/woff2',
    'woff': 'font/woff',
    'ttf': 'font/ttf',
    'otf': 'font/otf',
}


class OpsUiFont(http.Controller):

    @http.route(
        '/odoo_plus_style/ui_font/<int:version>',
        type='http', auth='user', readonly=True,
    )
    def ui_font(self, version=0, **kwargs):
        """Return the current user's font file.

        Only ever serves the requester's own font -- ``version`` is a
        cache-busting path segment derived from the user's write_date and is
        deliberately not used to look anything up.
        """
        user = request.env.user
        if not user.ops_ui_font:
            return request.not_found()

        extension = (user.ops_ui_font_filename or '').rsplit('.', 1)[-1].lower()
        mimetype = FONT_MIMETYPES.get(extension, 'application/octet-stream')

        return request.make_response(
            base64.b64decode(user.ops_ui_font),
            headers=[
                ('Content-Type', mimetype),
                ('Cache-Control', f'private, max-age={http.STATIC_CACHE_LONG}, immutable'),
            ],
        )
