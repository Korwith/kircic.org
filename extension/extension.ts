/*
 *   Copyright (c) 2026 Thaddeus MW.
 *
 */

// Entry point for the browser extension build (see extension/package.sh).
// Reuses the site's header, settings and search page, but leaves out
// every personal feature: home/photos, projects, codebase, history, notes,
// the snap.red link and the repo stats footer.
// The site classes are typed against PageManager/PageContent/PageSidebar,
// so the stand-ins below are cast where they are handed over.

class ExtensionManager {
    element: HTMLElement;
    header: PageHeader;
    sidebar: ExtensionSidebar;
    content: ExtensionContent;
    notifications: PageNotifications;

    constructor() {
        this.element = document.body;
        const manager: PageManager = this as unknown as PageManager;
        this.header = new PageHeader(manager);
        this.sidebar = new ExtensionSidebar(this);
        this.content = new ExtensionContent(this);
        this.notifications = new PageNotifications(manager);
    }

    public shiftView(force?: boolean): void {
        this.element.classList.toggle('shift', force);
    }
}

// sidebar holding the traffic buttons, the kircic.org link and the settings panel
// SidebarSegment reads `parent.sidebar` when the parent isn't a PageSidebar,
// so this points at itself
class ExtensionSidebar extends GlassPane {
    manager: ExtensionManager;
    sidebar: ExtensionSidebar = this;
    header: ExtensionSidebarHeader;
    center: ExtensionSidebarCenter;

    constructor(manager: ExtensionManager) {
        super();
        this.element.classList.add('sidebar');
        this.manager = manager;
        this.header = new ExtensionSidebarHeader(this);
        this.center = new ExtensionSidebarCenter(this);
        this.setParent(manager.element);
    }
}

// top of the sidebar: the site's traffic buttons, and only the kircic.org link (no snap.red)
class ExtensionSidebarHeader extends SidebarSegmentGroup {
    traffic: SidebarSegmentTraffic;
    links: ExtensionSidebarWebsites;

    constructor(sidebar: ExtensionSidebar) {
        super(sidebar as unknown as PageSidebar);
        this.element.classList.add('header');
        this.traffic = new SidebarSegmentTraffic(this as unknown as SidebarSegmentHeader);
        this.links = new ExtensionSidebarWebsites(this);
    }
}

class ExtensionSidebarWebsites extends SidebarSegment {
    kircic: ExtensionLinkKircic;

    constructor(parent: ExtensionSidebarHeader) {
        super(parent);
        this.element.classList.add('websites');
        this.kircic = new ExtensionLinkKircic(this);
    }
}

// the site's link points at '#home', which doesn't exist here, so this one leaves for the site
// (the icon path is also what gets icon/stack.svg packed, see extension/package.sh)
class ExtensionLinkKircic extends SidebarButtonLink {
    constructor(segment: SidebarSegment) {
        super(segment, { icon: '../icon/stack.svg' });
        this.setText('kircic.org');
        this.setHref('https://kircic.org');
    }
}

class ExtensionSidebarCenter extends SidebarSegmentGroup {
    settings: SidebarSegmentSettings;

    constructor(sidebar: ExtensionSidebar) {
        super(sidebar as unknown as PageSidebar);
        this.element.classList.add('center');
        this.settings = new SidebarSegmentSettings(this as unknown as SidebarSegmentCenter);
    }
}

// content area with the search page as the only page
class ExtensionContent extends PageElement {
    manager: ExtensionManager;
    pages: Record<string, Page> = {};
    current: string = 'search';
    search: SearchPage;

    constructor(manager: ExtensionManager) {
        super();
        this.manager = manager;
        this.element.classList.add('content');
        this.search = new SearchPage(this as unknown as PageContent);
        this.setParent(manager.element);
        this.search.toggle(true);
    }

    public registerPage(key: string, page: Page): void {
        this.pages[key] = page;
        page.setParent(this.element);
    }
}

// the toolbar popup shows this page in a frame (extension/popup.html loads index.html?embedded)
// sites refuse to load inside frames, so every link and search opens in a new tab instead
class ExtensionEmbed {
    public static readonly active: boolean = new URLSearchParams(window.location.search).has('embedded');

