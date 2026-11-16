<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        // On the update route, {category} exists and must belong to the logged-in user.
        $category = $this->route('category');

        return $category === null || $this->user()->can('update', $category);
    }

    public function rules(): array
    {
        $userId = $this->user()->id;

        return [
            'name' => [
                'required',
                'string',
                'max:100',
                // Same user + same type + same name is not allowed twice.
                Rule::unique('categories', 'name')
                    ->where('user_id', $userId)
                    ->where('type', $this->input('type'))
                    ->ignore($this->route('category')),
            ],
            'type' => ['required', Rule::in(['income', 'expense'])],
        ];
    }

    public function messages(): array
    {
        return [
            'name.unique' => 'You already have a category with this name and type.',
        ];
    }
}
