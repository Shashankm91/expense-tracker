<?php

namespace App\Policies;

use App\Models\Category;
use App\Models\User;

class CategoryPolicy
{
    // A user may only edit their own categories.
    public function update(User $user, Category $category): bool
    {
        return $user->id === $category->user_id;
    }

    // A user may only delete their own categories.
    public function delete(User $user, Category $category): bool
    {
        return $user->id === $category->user_id;
    }
}