    public static apply(): void {
        if (!ExtensionEmbed.active) return;
        document.documentElement.classList.add('embedded');

        const open = window.open.bind(window);
        window.open = (url?: string | URL, target?: string, features?: string) => open(url, '_blank', features);

        // runs after a link's own onclick (bookmarks set their target there), before it navigates
        document.addEventListener('click', (e: MouseEvent) => {
            const link: HTMLAnchorElement | null = (e.target as Element).closest?.('a') || null;
            if (link?.hasAttribute('href')) link.target = '_blank';
        });
    }
}

// "Use as New Tab": off by default, the page then only shows in the toolbar popup
// stored in extension storage (not the site settings) so the background script can read it,
// and it needs the optional "tabs" permission to see which tabs are new tabs
class ExtensionNewTab {
    private static readonly permission: ExtensionPermissions = { permissions: ['tabs'] };

    // undefined when the page isn't running as an extension
    public static readonly api?: ExtensionAPI = [(globalThis as any).browser, (globalThis as any).chrome]
        .find((namespace: any) => namespace?.storage?.local);

    public static async enabled(): Promise<boolean> {
        const api: ExtensionAPI = ExtensionNewTab.api!;
        const stored: Record<string, unknown> = await api.storage.local.get('new_tab');
        return stored.new_tab === true && await api.permissions.contains(ExtensionNewTab.permission);
    }

    // resolves whether the change applied (false when the permission is refused)
    // must be called straight from a click: browsers only show permission prompts for user input
    public static set(on: boolean): Promise<boolean> {
        const api: ExtensionAPI = ExtensionNewTab.api!;
        if (!on) {
            return api.storage.local.set({ new_tab: false })
                .then(() => api.permissions.remove(ExtensionNewTab.permission))
                .then(() => true);
        }

        const request: Promise<boolean> = api.permissions.request(ExtensionNewTab.permission);
        // stored before the answer since the popup can close while the prompt is open,
        // enabled() still reads as off until the permission is actually granted
        api.storage.local.set({ new_tab: true });
        return request
            .catch(() => false)
            .then(async (granted: boolean) => {
                if (!granted) await api.storage.local.set({ new_tab: false });
                return granted;
            });
    }
}

// settings only the extension has, shown above "Other"
class SidebarSettingsExtension extends SidebarSegment {
    new_tab: OptionNewTab;

    constructor(parent: SidebarSegmentSettings) {
        super(parent);
        this.element.classList.add('extension');
        this.addCaption('Extension');
        this.new_tab = new OptionNewTab(this);
        parent.element.insertBefore(this.element, parent.other.element);
    }
}

class OptionNewTab extends SettingOption {
    toggle: SettingOptionToggle;
    segment: SidebarSettingsExtension;

    constructor(parent: SidebarSettingsExtension) {
        super(parent);
        this.segment = parent;
        this.toggle = new SettingOptionToggle(this);
        // replaces the default handler, the permission prompt decides the final state
        this.toggle.element.onclick = () => this.clicked();

        this.element.classList.add('new_tab');
        this.setName('Use as New Tab');
        ExtensionNewTab.enabled().then((on: boolean) => this.toggle.toggle(on));
    }

    private async clicked(): Promise<void> {
        const on: boolean = !this.toggle.isOn();
        this.toggle.toggle(on);
        const applied: boolean = await ExtensionNewTab.set(on);
        if (!applied) this.toggle.toggle(false);

        const notifications: PageNotifications = this.segment.sidebar.manager.notifications;
        if (!applied) notifications.sendNotification('warn', 'New tab needs permission to see your tabs.');
        else notifications.sendNotification('info', on ? 'New tabs now open this page.' : 'New tabs restored to the browser default.');
    }
}

ExtensionEmbed.apply();
const Extension: ExtensionManager = new ExtensionManager();
if (ExtensionNewTab.api) new SidebarSettingsExtension(Extension.sidebar.center.settings);
