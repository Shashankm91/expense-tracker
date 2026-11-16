import type { SelectHTMLAttributes } from 'react';

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string;
}

// A label + select + validation error. Pass <option> elements as children.
export default function FormSelect({ label, error, id, children, ...selectProps }: FormSelectProps) {
    const selectId = id ?? selectProps.name;

    return (
        <div>
            <label htmlFor={selectId} className="mb-1 block text-sm font-medium text-slate-700">
                {label}
            </label>
            <select
                id={selectId}
                {...selectProps}
                className={`block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    error ? 'border-red-400' : 'border-slate-300'
                }`}
            >
                {children}
            </select>
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}
