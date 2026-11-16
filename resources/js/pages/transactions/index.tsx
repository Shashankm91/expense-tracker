import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import DataTable, { type Column } from '@/components/data-table';
import FormInput from '@/components/form-input';
import FormSelect from '@/components/form-select';
import Pagination from '@/components/pagination';
import TypeBadge from '@/components/type-badge';
import ExpenseLayout from '@/layouts/expense-layout';
import { formatDate, formatMoney } from '@/lib/format';
import type { Category, Paginated, Transaction, TransactionFilters } from '@/types/expense';

interface TransactionsIndexProps {
    transactions: Paginated<Transaction>;
    categories: Category[];
    filters: TransactionFilters;
}

const emptyFilters: TransactionFilters = { search: '', type: '', category_id: '', from: '', to: '' };

export default function TransactionsIndex({ transactions, categories, filters }: TransactionsIndexProps) {
    const [form, setForm] = useState<TransactionFilters>(filters);

    const hasFilters = Object.values(filters).some((value) => value !== '');

    // When a type is chosen, the category filter only lists categories of that type.
    const filterCategories = form.type ? categories.filter((category) => category.type === form.type) : categories;

    function changeType(type: string) {
        setForm({ ...form, type, category_id: '' });
    }

    function applyFilters(event: FormEvent) {
        event.preventDefault();

        // Do not put empty filters in the URL.
        const activeFilters = Object.fromEntries(Object.entries(form).filter(([, value]) => value !== ''));

        router.get('/transactions', activeFilters, { preserveState: true });
    }

    function resetFilters() {
        setForm(emptyFilters);
        router.get('/transactions', {}, { preserveState: true });
    }

    function deleteTransaction(transaction: Transaction) {
        if (confirm(`Delete the transaction "${transaction.title}"?`)) {
            router.delete(`/transactions/${transaction.id}`, { preserveScroll: true });
        }
    }

    const columns: Column<Transaction>[] = [
        { header: 'Date', cell: (transaction) => formatDate(transaction.transaction_date) },
        { header: 'Title', cell: (transaction) => <span className="font-medium text-slate-900">{transaction.title}</span> },
        { header: 'Category', cell: (transaction) => transaction.category?.name ?? '-' },
        { header: 'Type', cell: (transaction) => <TypeBadge type={transaction.type} /> },
        {
            header: 'Amount',
            className: 'text-right',
            cell: (transaction) => (
                <span className={transaction.type === 'income' ? 'font-medium text-emerald-600' : 'font-medium text-red-600'}>
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatMoney(transaction.amount)}
                </span>
            ),
        },
        {
            header: 'Actions',
            className: 'text-right',
            cell: (transaction) => (
                <div className="flex justify-end gap-2">
                    <Link href={`/transactions/${transaction.id}/edit`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600" aria-label="Edit">
                        <Pencil className="h-4 w-4" />
                    </Link>
                    <button type="button" onClick={() => deleteTransaction(transaction)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Transactions" />

            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-slate-900">Transactions</h1>
                <Link href="/transactions/create" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                    <Plus className="h-4 w-4" />
                    Add Transaction
                </Link>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <form onSubmit={applyFilters} className="space-y-4 border-b border-slate-200 p-4">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <FormInput label="Search" name="search" value={form.search} onChange={(event) => setForm({ ...form, search: event.target.value })} placeholder="Title..." />

                        <FormSelect label="Type" name="type" value={form.type} onChange={(event) => changeType(event.target.value)}>
                            <option value="">All types</option>
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </FormSelect>

                        <FormSelect label="Category" name="category_id" value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })}>
                            <option value="">All categories</option>
                            {filterCategories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </FormSelect>

                        <FormInput label="From" name="from" type="date" value={form.from} onChange={(event) => setForm({ ...form, from: event.target.value })} />
                        <FormInput label="To" name="to" type="date" value={form.to} onChange={(event) => setForm({ ...form, to: event.target.value })} />
                    </div>

                    <div className="flex gap-2">
                        <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
                            Apply Filters
                        </button>
                        <button type="button" onClick={resetFilters} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                            Reset
                        </button>
                    </div>
                </form>

                <DataTable
                    columns={columns}
                    rows={transactions.data}
                    getRowKey={(transaction) => transaction.id}
                    emptyMessage={hasFilters ? 'No transactions match your filters.' : 'No transactions yet. Click "Add Transaction" to create your first one.'}
                />
                <Pagination paginator={transactions} />
            </div>
        </>
    );
}

TransactionsIndex.layout = (page: ReactNode) => <ExpenseLayout>{page}</ExpenseLayout>;
