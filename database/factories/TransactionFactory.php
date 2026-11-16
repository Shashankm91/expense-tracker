<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TransactionFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'category_id' => Category::factory(),
            'title' => fake()->sentence(3),
            'amount' => fake()->randomFloat(2, 10, 5000),
            'type' => 'expense',
            'description' => null,
            'transaction_date' => now()->toDateString(),
        ];
    }

    // Use this in tests: owner and type are copied from the category, so they always match.
    public function forCategory(Category $category): static
    {
        return $this->state(fn () => [
            'user_id' => $category->user_id,
            'category_id' => $category->id,
            'type' => $category->type,
        ]);
    }
}
