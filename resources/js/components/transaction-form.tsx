import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import FormInput from '@/components/form-input';
import FormSelect from '@/components/form-select';
import type { Category, Transaction, TransactionType } from '@/types/expense';

interface TransactionFormProps {
    categories: Category[];
    transaction?: Transaction; // passed in when editing
}

// Used by both the Create and the Edit page.
export default function TransactionForm({ categories, transaction }: TransactionFormProps) {
    const form = useForm({
        title: transaction?.title ?? '',
        amount: transaction?.amount ?? '',
        type: (transaction?.type ?? 'expense') as TransactionType,
        category_id: transaction ? String(transaction.category_id) : '',
        description: transaction?.description ?? '',
        transaction_date: transaction?.transaction_date ?? new Date().toISOString().slice(0, 10),
    });

    // Only show categories that match the selected type (Income or Expense).
    const availableCategories = categories.filter((category) => category.type === form.data.type);

    function changeType(newType: TransactionType) {
        // The old category may not match the new type, so we clear it.
        form.setData((data) => ({ ...data, type: newType, category_id: '' }));
    }

    function submit(event: FormEvent) {
        event.preventDefault();

        if (transaction) {
            form.put(`/transactions/${transaction.id}`);
        } else {
            form.post('/transactions');
        }
    }

    return (
        <form onSubmit={submit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <FormInput
                label="Title"
                name="title"
                value={form.data.title}
                onChange={(event) => form.setData('title', event.target.value)}
                error={form.errors.title}
                placeholder="e.g. Grocery shopping"
                autoFocus
            />

            <div className="grid gap-5 sm:grid-cols-2">
                <FormInput
                    label="Amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.data.amount}
                    onChange={(event) => form.setData('amount', event.target.value)}
                    error={form.errors.amount}
                    placeholder="0.00"
                />
                <FormInput
                    label="Transaction Date"
                    name="transaction_date"
                    type="date"
                    value={form.data.transaction_date}
                    onChange={(event) => form.setData('transaction_date', event.target.value)}
                    error={form.errors.transaction_date}
                />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <FormSelect label="Type" name="type" value={form.data.type} onChange={(event) => changeType(event.target.value as TransactionType)} error={form.errors.type}>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                </FormSelect>

                <FormSelect
                    label="Category"
                    name="category_id"
                    value={form.data.category_id}
                    onChange={(event) => form.setData('category_id', event.target.value)}
                    error={form.errors.category_id}
                >
                    <option value="">Select a category</option>
                    {availableCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </FormSelect>
            </div>

            {availableCategories.length === 0 && (
                <p className="text-sm text-amber-700">
                    You have no {form.data.type} categories yet.{' '}
                    <Link href="/categories/create" className="font-medium underline">
                        Create one first
                    </Link>
                    .
                </p>
            )}

            <div>
                <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
                    Description (optional)
                </label>
                <textarea
                    id="description"
                    rows={3}
                    value={form.data.description}
                    onChange={(event) => form.setData('description', event.target.value)}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {form.errors.description && <p className="mt-1 text-sm text-red-600">{form.errors.description}</p>}
            </div>

            <div className="flex items-center gap-3">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    {form.processing ? 'Saving...' : transaction ? 'Update Transaction' : 'Save Transaction'}
                </button>
                <Link href="/transactions" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                    Cancel
                </Link>
            </div>
        </form>
    );
}
