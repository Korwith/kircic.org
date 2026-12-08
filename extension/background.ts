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

// While the optional kircic.org permission is granted ("Sync Notes with kircic.org",
// see ExtensionSiteSync in extension.ts), extension/sync.js runs on the site to sync notes.
// The script is registered here rather than in the manifest, which would make the permission required.
// Registrations are checked on every start since not every browser keeps them across sessions.
class SiteSyncScript {
    static readonly id: string = 'notes_sync';
    static readonly origins: string[] = ['https://kircic.org/*', 'https://www.kircic.org/*'];
    static readonly api: ExtensionAPI = NewTabRedirect.api;
    private static queue: Promise<void> = Promise.resolve();

    public static start(): void {
        const update = () => SiteSyncScript.update();
        SiteSyncScript.api.permissions.onAdded.addListener(update);
        SiteSyncScript.api.permissions.onRemoved.addListener(update);
        SiteSyncScript.api.runtime.onStartup.addListener(update);
        SiteSyncScript.api.runtime.onInstalled.addListener(update);
        update();
    }

    // one update at a time, registering the same id twice throws
    private static update(): void {
        SiteSyncScript.queue = SiteSyncScript.queue
            .then(() => SiteSyncScript.apply())
            .catch((error: unknown) => console.error('kircic.org notes sync:', error));
    }

    private static async apply(): Promise<void> {
        const api: ExtensionAPI = SiteSyncScript.api;
        const on: boolean = await api.permissions.contains({ origins: SiteSyncScript.origins });
        const registered: boolean = (await api.scripting.getRegisteredContentScripts({ ids: [SiteSyncScript.id] })).length > 0;
        if (on && !registered) {
            await api.scripting.registerContentScripts([{
                id: SiteSyncScript.id,
                matches: SiteSyncScript.origins,
                js: ['extension/sync.js'],
                runAt: 'document_idle',
            }]);
        } else if (!on && registered) {
            await api.scripting.unregisterContentScripts({ ids: [SiteSyncScript.id] });
        }
    }
}

NewTabRedirect.start();
SiteSyncScript.start();
