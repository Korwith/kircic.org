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
    permissions: string[];
}

interface ExtensionAPI {
    runtime: {
        getURL(path: string): string;
    };
    storage: {
        local: {
            get(key: string): Promise<Record<string, unknown>>;
            set(items: Record<string, unknown>): Promise<void>;
        };
    };
    permissions: {
        contains(permissions: ExtensionPermissions): Promise<boolean>;
        request(permissions: ExtensionPermissions): Promise<boolean>;
        remove(permissions: ExtensionPermissions): Promise<boolean>;
    };
    tabs: {
        update(id: number, properties: { url: string }): Promise<unknown>;
        onCreated: ExtensionEvent<(tab: ExtensionTab) => void>;
        onUpdated: ExtensionEvent<(id: number, change: { url?: string }, tab: ExtensionTab) => void>;
    };
}
