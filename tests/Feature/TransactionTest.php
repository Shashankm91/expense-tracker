<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TransactionTest extends TestCase
{
    use RefreshDatabase;

    private function validData(Category $category, array $overrides = []): array
    {
        return array_merge([
            'title' => 'Test transaction',
            'amount' => '1500.50',
            'type' => $category->type,
            'category_id' => $category->id,
            'description' => 'Some note',
            'transaction_date' => '2026-11-10',
        ], $overrides);
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/transactions')->assertRedirect('/login');
    }

    public function test_user_can_create_an_income_transaction(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['name' => 'Salary', 'type' => 'income']);

        $this->actingAs($user)
            ->post('/transactions', $this->validData($category, ['title' => 'November salary']))
            ->assertRedirect('/transactions')
            ->assertSessionHas('success');

        $transaction = Transaction::first();
        $this->assertSame($user->id, $transaction->user_id);
        $this->assertSame('income', $transaction->type);
        $this->assertSame('1500.50', $transaction->amount);
    }

    public function test_user_can_create_an_expense_transaction(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);

        $this->actingAs($user)
            ->post('/transactions', $this->validData($category, ['title' => 'Lunch']))
            ->assertRedirect('/transactions');

        $this->assertDatabaseHas('transactions', [
            'user_id' => $user->id,
            'title' => 'Lunch',
            'type' => 'expense',
        ]);
    }

    public function test_required_fields_are_validated(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/transactions', [])
            ->assertSessionHasErrors(['title', 'amount', 'type', 'category_id', 'transaction_date']);
    }

    public function test_amount_must_be_greater_than_zero(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['type' => 'expense']);

        $this->actingAs($user)
            ->post('/transactions', $this->validData($category, ['amount' => '0']))
            ->assertSessionHasErrors('amount');

        $this->actingAs($user)
            ->post('/transactions', $this->validData($category, ['amount' => '-5']))
            ->assertSessionHasErrors('amount');

        $this->assertSame(0, Transaction::count());
    }

    public function test_category_type_must_match_transaction_type(): void
    {
        $user = User::factory()->create();
        $incomeCategory = Category::factory()->for($user)->create(['type' => 'income']);

        $this->actingAs($user)
            ->post('/transactions', $this->validData($incomeCategory, ['type' => 'expense']))
            ->assertSessionHasErrors('category_id');

        $this->assertSame(0, Transaction::count());
    }

    public function test_user_cannot_use_another_users_category(): void
    {
        $user = User::factory()->create();
        $othersCategory = Category::factory()->create(['type' => 'expense']);

        $this->actingAs($user)
            ->post('/transactions', $this->validData($othersCategory))
            ->assertSessionHasErrors('category_id');

        $this->assertSame(0, Transaction::count());
    }

    public function test_user_id_from_the_form_is_ignored(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $category = Category::factory()->for($user)->create(['type' => 'expense']);

        $this->actingAs($user)
            ->post('/transactions', $this->validData($category, ['user_id' => $other->id]));

        $this->assertSame($user->id, Transaction::first()->user_id);
    }

    public function test_user_can_update_their_transaction(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['type' => 'expense']);
        $transaction = Transaction::factory()->forCategory($category)->create(['title' => 'Old title']);

        $this->actingAs($user)
            ->put("/transactions/{$transaction->id}", $this->validData($category, ['title' => 'New title']))
            ->assertRedirect('/transactions')
            ->assertSessionHas('success');

        $this->assertSame('New title', $transaction->fresh()->title);
    }

    public function test_user_can_delete_their_transaction(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['type' => 'expense']);
        $transaction = Transaction::factory()->forCategory($category)->create();

        $this->actingAs($user)
            ->delete("/transactions/{$transaction->id}")
            ->assertRedirect('/transactions')
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('transactions', ['id' => $transaction->id]);
    }

    public function test_user_cannot_access_another_users_transaction(): void
    {
        $user = User::factory()->create();
        $othersCategory = Category::factory()->create(['type' => 'expense']);
        $transaction = Transaction::factory()->forCategory($othersCategory)->create(['title' => 'Private']);

        $this->actingAs($user)->get("/transactions/{$transaction->id}/edit")->assertForbidden();

        $this->actingAs($user)
            ->put("/transactions/{$transaction->id}", $this->validData($othersCategory, ['title' => 'Hacked']))
            ->assertForbidden();

        $this->actingAs($user)->delete("/transactions/{$transaction->id}")->assertForbidden();

        $this->assertSame('Private', $transaction->fresh()->title);
    }

    public function test_user_only_sees_their_own_transactions(): void
    {
        $user = User::factory()->create();
        $mine = Category::factory()->for($user)->create(['type' => 'expense']);
        Transaction::factory()->forCategory($mine)->create(['title' => 'Mine']);

        $others = Category::factory()->create(['type' => 'expense']);
        Transaction::factory()->forCategory($others)->create(['title' => 'Not mine']);

        $this->actingAs($user)
            ->get('/transactions')
            ->assertInertia(fn (Assert $page) => $page
                ->component('transactions/index')
                ->has('transactions.data', 1)
                ->where('transactions.data.0.title', 'Mine'));
    }

    public function test_transactions_can_be_filtered_by_search_type_category_and_date(): void
    {
        $user = User::factory()->create();
        $salary = Category::factory()->for($user)->create(['name' => 'Salary', 'type' => 'income']);
        $food = Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);
        $rent = Category::factory()->for($user)->create(['name' => 'Rent', 'type' => 'expense']);

        Transaction::factory()->forCategory($salary)->create(['title' => 'Monthly pay', 'transaction_date' => '2026-11-01']);
        Transaction::factory()->forCategory($food)->create(['title' => 'Pizza night', 'transaction_date' => '2026-11-05']);
        Transaction::factory()->forCategory($food)->create(['title' => 'Groceries', 'transaction_date' => '2026-11-20']);
        Transaction::factory()->forCategory($rent)->create(['title' => 'November rent', 'transaction_date' => '2026-11-02']);

        $this->actingAs($user);

        // No filter: all four
        $this->get('/transactions')->assertInertia(fn (Assert $page) => $page->has('transactions.data', 4));

        // Search by title
        $this->get('/transactions?search=pizza')->assertInertia(fn (Assert $page) => $page->has('transactions.data', 1));

        // Filter by type
        $this->get('/transactions?type=income')->assertInertia(fn (Assert $page) => $page->has('transactions.data', 1));
        $this->get('/transactions?type=expense')->assertInertia(fn (Assert $page) => $page->has('transactions.data', 3));

        // Filter by category
        $this->get("/transactions?category_id={$food->id}")->assertInertia(fn (Assert $page) => $page->has('transactions.data', 2));

        // Filter by date range
        $this->get('/transactions?from=2026-11-02&to=2026-11-05')->assertInertia(fn (Assert $page) => $page->has('transactions.data', 2));
        $this->get('/transactions?from=2026-11-10')->assertInertia(fn (Assert $page) => $page->has('transactions.data', 1));

        // Filters can be combined
        $this->get("/transactions?type=expense&category_id={$food->id}&from=2026-11-10")
            ->assertInertia(fn (Assert $page) => $page
                ->has('transactions.data', 1)
                ->where('transactions.data.0.title', 'Groceries'));
    }
}
