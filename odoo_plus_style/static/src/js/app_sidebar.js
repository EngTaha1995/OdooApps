/** @odoo-module **/
// =====================================================================
//  Odoo Plus Style left app rail.
//
//  Replaces the top navbar on desktop. Collapsed it is a strip of app
//  icons; hovering widens it over the content to reveal labels. Menus
//  are a cascading tree: every node with children folds/unfolds, and
//  only ever on an explicit click.
//
//  The systray (messages, activities, notifications, preferences) is
//  re-hosted at the foot of the rail and revealed by the same hover that
//  expands it -- laid out horizontally, the geometry those components
//  were built for. Below md the rail hides and the stock navbar takes
//  over, so items are never mounted twice.
// =====================================================================

import { Component, onWillUnmount, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { ErrorHandler } from "@web/core/utils/components";
import { user } from "@web/core/user";
import { imageUrl } from "@web/core/utils/urls";

const systrayRegistry = registry.category("systray");

export class OpsAppSidebar extends Component {
    static template = "odoo_plus_style.AppSidebar";
    static components = { ErrorHandler };
    static props = {};

    setup() {
        this.menuService = useService("menu");
        this.ui = useState(useService("ui"));

        this.userName = user.name;
        this.avatarUrl = imageUrl("res.partner", user.partnerId, "avatar_128", {
            unique: user.writeDate,
        });

        this.state = useState({
            // true while the pointer is over the rail
            expanded: false,
            // ids of every unfolded node, at any depth
            openIds: [],
        });

        const rerender = () => this.render();
        this.env.bus.addEventListener("MENUS:APP-CHANGED", rerender);
        systrayRegistry.addEventListener("UPDATE", rerender);
        onWillUnmount(() => {
            this.env.bus.removeEventListener("MENUS:APP-CHANGED", rerender);
            systrayRegistry.removeEventListener("UPDATE", rerender);
        });

    }

    get apps() {
        return this.menuService.getApps();
    }

    get currentApp() {
        return this.menuService.getCurrentApp();
    }

    get systrayItems() {
        return systrayRegistry
            .getEntries()
            .map(([key, value]) => ({ key, ...value }))
            .filter((item) => ("isDisplayed" in item ? item.isDisplayed(this.env) : true))
            .reverse();
    }

    handleItemError(error, item) {
        // Drop the faulty systray item rather than taking the rail down.
        item.isDisplayed = () => false;
        Promise.resolve().then(() => {
            throw error;
        });
    }

    /**
     * Children of any node. getMenuAsTree caches childrenTree on the menu
     * object, so repeated calls during a render are cheap.
     */
    childrenOf(node) {
        return this.menuService.getMenuAsTree(node.id).childrenTree || [];
    }

    hasChildren(node) {
        return this.childrenOf(node).length > 0;
    }

    isOpen(node) {
        return this.state.openIds.includes(node.id);
    }

    /**
     * A pure grouping header: it has children but nothing to navigate to.
     * Odoo uses these purely to label a block of menu items ("Operations",
     * "Configuration"...). They are not clickable, so they must not become
     * cascade toggles either -- their children render inline instead.
     *
     * An app is never a section: its id equals its appID, and Odoo gives it
     * the action of its first actionable descendant.
     */
    isSectionHeader(node) {
        return this.hasChildren(node) && !node.actionID && node.id !== node.appID;
    }

    /** Only clickable nodes with children fold and unfold. */
    isCascadable(node) {
        return this.hasChildren(node) && !this.isSectionHeader(node);
    }

    isActiveApp(app) {
        return this.currentApp && this.currentApp.id === app.id;
    }

    /**
     * Apps carry either a base64 image (webIconData) or a
     * "iconClass,color,backgroundColor" triplet (webIcon).
     */
    iconOf(app) {
        if (app.webIconData) {
            return { isImage: true, src: app.webIconData };
        }
        const [iconClass, color, backgroundColor] = (app.webIcon || "").split(",");
        return {
            isImage: false,
            iconClass: iconClass || "fa fa-th-large",
            style: `color: ${color || "#fff"}; background-color: ${backgroundColor || "#2d4470"};`,
        };
    }

    hrefOf(node) {
        return node.actionID ? `/odoo/${node.actionPath || "action-" + node.actionID}` : "#";
    }

    /**
     * Cascading tree behaviour: a clickable node with children folds and
     * unfolds, a leaf navigates, and a grouping header does neither.
     * Nothing ever unfolds on its own.
     */
    onNodeClick(node) {
        if (this.isCascadable(node)) {
            const open = this.state.openIds;
            const at = open.indexOf(node.id);
            if (at === -1) {
                open.push(node.id);
            } else {
                open.splice(at, 1);
            }
            return;
        }
        if (node.actionID) {
            this.menuService.selectMenu(node);
        }
    }
}

registry.category("main_components").add("odoo_plus_style.AppSidebar", {
    Component: OpsAppSidebar,
});
