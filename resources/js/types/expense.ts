// TypeScript shapes of the data that Laravel sends to our React pages.

export type TransactionType = 'income' | 'expense';

export interface Category {
    id: number;
    name: string;
    type: TransactionType;
    transactions_count?: number;
}

export interface Transaction {
    id: number;
    title: string;
    amount: string; // Laravel sends decimals as strings, e.g. "1500.50"
    type: TransactionType;
    description: string | null;
    transaction_date: string; // "2026-11-16"
    category_id: number;
    category?: { id: number; name: string };
}

// The shape of Laravel's paginate() result (only the fields we use).
export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

export interface Messages {
    success?: string | null;
    error?: string | null;
}

export interface TransactionFilters {
    search: string;
    type: string;
    category_id: string;
    from: string;
    to: string;
}

export interface Totals {
    income: number;
    expense: number;
    balance: number;
    count: number;
}

export interface CategoryExpense {
    id: number;
    name: string;
    total: number;
}

export interface MonthSummary {
    month: string;
    income: number;
    expense: number;
}
