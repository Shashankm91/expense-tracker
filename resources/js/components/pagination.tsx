import { Link } from '@inertiajs/react';
import type { Paginated } from '@/types/expense';

// Previous / Next buttons. Laravel's paginator already gives us the URLs (with filters kept).
export default function Pagination({ paginator }: { paginator: Paginated<unknown> }) {
    if (paginator.total === 0) {
        return null;
    }

    const buttonClass = 'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700';
    const disabledClass = 'rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-400';

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
            <p className="text-sm text-slate-500">
                Showing {paginator.from} to {paginator.to} of {paginator.total} results
            </p>

            <div className="flex items-center gap-2">
                {paginator.prev_page_url ? (
                    <Link href={paginator.prev_page_url} preserveScroll className={`${buttonClass} hover:bg-slate-50`}>
                        Previous
                    </Link>
                ) : (
                    <span className={disabledClass}>Previous</span>
                )}

                <span className="text-sm text-slate-500">
                    Page {paginator.current_page} of {paginator.last_page}
                </span>

                {paginator.next_page_url ? (
                    <Link href={paginator.next_page_url} preserveScroll className={`${buttonClass} hover:bg-slate-50`}>
                        Next
                    </Link>
                ) : (
                    <span className={disabledClass}>Next</span>
                )}
            </div>
        </div>
    );
}
