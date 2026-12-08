/*
 *   Copyright (c) 2026 Thaddeus MW.
 *
 */

// Entry point for the browser extension build (see extension/package.sh).
// Reuses the site's header, settings and search page, but leaves out
// every personal feature: home/photos, projects, codebase, history, notes,
// the website links and the repo stats footer.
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

// sidebar holding only the settings panel
// SidebarSegment reads `parent.sidebar` when the parent isn't a PageSidebar,
// so this points at itself
class ExtensionSidebar extends GlassPane {
    manager: ExtensionManager;
    sidebar: ExtensionSidebar = this;
    center: ExtensionSidebarCenter;

    constructor(manager: ExtensionManager) {
        super();
        this.element.classList.add('sidebar');
        this.manager = manager;
        this.center = new ExtensionSidebarCenter(this);
        this.setParent(manager.element);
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

const Extension: ExtensionManager = new ExtensionManager();
