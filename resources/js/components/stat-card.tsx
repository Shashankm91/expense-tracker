import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string;
    icon: LucideIcon;
    iconClassName: string; // Tailwind classes for the icon bubble, e.g. "bg-emerald-100 text-emerald-600"
}

export default function StatCard({ title, value, icon: Icon, iconClassName }: StatCardProps) {
    return (
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`flex h-12 w-12 items-center justify-center rounded-full ${iconClassName}`}>
                <Icon className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500">{title}</p>
                <p className="text-2xl font-semibold text-slate-900">{value}</p>
            </div>
        </div>
    );
}
