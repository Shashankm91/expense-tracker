<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $defaultCategories = [
            'income' => ['Salary', 'Freelance', 'Bonus', 'Investments'],
            'expense' => ['Food', 'Rent', 'Transport', 'Utilities', 'Shopping', 'Health', 'Entertainment'],
        ];

        foreach (User::all() as $user) {
            foreach ($defaultCategories as $type => $names) {
                foreach ($names as $name) {
                    $user->categories()->firstOrCreate([
                        'name' => $name,
                        'type' => $type,
                    ]);
                }
            }
        }
    }
}
