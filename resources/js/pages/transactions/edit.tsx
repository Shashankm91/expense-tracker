import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import TransactionForm from '@/components/transaction-form';
import ExpenseLayout from '@/layouts/expense-layout';
import type { Category, Transaction } from '@/types/expense';

interface TransactionsEditProps {
    transaction: Transaction;
    categories: Category[];
}

export default function TransactionsEdit({ transaction, categories }: TransactionsEditProps) {
    return (
        <>
            <Head title="Edit Transaction" />

            <h1 className="mb-6 text-2xl font-semibold text-slate-900">Edit Transaction</h1>

            <div className="max-w-2xl">
                <TransactionForm categories={categories} transaction={transaction} />
            </div>
        </>
    );
}

TransactionsEdit.layout = (page: ReactNode) => <ExpenseLayout>{page}</ExpenseLayout>;
