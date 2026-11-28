import { Cell, Column, Flex, Row, TableBody, TableHeader, TableView, useAsyncList } from "@adobe/react-spectrum";
import { eel } from "../eel";

export function Main() {
    const columns = [
        { name: "Unit", uid: "unit" },
        { name: "Load", uid: "load" },
        { name: "Active", uid: "active" },
        { name: "Sub", uid: "sub" },
        { name: "Description", uid: "description" },
    ]

    const rows = useAsyncList({
        async load({ signal, cursor }) {
            eel.set_host('ws://localhost:8088')
            const res = await eel.py_systemctl()()
            console.log(res)
            return {
                items: res,
            }
        }
    })
    return <>
        <Flex alignItems="center" minHeight="size-800">
            <h1>eelsystemd</h1>
        </Flex>
        <TableView>
            <TableHeader columns={columns}>
                {column => (
                    <Column key={column.uid}>{column.name}</Column>
                )}
            </TableHeader>
            <TableBody items={rows.items} loadingState={rows.loadingState}>
                {item => (
                    <Row key={(item as any).unit}>
                        {key => <Cell>{(item as any)[key]}</Cell>}
                    </Row>
                )}
            </TableBody>
        </TableView>
    </>;
}
