/*
 *   Copyright (c) 2026 Thaddeus MW.
 *
 */

// Entry point for the browser extension build (see extension/package.sh).
// Reuses the site's header, settings, search page and notes page, but leaves out
// every personal feature: home/photos, projects, codebase, history,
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

// the site's Tools segment (Search and Notes), then the settings
class ExtensionSidebarCenter extends SidebarSegmentGroup {
    tools: SidebarSegmentTools;
    settings: SidebarSegmentSettings;

    constructor(sidebar: ExtensionSidebar) {
        super(sidebar as unknown as PageSidebar);
        this.element.classList.add('center');
        this.tools = new SidebarSegmentTools(this);
        this.settings = new SidebarSegmentSettings(this as unknown as SidebarSegmentCenter);
    }
}

// content area with the search and notes pages
// the open page is kept in the url hash (index.html#notes) so a reload stays on it
class ExtensionContent extends PageElement {
    manager: ExtensionManager;
    pages: Record<string, Page> = {};
    current: string = 'search';
    search: SearchPage;
    notes: NotesPage;

    constructor(manager: ExtensionManager) {
        super();
        this.manager = manager;
        this.element.classList.add('content');
        this.search = new SearchPage(this as unknown as PageContent);
        this.notes = new NotesPage(this as unknown as PageContent);
        this.setParent(manager.element);

        const key: string = decodeURIComponent(window.location.hash.slice(1));
        this.showPage(key in this.pages ? key : 'search');
    }

    public registerPage(key: string, page: Page): void {
        this.pages[key] = page;
        page.setParent(this.element);
    }

    public showPage(key: string): void {
        for (const name in this.pages) this.pages[name].toggle(key == name);
        this.current = key;
        history.replaceState(null, '', key == 'search' ? window.location.pathname + window.location.search : `#${key}`);
        if (window.innerWidth <= 767) this.manager.shiftView(false);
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

// notes are kept in extension storage (as a JSON string under "notes") so every extension page
// (new tab and popup) and the kircic.org sync (extension/sync.ts) share them
// the notes page still loads and saves its own localStorage copy, this keeps the two the same
class ExtensionNotes {
    private static readonly storage: NotesStorage = new NotesStorage();
    // set while a change from extension storage is written, so it isn't sent straight back
    private static applying: boolean = false;

    public static local(): string | undefined {
        const data: NotesSaveData | undefined = ExtensionNotes.storage.fetch();
        return data ? JSON.stringify(data) : undefined;
    }

    // runs before the page is built: copies the shared notes into localStorage
    // (or shares the local notes when nothing is stored yet)
    public static async load(): Promise<void> {
        const api: ExtensionAPI = ExtensionNewTab.api!;
        const stored: unknown = (await api.storage.local.get('notes')).notes;
        if (typeof stored == 'string') ExtensionNotes.write(stored);
        else {
            const local: string | undefined = ExtensionNotes.local();
            if (local) await api.storage.local.set({ notes: local });
        }
    }

    public static start(page: NotesPage): void {
        const api: ExtensionAPI = ExtensionNewTab.api!;
        window.addEventListener('storagesave', (e: Event) => {
            if (ExtensionNotes.applying || (e as CustomEvent).detail != 'notes') return;
            const local: string | undefined = ExtensionNotes.local();
            if (local) api.storage.local.set({ notes: local });
        });
        // another extension page saved, or the notes were synced from kircic.org
        api.storage.onChanged.addListener((changes: Record<string, ExtensionStorageChange>, area: string) => {
            const notes: unknown = changes.notes?.newValue;
            if (area != 'local' || typeof notes != 'string' || notes == ExtensionNotes.local()) return;
            ExtensionNotes.write(notes);
            page.reloadIfChanged();
        });
    }

    private static write(notes: string): void {
        ExtensionNotes.applying = true;
        try { ExtensionNotes.storage.save(JSON.parse(notes)); }
        finally { ExtensionNotes.applying = false; }
    }
}

// "Sync Notes with kircic.org": off by default
// the only state is the optional kircic.org permission: while it is granted the background script
// runs extension/sync.js on the site, which merges its notes with the extension's (see background.ts)
class ExtensionSiteSync {
    public static readonly permission: ExtensionPermissions = {
        origins: ['https://kircic.org/*', 'https://www.kircic.org/*'],
    };

    public static enabled(): Promise<boolean> {
        return ExtensionNewTab.api!.permissions.contains(ExtensionSiteSync.permission);
    }

    // must be called straight from a click, like ExtensionNewTab.set
    public static set(on: boolean): Promise<boolean> {
        const api: ExtensionAPI = ExtensionNewTab.api!;
        if (!on) return api.permissions.remove(ExtensionSiteSync.permission).then(() => true);
        return api.permissions.request(ExtensionSiteSync.permission).catch(() => false);
    }
}

// settings only the extension has, shown above "Other"
class SidebarSettingsExtension extends SidebarSegment {
    new_tab: OptionNewTab;
    site_sync: OptionSiteSync;

    constructor(parent: SidebarSegmentSettings) {
        super(parent);
        this.element.classList.add('extension');
        this.addCaption('Extension');
        this.new_tab = new OptionNewTab(this);
        this.site_sync = new OptionSiteSync(this);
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

class OptionSiteSync extends SettingOption {
    toggle: SettingOptionToggle;
    segment: SidebarSettingsExtension;

    constructor(parent: SidebarSettingsExtension) {
        super(parent);
        this.segment = parent;
        this.toggle = new SettingOptionToggle(this);
        // replaces the default handler, the permission prompt decides the final state
        this.toggle.element.onclick = () => this.clicked();

        this.element.classList.add('site_sync');
        this.setName('Sync Notes with kircic.org');
        ExtensionSiteSync.enabled().then((on: boolean) => this.toggle.toggle(on));
    }

    private async clicked(): Promise<void> {
        const on: boolean = !this.toggle.isOn();
        this.toggle.toggle(on);
        const applied: boolean = await ExtensionSiteSync.set(on);
        if (!applied) this.toggle.toggle(false);

        const notifications: PageNotifications = this.segment.sidebar.manager.notifications;
        if (!applied) notifications.sendNotification('warn', 'Syncing needs permission to access kircic.org.');
        else notifications.sendNotification('info', on ? 'Notes sync whenever kircic.org is open.' : 'Notes no longer sync with kircic.org.');
    }
}

// the shared notes are copied in before the notes page reads its save
async function startExtension(): Promise<ExtensionManager> {
    ExtensionEmbed.apply();
    if (ExtensionNewTab.api) await ExtensionNotes.load().catch((error: unknown) => console.error(error));

    const manager: ExtensionManager = new ExtensionManager();
    if (ExtensionNewTab.api) {
        new SidebarSettingsExtension(manager.sidebar.center.settings);
        ExtensionNotes.start(manager.content.notes);
    }
    return manager;
}

const Extension: Promise<ExtensionManager> = startExtension();
