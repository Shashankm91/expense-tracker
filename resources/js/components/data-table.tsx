import type { ReactNode } from 'react';

export interface Column<T> {
    header: string;
    className?: string; // optional alignment, e.g. "text-right"
    cell: (row: T) => ReactNode;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    rows: T[];
    getRowKey: (row: T) => number | string;
    emptyMessage: string;
}

// A simple table. When there are no rows it shows the empty-state message instead.
export default function DataTable<T>({ columns, rows, getRowKey, emptyMessage }: DataTableProps<T>) {
    if (rows.length === 0) {
        return <div className="px-6 py-12 text-center text-sm text-slate-500">{emptyMessage}</div>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                    <tr>
                        {columns.map((column) => (
                            <th key={column.header} className={`px-4 py-3 text-left font-medium text-slate-500 ${column.className ?? ''}`}>
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {rows.map((row) => (
                        <tr key={getRowKey(row)} className="hover:bg-slate-50">
                            {columns.map((column) => (
                                <td key={column.header} className={`px-4 py-3 text-slate-700 ${column.className ?? ''}`}>
                                    {column.cell(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
