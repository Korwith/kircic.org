/*
 *   Copyright (c) 2026 Thaddeus MW.
 *
 */

// Content script run on kircic.org while "Sync Notes with kircic.org" is on
// (registered by the background script, see SiteSyncScript in background.ts).
// Keeps the site's notes (localStorage "data".notes) and the extension's notes
// (extension storage "notes", see ExtensionNotes in extension.ts) the same.
// "notes_base" holds the notes as of the last sync, so whichever side changed since wins;
// when both changed (or on the first sync) the two are merged so no note is lost.

class SiteNotesSync {
    static readonly api: ExtensionAPI = (globalThis as any).browser ?? (globalThis as any).chrome;
    // one sync at a time, the events below can arrive together
    private static queue: Promise<void> = Promise.resolve();

    public static start(): void {
        // the site saved (see SaveStorage), or another kircic.org tab did
        window.addEventListener('storagesave', () => SiteNotesSync.request());
        window.addEventListener('storage', () => SiteNotesSync.request());
        // an extension page saved
        SiteNotesSync.api.storage.onChanged.addListener((changes: Record<string, ExtensionStorageChange>, area: string) => {
            if (area == 'local' && 'notes' in changes) SiteNotesSync.request();
        });
        SiteNotesSync.request();
    }

    private static request(): void {
        SiteNotesSync.queue = SiteNotesSync.queue
            .then(() => SiteNotesSync.sync())
            .catch((error: unknown) => console.error('kircic.org notes sync:', error));
    }

    private static async sync(): Promise<void> {
        const stored: Record<string, unknown> = await SiteNotesSync.api.storage.local.get(['notes', 'notes_base']);
        const ext: string | undefined = typeof stored.notes == 'string' ? stored.notes : undefined;
        const base: string | undefined = typeof stored.notes_base == 'string' ? stored.notes_base : undefined;
        const site: string | undefined = SiteNotesSync.readSite();

        let result: string | undefined;
        if (site === ext) result = site;
        else if (site === undefined || site === base) result = ext;
        else if (ext === undefined || ext === base) result = site;
        else result = SiteNotesSync.merge(site, ext);
        if (result === undefined) return;

        if (result !== site) SiteNotesSync.writeSite(result);
        if (result !== ext || result !== base) await SiteNotesSync.api.storage.local.set({ notes: result, notes_base: result });
    }

    private static readData(): Record<string, unknown> {
        return JSON.parse(window.localStorage.getItem('data') || '{}');
    }

    private static readSite(): string | undefined {
        const notes: unknown = SiteNotesSync.readData().notes;
        return notes ? JSON.stringify(notes) : undefined;
    }

    private static writeSite(notes: string): void {
        const data: Record<string, unknown> = SiteNotesSync.readData();
        data.notes = JSON.parse(notes);
        window.localStorage.setItem('data', JSON.stringify(data));
        // the notes page reloads on storage events (see NotesPage), which a tab doesn't get for its own writes
        window.dispatchEvent(new StorageEvent('storage', { key: 'data' }));
    }

    // the site's notes, plus every category and note only the extension has
    // categories match by name (case insensitive, like the notes page), notes by header and content
    private static merge(site: string, ext: string): string {
        const merged: NotesSaveData = JSON.parse(site);
        for (const category of (JSON.parse(ext) as NotesSaveData).categories) {
            const found: NoteCategorySave | undefined = merged.categories.find((existing: NoteCategorySave) =>
                existing.name.toLowerCase() == category.name.toLowerCase());
            if (!found) {
                merged.categories.push(category);
                continue;
            }
            for (const note of category.notes) {
                if (!found.notes.some((existing: NoteSave) => existing.header == note.header && existing.content == note.content)) found.notes.push(note);
            }
        }
        return JSON.stringify(merged);
    }
}

SiteNotesSync.start();
