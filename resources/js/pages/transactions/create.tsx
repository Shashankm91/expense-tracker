import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import TransactionForm from '@/components/transaction-form';
import ExpenseLayout from '@/layouts/expense-layout';
import type { Category } from '@/types/expense';

export default function TransactionsCreate({ categories }: { categories: Category[] }) {
    return (
        <>
            <Head title="Add Transaction" />

            <h1 className="mb-6 text-2xl font-semibold text-slate-900">Add Transaction</h1>

            <div className="max-w-2xl">
                <TransactionForm categories={categories} />
            </div>
        </>
    );
}

TransactionsCreate.layout = (page: ReactNode) => <ExpenseLayout>{page}</ExpenseLayout>;
