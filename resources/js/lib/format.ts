// Change these two lines if you want a different currency, e.g. 'USD' and 'en-US'.
const CURRENCY = 'INR';
const LOCALE = 'en-IN';

export function formatMoney(value: number | string): string {
    return new Intl.NumberFormat(LOCALE, {
        style: 'currency',
        currency: CURRENCY,
    }).format(Number(value));
}

// Accepts "2026-11-16" (or a full ISO string) and returns "16 Nov 2026".
export function formatDate(value: string): string {
    const [year, month, day] = value.slice(0, 10).split('-').map(Number);

    return new Date(year, month - 1, day).toLocaleDateString(LOCALE, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}
