import { usePage } from '@inertiajs/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { Messages } from '@/types/expense';

// Shows the success / error message that the controller sent with redirect()->with(...).
export default function FlashMessage() {
    const { messages } = usePage<{ messages?: Messages }>().props;

    if (!messages?.success && !messages?.error) {
        return null;
    }

    return (
        <div className="mb-6 space-y-3">
            {messages.success && (
                <div role="alert" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {messages.success}
                </div>
            )}
            {messages.error && (
                <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <XCircle className="h-4 w-4 shrink-0" />
                    {messages.error}
                </div>
            )}
        </div>
    );
}
