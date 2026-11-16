import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import CategoryForm from '@/components/category-form';
import ExpenseLayout from '@/layouts/expense-layout';

export default function CategoriesCreate() {
    return (
        <>
            <Head title="Add Category" />

            <h1 className="mb-6 text-2xl font-semibold text-slate-900">Add Category</h1>

            <div className="max-w-xl">
                <CategoryForm />
            </div>
        </>
    );
}

CategoriesCreate.layout = (page: ReactNode) => <ExpenseLayout>{page}</ExpenseLayout>;
