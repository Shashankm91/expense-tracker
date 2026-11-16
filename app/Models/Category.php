<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory;

    // user_id is NOT fillable. It is always set through $user->categories()->create().
    protected $fillable = ['name', 'type'];

    // The user who owns this category.
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // All transactions that use this category.
    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }
}
