/*
 *   Copyright (c) 2026 Thaddeus MW.
 *
 */

// Extension background (service worker in Chromium, event page in Firefox).
// When "Use as New Tab" is on (see ExtensionNewTab in extension.ts), new tabs are
// sent to the extension's page instead of the browser's own new tab page.
// Tab urls are only visible with the optional "tabs" permission that setting requests,
// so with it off this never sees a new tab url and does nothing.

class NewTabRedirect {
    // the browsers' built in new tab pages
    static readonly urls: string[] = [
        'chrome://newtab/',
        'chrome://new-tab-page/',
        'edge://newtab/',
        'about:newtab',
    ];

    static readonly api: ExtensionAPI = (globalThis as any).browser ?? (globalThis as any).chrome;

    // listeners have to be added synchronously when the worker starts
    public static start(): void {
        NewTabRedirect.api.tabs.onCreated.addListener((tab: ExtensionTab) => {
            NewTabRedirect.check(tab.id, tab.pendingUrl || tab.url);
        });
        // firefox can report the new tab url only once it starts loading
        NewTabRedirect.api.tabs.onUpdated.addListener((id: number, change: { url?: string }) => {
            NewTabRedirect.check(id, change.url);
        });
    }

    private static async check(id?: number, url?: string): Promise<void> {
        if (id === undefined || !url || !NewTabRedirect.urls.includes(url)) return;
        const stored: Record<string, unknown> = await NewTabRedirect.api.storage.local.get('new_tab');
        if (stored.new_tab !== true) return;
        await NewTabRedirect.api.tabs.update(id, { url: NewTabRedirect.api.runtime.getURL('index.html') });
    }
}

NewTabRedirect.start();
