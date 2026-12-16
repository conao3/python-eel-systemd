import { parseSnapshot, type Unit } from "./units.ts";

type Bridge = { py_systemctl(): () => Promise<unknown> };

export async function loadUnits(): Promise<Unit[]> {
    const { eel } = window as Window & { eel?: Bridge };
    if (typeof eel?.py_systemctl !== "function") {
        throw new Error("Could not connect to eelsystemd. Reopen the app and try again.");
    }

    // Eel's promise can stay pending if its connection closes before a reply.
    let timer: number | undefined;
    try {
        const timeout = new Promise<never>((_, reject) => {
            timer = window.setTimeout(() => reject(new Error("No reply from eelsystemd.")), 10_000);
        });
        return parseSnapshot(await Promise.race([eel.py_systemctl()(), timeout]));
    } finally {
        window.clearTimeout(timer);
    }
}

export function describeError(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }
    if (error && typeof error === "object" && "errorText" in error &&
        typeof error.errorText === "string") {
        // Eel sends repr(exception) and a traceback. Display the message, not the traceback.
        return error.errorText.match(/^RuntimeError\((['"])(.*)\1\)$/)?.[2] ?? error.errorText;
    }
    return "Could not read the systemd unit listing.";
}
