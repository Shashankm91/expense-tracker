import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import CategoryForm from '@/components/category-form';
import ExpenseLayout from '@/layouts/expense-layout';
import type { Category } from '@/types/expense';

export default function CategoriesEdit({ category }: { category: Category }) {
    return (
        <>
            <Head title="Edit Category" />

            <h1 className="mb-6 text-2xl font-semibold text-slate-900">Edit Category</h1>

            <div className="max-w-xl">
                <CategoryForm category={category} />
            </div>
        </>
    );
}

CategoriesEdit.layout = (page: ReactNode) => <ExpenseLayout>{page}</ExpenseLayout>;
