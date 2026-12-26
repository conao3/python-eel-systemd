export const columns = [
    { name: "Unit", uid: "unit" },
    { name: "Load", uid: "load" },
    { name: "Active", uid: "active" },
    { name: "Sub", uid: "sub" },
    { name: "Description", uid: "description" },
] as const;

export type UnitColumn = (typeof columns)[number]["uid"];
export type Unit = Record<UnitColumn, string>;

export function isUnitColumn(key: unknown): key is UnitColumn {
    return columns.some(({ uid }) => uid === key);
}

export function parseSnapshot(value: unknown): Unit[] {
    if (!Array.isArray(value) || !value.every(isUnit)) {
        throw new Error("The systemd unit listing had an unexpected format.");
    }
    return value;
}

function isUnit(value: unknown): value is Unit {
    if (!value || typeof value !== "object") {
        return false;
    }
    const row = value as Record<string, unknown>;
    return columns.every(({ uid }) => typeof row[uid] === "string") && row.unit !== "";
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function visibleUnits(
    units: Unit[],
    query: string,
    sort?: { column: UnitColumn; direction: "ascending" | "descending" },
): Unit[] {
    const needle = query.trim().toLowerCase();
    const matching = needle === ""
        ? units.filter(() => true)
        : units.filter((row) =>
            columns.some(({ uid }) => row[uid].toLowerCase().includes(needle)),
        );
    if (sort) {
        const order = sort.direction === "descending" ? -1 : 1;
        matching.sort((a, b) =>
            order * (collator.compare(a[sort.column], b[sort.column]) ||
                collator.compare(a.unit, b.unit)),
        );
    }
    return matching;
}
