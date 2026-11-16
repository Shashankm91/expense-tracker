import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeftRight, LayoutDashboard, LogOut, Tags, User, Wallet, type LucideIcon } from 'lucide-react';

interface NavItem {
    label: string;
    href: string;
    match: string; // the sidebar item is highlighted when the current URL starts with this
    icon: LucideIcon;
}

const navItems: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard', match: '/dashboard', icon: LayoutDashboard },
    { label: 'Transactions', href: '/transactions', match: '/transactions', icon: ArrowLeftRight },
    { label: 'Categories', href: '/categories', match: '/categories', icon: Tags },
    // { label: 'Profile', href: '/settings/profile', match: '/settings', icon: User },
];

export default function ExpenseSidebar({ onNavigate }: { onNavigate: () => void }) {
    const { url } = usePage();

    return (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-6">
                <Wallet className="h-6 w-6 text-indigo-600" />
                <span className="text-lg font-semibold text-slate-900">Expense Tracker</span>
            </div>

            <nav className="flex-1 space-y-1 p-4">
                {navItems.map((item) => {
                    const isActive = url.startsWith(item.match);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                                isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-slate-200 p-4">
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                    <LogOut className="h-5 w-5" />
                    Logout
                </button>
            </div>
        </div>
    );
}
