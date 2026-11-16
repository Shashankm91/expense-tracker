import type { InputHTMLAttributes } from 'react';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

// A label + input + validation error, so we do not repeat this in every form.
export default function FormInput({ label, error, id, ...inputProps }: FormInputProps) {
    const inputId = id ?? inputProps.name;

    return (
        <div>
            <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-slate-700">
                {label}
            </label>
            <input
                id={inputId}
                {...inputProps}
                className={`block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    error ? 'border-red-400' : 'border-slate-300'
                }`}
            />
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
    );
}
