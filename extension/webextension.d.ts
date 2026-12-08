/*
 *   Copyright (c) 2026 Thaddeus MW.
 *
 */

// The few WebExtension APIs the extension uses.
// Chromium exposes them as `chrome`, Firefox as `browser` (both return promises in MV3).
// Outside an extension (eg the page opened from a local server) neither has these APIs.

interface ExtensionEvent<T extends (...args: any[]) => void> {
    addListener(callback: T): void;
}

interface ExtensionTab {
    id?: number;
    url?: string;
    pendingUrl?: string;
}

interface ExtensionPermissions {
    permissions?: string[];
    origins?: string[];
}

interface ExtensionStorageChange {
    oldValue?: unknown;
    newValue?: unknown;
}

interface ExtensionContentScript {
    id: string;
    matches: string[];
    js: string[];
    runAt: 'document_start' | 'document_end' | 'document_idle';
}

interface ExtensionAPI {
    runtime: {
        getURL(path: string): string;
        onStartup: ExtensionEvent<() => void>;
        onInstalled: ExtensionEvent<() => void>;
    };
    storage: {
        local: {
            get(keys: string | string[]): Promise<Record<string, unknown>>;
            set(items: Record<string, unknown>): Promise<void>;
        };
        onChanged: ExtensionEvent<(changes: Record<string, ExtensionStorageChange>, area: string) => void>;
    };
    permissions: {
        contains(permissions: ExtensionPermissions): Promise<boolean>;
        request(permissions: ExtensionPermissions): Promise<boolean>;
        remove(permissions: ExtensionPermissions): Promise<boolean>;
        onAdded: ExtensionEvent<(permissions: ExtensionPermissions) => void>;
        onRemoved: ExtensionEvent<(permissions: ExtensionPermissions) => void>;
    };
    scripting: {
        getRegisteredContentScripts(filter: { ids: string[] }): Promise<ExtensionContentScript[]>;
        registerContentScripts(scripts: ExtensionContentScript[]): Promise<void>;
        unregisterContentScripts(filter: { ids: string[] }): Promise<void>;
    };
    tabs: {
        update(id: number, properties: { url: string }): Promise<unknown>;
        onCreated: ExtensionEvent<(tab: ExtensionTab) => void>;
        onUpdated: ExtensionEvent<(id: number, change: { url?: string }, tab: ExtensionTab) => void>;
    };
}
