import { usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import ExpenseSidebar from '@/components/expense-sidebar';
import FlashMessage from '@/components/flash-message';

// One layout for every page: sidebar on the left, top bar and content on the right.
export default function ExpenseLayout({ children }: { children: ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { auth } = usePage<{ auth?: { user?: { name: string } } }>().props;
    const userName = auth?.user?.name ?? '';

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            {/* Dark overlay behind the sidebar on mobile */}
            {sidebarOpen && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

            <aside
                className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <ExpenseSidebar onNavigate={() => setSidebarOpen(false)} />
            </aside>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
                    <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
                        <Menu className="h-5 w-5" />
                    </button>
                    <div className="ml-auto flex items-center gap-3">
                        <span className="text-sm text-slate-600">{userName}</span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                            {userName.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl p-4 sm:p-6">
                    <FlashMessage />
                    {children}
                </main>
            </div>
        </div>
    );
}
