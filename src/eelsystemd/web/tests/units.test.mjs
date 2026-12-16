import { deepEqual, equal, rejects, throws } from "node:assert/strict";
import { test } from "node:test";
import { describeError, loadUnits } from "../src/eel.ts";
import { isUnitColumn, parseSnapshot, visibleUnits } from "../src/units.ts";

const rows = [
    { unit: "app10.service", load: "loaded", active: "active", sub: "running", description: "Background daemon" },
    { unit: "app2.service", load: "loaded", active: "failed", sub: "failed", description: "監視サービス" },
    { unit: "some.socket", load: "loaded", active: "active", sub: "listening", description: "" },
];

test("validates the bridge response and accepts empty snapshots", () => {
    equal(parseSnapshot(rows), rows);
    deepEqual(parseSnapshot([]), []);
    for (const invalid of [null, {}, [null], [{ unit: "partial.service" }], [{ ...rows[0], unit: "" }]]) {
        throws(() => parseSnapshot(invalid), /unexpected format/);
    }
});

test("matches displayed fields, ignores case and trims the query", () => {
    deepEqual(visibleUnits(rows, "  FAILED "), [rows[1]]);
    deepEqual(visibleUnits(rows, "daemon"), [rows[0]]);
    deepEqual(visibleUnits(rows, "監視"), [rows[1]]);
    deepEqual(visibleUnits(rows, "listening"), [rows[2]]);
    deepEqual(visibleUnits(rows, "missing"), []);
    deepEqual(visibleUnits(rows, ""), rows);
});

test("sorts in both directions without mutating the snapshot", () => {
    deepEqual(visibleUnits(rows, "app", { column: "unit", direction: "ascending" }), [rows[1], rows[0]]);
    deepEqual(visibleUnits(rows, "app", { column: "unit", direction: "descending" }), [rows[0], rows[1]]);
    deepEqual(visibleUnits(rows, "", { column: "active", direction: "descending" }), [rows[1], rows[2], rows[0]]);
    equal(rows[0].unit, "app10.service");
    equal(isUnitColumn("description"), true);
    equal(isUnitColumn("unknown"), false);
});

test("returns a bridge snapshot, clears the timer and reports a missing bridge", async () => {
    let timerCleared = false;
    globalThis.window = {
        eel: { py_systemctl: () => async () => rows },
        setTimeout: () => 1,
        clearTimeout: (id) => { timerCleared = id === 1; },
    };
    try {
        deepEqual(await loadUnits(), rows);
        equal(timerCleared, true);
        delete window.eel;
        await rejects(loadUnits(), /could not connect/i);
    } finally {
        delete globalThis.window;
    }
});

test("surfaces a stalled response and hides the Eel traceback", async () => {
    globalThis.window = {
        eel: { py_systemctl: () => () => new Promise(() => {}) },
        setTimeout: (callback) => { queueMicrotask(callback); return 1; },
        clearTimeout: () => {},
    };
    try {
        await rejects(loadUnits(), /no reply/i);
        const message = describeError({
            errorText: "RuntimeError('Could not read units.')", errorTraceback: "private details",
        });
        equal(message, "Could not read units.");
    } finally {
        delete globalThis.window;
    }
});
