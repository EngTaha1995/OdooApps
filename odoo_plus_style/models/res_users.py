# -*- coding: utf-8 -*-
"""Per-user appearance preferences: colour scheme and interface font.

Both live on res.users rather than in system settings so each person can
change their own look without affecting anyone else -- in particular a
malformed font upload can only break the uploader's session.
"""

from odoo import api, fields, models


class ResUsers(models.Model):
    _inherit = 'res.users'

    ops_color_scheme = fields.Selection(
        selection=[
            ('navy', 'Navy'),
            ('midnight', 'Midnight (near-black navy)'),
            ('odoo', 'Odoo Purple'),
        ],
        string='Colour Scheme',
        default='navy',
        required=True,
        help='Accent colour used across the backend: buttons, links, active '
             'rows, menus, the app rail and form widgets.',
    )
    ops_panel_position = fields.Selection(
        selection=[
            ('left', 'Left'),
            ('right', 'Right'),
        ],
        string='App Panel Position',
        default='left',
        required=True,
        help='Which edge of the screen the app rail is docked to.',
    )
    ops_ui_font = fields.Binary(
        string='Interface Font',
        attachment=True,
        help='Optional font file (woff2, woff, ttf or otf) applied to the '
             'whole backend for this user only.',
    )
    ops_ui_font_filename = fields.Char(string='Font Filename')
    ops_has_ui_font = fields.Boolean(
        string='Has Interface Font',
        compute='_compute_ops_has_ui_font',
        store=True,
        help='Stored so session_info can test for a font without loading the '
             'file itself on every page load.',
    )

    @api.depends('ops_ui_font')
    def _compute_ops_has_ui_font(self):
        for user in self:
            user.ops_has_ui_font = bool(user.ops_ui_font)

    @property
    def SELF_READABLE_FIELDS(self):
        return super().SELF_READABLE_FIELDS + [
            'ops_color_scheme', 'ops_panel_position', 'ops_ui_font',
            'ops_ui_font_filename', 'ops_has_ui_font',
        ]

    @property
    def SELF_WRITEABLE_FIELDS(self):
        return super().SELF_WRITEABLE_FIELDS + [
            'ops_color_scheme', 'ops_panel_position', 'ops_ui_font',
            'ops_ui_font_filename',
        ]
