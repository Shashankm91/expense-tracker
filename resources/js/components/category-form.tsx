import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import FormInput from '@/components/form-input';
import FormSelect from '@/components/form-select';
import type { Category, TransactionType } from '@/types/expense';

// Used by both the Create and the Edit page. If a category is passed in, we are editing.
export default function CategoryForm({ category }: { category?: Category }) {
    const form = useForm({
        name: category?.name ?? '',
        type: (category?.type ?? 'expense') as TransactionType,
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        if (category) {
            form.put(`/categories/${category.id}`);
        } else {
            form.post('/categories');
        }
    }

    return (
        <form onSubmit={submit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <FormInput
                label="Category Name"
                name="name"
                value={form.data.name}
                onChange={(event) => form.setData('name', event.target.value)}
                error={form.errors.name}
                placeholder="e.g. Groceries"
                autoFocus
            />

            <FormSelect
                label="Category Type"
                name="type"
                value={form.data.type}
                onChange={(event) => form.setData('type', event.target.value as TransactionType)}
                error={form.errors.type}
            >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
            </FormSelect>

            <div className="flex items-center gap-3">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    {form.processing ? 'Saving...' : category ? 'Update Category' : 'Save Category'}
                </button>
                <Link href="/categories" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                    Cancel
                </Link>
            </div>
        </form>
    );
}
