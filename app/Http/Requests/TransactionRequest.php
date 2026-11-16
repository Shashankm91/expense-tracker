<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        // On the update route, {transaction} exists and must belong to the logged-in user.
        $transaction = $this->route('transaction');

        return $transaction === null || $this->user()->can('update', $transaction);
    }

    public function rules(): array
    {
        $userId = $this->user()->id;

        return [
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999.99'],
            'type' => ['required', Rule::in(['income', 'expense'])],

            // The category must exist, belong to this user AND have the same type as the transaction.
            'category_id' => [
                'required',
                Rule::exists('categories', 'id')
                    ->where('user_id', $userId)
                    ->where('type', $this->input('type')),
            ],

            'description' => ['nullable', 'string', 'max:1000'],
            'transaction_date' => ['required', 'date'],
        ];
    }

    public function messages(): array
    {
        return [
            'amount.gt' => 'The amount must be greater than zero.',
            'category_id.exists' => 'Please choose one of your categories that matches the selected type.',
        ];
    }
}
