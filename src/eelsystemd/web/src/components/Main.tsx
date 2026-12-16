import {
    Button, Cell, Column, Flex, Row, SearchField, TableBody, TableHeader, TableView,
} from "@adobe/react-spectrum";
import { useEffect, useMemo, useState } from "react";
import { describeError, loadUnits } from "../eel";
import { columns, isUnitColumn, type Unit, type UnitColumn, visibleUnits } from "../units";

type UnitSort = { column: UnitColumn; direction: "ascending" | "descending" };

type Snapshot = { units: Unit[] } & (
    { status: "loading" | "ready" } |
    { status: "error"; message: string }
);

export function Main() {
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState<UnitSort>();
    const [request, setRequest] = useState(0);
    const [snapshot, setSnapshot] = useState<Snapshot>({ status: "loading", units: [] });

    useEffect(() => {
        let active = true;
        void loadUnits().then(
            (units) => {
                if (active) setSnapshot({ status: "ready", units });
            },
            (error: unknown) => {
                if (active) {
                    setSnapshot(({ units }) => ({
                        status: "error", units, message: describeError(error),
                    }));
                }
            },
        );
        return () => { active = false; };
    }, [request]);

    const units = useMemo(() => visibleUnits(snapshot.units, query, sort), [snapshot.units, query, sort]);
    const loading = snapshot.status === "loading";

    function refresh() {
        setSnapshot(({ units }) => ({ status: "loading", units }));
        setRequest((count) => count + 1);
    }

    return <>
        <Flex alignItems="center" minHeight="size-800">
            <h1>eelsystemd</h1>
        </Flex>
        <Flex wrap gap="size-150" alignItems="end" marginBottom="size-150">
            <SearchField label="Search units" value={query} onChange={setQuery} />
            <Button variant="secondary" onPress={refresh} isDisabled={loading}>Refresh</Button>
        </Flex>
        {snapshot.status === "error" && (
            <p role="alert">
                {snapshot.message}{" "}
                {snapshot.units.length > 0 && "Showing the last successful snapshot. "}
                Try Refresh to query again.
            </p>
        )}
        {snapshot.status === "ready" && units.length === 0 && (
            <p role="status">
                {snapshot.units.length === 0 ? "No systemd units reported." : "No matching units."}
            </p>
        )}
        <TableView
            aria-label="Systemd units"
            sortDescriptor={sort}
            onSortChange={({ column, direction }) => {
                if (isUnitColumn(column)) setSort({ column, direction });
            }}
        >
            <TableHeader columns={columns}>
                {column => <Column key={column.uid} allowsSorting>{column.name}</Column>}
            </TableHeader>
            <TableBody items={units} loadingState={loading ? "loading" : "idle"}>
                {item => (
                    <Row key={item.unit}>
                        {key => <Cell>{isUnitColumn(key) ? item[key] : null}</Cell>}
                    </Row>
                )}
            </TableBody>
        </TableView>
    </>;
}
