<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_dashboard_calculates_totals_for_the_logged_in_user(): void
    {
        $user = User::factory()->create();
        $salary = Category::factory()->for($user)->create(['name' => 'Salary', 'type' => 'income']);
        $food = Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);

        Transaction::factory()->forCategory($salary)->create(['amount' => 1000]);
        Transaction::factory()->forCategory($salary)->create(['amount' => 500]);
        Transaction::factory()->forCategory($food)->create(['amount' => 300.50]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('totals.income', fn ($value) => $value == 1500)
                ->where('totals.expense', fn ($value) => $value == 300.5)
                ->where('totals.balance', fn ($value) => $value == 1199.5)
                ->where('totals.count', 3)
                ->has('recentTransactions', 3));
    }

    public function test_dashboard_ignores_other_users_transactions(): void
    {
        $user = User::factory()->create();
        $mine = Category::factory()->for($user)->create(['type' => 'income']);
        Transaction::factory()->forCategory($mine)->create(['amount' => 100]);

        $others = Category::factory()->create(['type' => 'income']);
        Transaction::factory()->forCategory($others)->create(['amount' => 9999]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertInertia(fn (Assert $page) => $page
                ->where('totals.income', fn ($value) => $value == 100)
                ->where('totals.count', 1));
    }

    public function test_expense_breakdown_groups_totals_by_category(): void
    {
        $user = User::factory()->create();
        $food = Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);
        $rent = Category::factory()->for($user)->create(['name' => 'Rent', 'type' => 'expense']);
        Category::factory()->for($user)->create(['name' => 'Unused', 'type' => 'expense']);

        Transaction::factory()->forCategory($food)->create(['amount' => 100]);
        Transaction::factory()->forCategory($food)->create(['amount' => 50]);
        Transaction::factory()->forCategory($rent)->create(['amount' => 800]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertInertia(fn (Assert $page) => $page
                ->has('expenseByCategory', 2)
                ->where('expenseByCategory.0.name', 'Rent')
                ->where('expenseByCategory.0.total', fn ($value) => $value == 800)
                ->where('expenseByCategory.1.name', 'Food')
                ->where('expenseByCategory.1.total', fn ($value) => $value == 150));
    }

    public function test_monthly_summary_has_six_months_and_includes_this_month(): void
    {
        $user = User::factory()->create();
        $salary = Category::factory()->for($user)->create(['type' => 'income']);
        Transaction::factory()->forCategory($salary)->create(['amount' => 250, 'transaction_date' => now()->toDateString()]);

        $this->actingAs($user)
            ->get('/dashboard')
            ->assertInertia(fn (Assert $page) => $page
                ->has('monthlySummary', 6)
                ->where('monthlySummary.5.income', fn ($value) => $value == 250));
    }
}
