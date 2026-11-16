import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import DataTable, { type Column } from '@/components/data-table';
import Pagination from '@/components/pagination';
import TypeBadge from '@/components/type-badge';
import ExpenseLayout from '@/layouts/expense-layout';
import type { Category, Paginated } from '@/types/expense';

interface CategoriesIndexProps {
    categories: Paginated<Category>;
    filters: { search: string };
}

export default function CategoriesIndex({ categories, filters }: CategoriesIndexProps) {
    const [search, setSearch] = useState(filters.search);

    function searchCategories(event: FormEvent) {
        event.preventDefault();
        router.get('/categories', search ? { search } : {}, { preserveState: true });
    }

    function deleteCategory(category: Category) {
        if (confirm(`Delete the category "${category.name}"?`)) {
            router.delete(`/categories/${category.id}`, { preserveScroll: true });
        }
    }

    const columns: Column<Category>[] = [
        { header: 'Name', cell: (category) => <span className="font-medium text-slate-900">{category.name}</span> },
        { header: 'Type', cell: (category) => <TypeBadge type={category.type} /> },
        { header: 'Transactions', cell: (category) => category.transactions_count ?? 0 },
        {
            header: 'Actions',
            className: 'text-right',
            cell: (category) => (
                <div className="flex justify-end gap-2">
                    <Link href={`/categories/${category.id}/edit`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600" aria-label="Edit">
                        <Pencil className="h-4 w-4" />
                    </Link>
                    <button type="button" onClick={() => deleteCategory(category)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Categories" />

            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
                <Link href="/categories/create" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                    <Plus className="h-4 w-4" />
                    Add Category
                </Link>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <form onSubmit={searchCategories} className="flex gap-2 border-b border-slate-200 p-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search categories..."
                            className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <button type="submit" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                        Search
                    </button>
                </form>

                <DataTable
                    columns={columns}
                    rows={categories.data}
                    getRowKey={(category) => category.id}
                    emptyMessage={filters.search ? 'No categories match your search.' : 'No categories yet. Click "Add Category" to create your first one.'}
                />
                <Pagination paginator={categories} />
            </div>
        </>
    );
}

CategoriesIndex.layout = (page: ReactNode) => <ExpenseLayout>{page}</ExpenseLayout>;
