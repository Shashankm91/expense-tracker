<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get('/categories')->assertRedirect('/login');
    }

    public function test_user_only_sees_their_own_categories(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);
        Category::factory()->create(['name' => 'Secret', 'type' => 'expense']);

        $this->actingAs($user)
            ->get('/categories')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('categories/index')
                ->has('categories.data', 1)
                ->where('categories.data.0.name', 'Food'));
    }

    public function test_categories_can_be_searched(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);
        Category::factory()->for($user)->create(['name' => 'Salary', 'type' => 'income']);

        $this->actingAs($user)
            ->get('/categories?search=sal')
            ->assertInertia(fn (Assert $page) => $page
                ->has('categories.data', 1)
                ->where('categories.data.0.name', 'Salary'));
    }

    public function test_user_can_create_a_category(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/categories', ['name' => 'Food', 'type' => 'expense'])
            ->assertRedirect('/categories')
            ->assertSessionHas('success');

        $this->assertDatabaseHas('categories', [
            'user_id' => $user->id,
            'name' => 'Food',
            'type' => 'expense',
        ]);
    }

    public function test_category_name_and_type_are_required(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/categories', [])
            ->assertSessionHasErrors(['name', 'type']);
    }

    public function test_duplicate_category_for_same_user_and_type_is_rejected(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);

        $this->actingAs($user)
            ->post('/categories', ['name' => 'Food', 'type' => 'expense'])
            ->assertSessionHasErrors('name');

        $this->assertSame(1, $user->categories()->count());
    }

    public function test_same_name_is_allowed_for_a_different_type(): void
    {
        $user = User::factory()->create();
        Category::factory()->for($user)->create(['name' => 'Other', 'type' => 'expense']);

        $this->actingAs($user)
            ->post('/categories', ['name' => 'Other', 'type' => 'income'])
            ->assertSessionHasNoErrors();

        $this->assertSame(2, $user->categories()->count());
    }

    public function test_another_user_can_use_the_same_category_name(): void
    {
        $user = User::factory()->create();
        Category::factory()->create(['name' => 'Food', 'type' => 'expense']);

        $this->actingAs($user)
            ->post('/categories', ['name' => 'Food', 'type' => 'expense'])
            ->assertSessionHasNoErrors();

        $this->assertSame(1, $user->categories()->count());
    }

    public function test_user_can_update_their_category(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);

        $this->actingAs($user)
            ->put("/categories/{$category->id}", ['name' => 'Groceries', 'type' => 'expense'])
            ->assertRedirect('/categories')
            ->assertSessionHas('success');

        $this->assertSame('Groceries', $category->fresh()->name);
    }

    public function test_category_type_cannot_change_when_it_has_transactions(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['name' => 'Food', 'type' => 'expense']);
        Transaction::factory()->forCategory($category)->create();

        $this->actingAs($user)
            ->put("/categories/{$category->id}", ['name' => 'Food', 'type' => 'income'])
            ->assertSessionHasErrors('type');

        $this->assertSame('expense', $category->fresh()->type);
    }

    public function test_user_cannot_edit_another_users_category(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->create(['name' => 'Secret', 'type' => 'expense']);

        $this->actingAs($user)->get("/categories/{$category->id}/edit")->assertForbidden();

        $this->actingAs($user)
            ->put("/categories/{$category->id}", ['name' => 'Hacked', 'type' => 'expense'])
            ->assertForbidden();

        $this->assertSame('Secret', $category->fresh()->name);
    }

    public function test_user_cannot_delete_another_users_category(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->create();

        $this->actingAs($user)->delete("/categories/{$category->id}")->assertForbidden();

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_category_with_transactions_cannot_be_deleted(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create(['type' => 'expense']);
        Transaction::factory()->forCategory($category)->create();

        $this->actingAs($user)
            ->delete("/categories/{$category->id}")
            ->assertRedirect('/categories')
            ->assertSessionHas('error');

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_unused_category_can_be_deleted(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->for($user)->create();

        $this->actingAs($user)
            ->delete("/categories/{$category->id}")
            ->assertRedirect('/categories')
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }
}
