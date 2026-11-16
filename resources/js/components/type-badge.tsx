import type { TransactionType } from '@/types/expense';

// Green badge for income, red badge for expense.
export default function TypeBadge({ type }: { type: TransactionType }) {
    const style = type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700';

    return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}>{type}</span>;
}
