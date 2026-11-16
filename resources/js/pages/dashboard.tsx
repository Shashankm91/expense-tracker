import { Head, Link } from '@inertiajs/react';
import { ArrowDownCircle, ArrowUpCircle, ListOrdered, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import DataTable, { type Column } from '@/components/data-table';
import StatCard from '@/components/stat-card';
import TypeBadge from '@/components/type-badge';
import ExpenseLayout from '@/layouts/expense-layout';
import { formatDate, formatMoney } from '@/lib/format';
import type { CategoryExpense, MonthSummary, Totals, Transaction } from '@/types/expense';

interface DashboardProps {
    totals: Totals;
    recentTransactions: Transaction[];
    expenseByCategory: CategoryExpense[];
    monthlySummary: MonthSummary[];
}

export default function Dashboard({ totals, recentTransactions, expenseByCategory, monthlySummary }: DashboardProps) {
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
    ];

    // For the simple bar charts: the biggest value becomes a 100% wide (or tall) bar.
    const biggestCategoryTotal = Math.max(1, ...expenseByCategory.map((item) => item.total));
    const biggestMonthlyValue = Math.max(1, ...monthlySummary.flatMap((month) => [month.income, month.expense]));

    function barHeight(value: number): string {
        if (value === 0) {
            return '0%';
        }

        return `${Math.max(3, (value / biggestMonthlyValue) * 100)}%`;
    }

    return (
        <>
            <Head title="Dashboard" />

            <h1 className="mb-6 text-2xl font-semibold text-slate-900">Dashboard</h1>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Total Income" value={formatMoney(totals.income)} icon={ArrowUpCircle} iconClassName="bg-emerald-100 text-emerald-600" />
                <StatCard title="Total Expense" value={formatMoney(totals.expense)} icon={ArrowDownCircle} iconClassName="bg-red-100 text-red-600" />
                <StatCard title="Current Balance" value={formatMoney(totals.balance)} icon={Wallet} iconClassName="bg-indigo-100 text-indigo-600" />
                <StatCard title="Total Transactions" value={String(totals.count)} icon={ListOrdered} iconClassName="bg-slate-200 text-slate-600" />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Expense breakdown by category */}
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-slate-900">Expense Breakdown</h2>

                    {expenseByCategory.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-500">No expenses yet.</p>
                    ) : (
                        <ul className="space-y-4">
                            {expenseByCategory.map((item) => (
                                <li key={item.id}>
                                    <div className="mb-1 flex justify-between text-sm">
                                        <span className="font-medium text-slate-700">{item.name}</span>
                                        <span className="text-slate-500">
                                            {formatMoney(item.total)} ({totals.expense > 0 ? Math.round((item.total / totals.expense) * 100) : 0}%)
                                        </span>
                                    </div>
                                    <div className="h-2.5 rounded-full bg-slate-100">
                                        <div className="h-2.5 rounded-full bg-red-500" style={{ width: `${(item.total / biggestCategoryTotal) * 100}%` }} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Monthly income and expense summary */}
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-900">Last 6 Months</h2>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Income
                            </span>
                            <span className="flex items-center gap-1">
                                <span className="h-2.5 w-2.5 rounded-sm bg-red-500" /> Expense
                            </span>
                        </div>
                    </div>

                    <div className="flex h-44 items-end gap-3">
                        {monthlySummary.map((month) => (
                            <div key={month.month} className="flex h-full flex-1 flex-col items-center justify-end">
                                <div className="flex h-full w-full items-end justify-center gap-1">
                                    <div
                                        className="w-1/3 rounded-t bg-emerald-500"
                                        style={{ height: barHeight(month.income) }}
                                        title={`Income: ${formatMoney(month.income)}`}
                                    />
                                    <div
                                        className="w-1/3 rounded-t bg-red-500"
                                        style={{ height: barHeight(month.expense) }}
                                        title={`Expense: ${formatMoney(month.expense)}`}
                                    />
                                </div>
                                <span className="mt-2 text-xs text-slate-500">{month.month}</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Recent transactions */}
            <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between px-6 py-4">
                    <h2 className="text-lg font-semibold text-slate-900">Recent Transactions</h2>
                    <Link href="/transactions" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                        View all
                    </Link>
                </div>
                <DataTable
                    columns={columns}
                    rows={recentTransactions}
                    getRowKey={(transaction) => transaction.id}
                    emptyMessage="No transactions yet. Add your first transaction to see it here."
                />
            </section>
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <ExpenseLayout>{page}</ExpenseLayout>;
