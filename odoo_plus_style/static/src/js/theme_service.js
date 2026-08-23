/** @odoo-module **/
// =====================================================================
//  Applies the user's appearance preferences (colour scheme + uploaded
//  interface font) as early as the webclient allows.
//
//  Both values ride along in session_info, so there is no RPC and no
//  flash of the default theme before the real one lands.
// =====================================================================

import { registry } from "@web/core/registry";
import { session } from "@web/session";

const FONT_FORMATS = {
    woff2: "woff2",
    woff: "woff",
    ttf: "truetype",
    otf: "opentype",
};

const STYLE_ID = "ops_ui_font_face";

export function applyOpsAppearance() {
    const root = document.documentElement;

    // --- Colour scheme -------------------------------------------------
    // Themes are plain CSS-variable blocks keyed off this attribute, so
    // switching is a single attribute write with no bundle rebuild.
    root.dataset.opsTheme = session.ops_color_scheme || "navy";

    // --- App rail side --------------------------------------------------
    root.dataset.opsPanel = session.ops_panel_position || "left";

    // --- Interface font -------------------------------------------------
    document.getElementById(STYLE_ID)?.remove();
    root.classList.remove("ops_custom_font");

    const url = session.ops_ui_font_url;
    if (!url) {
        return;
    }

    const extension = (session.ops_ui_font_filename || "").split(".").pop().toLowerCase();
    const format = FONT_FORMATS[extension];
    const src = format ? `url("${url}") format("${format}")` : `url("${url}")`;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
        "@font-face {",
        '    font-family: "OpsUserFont";',
        `    src: ${src};`,
        // Show fallback text immediately rather than blocking on the download.
        "    font-display: swap;",
        "}",
    ].join("\n");
    document.head.appendChild(style);
    root.classList.add("ops_custom_font");
}

export const opsAppearanceService = {
    start() {
        applyOpsAppearance();
    },
};

registry.category("services").add("ops_appearance", opsAppearanceService);
