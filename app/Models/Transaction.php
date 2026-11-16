<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    use HasFactory;

    // user_id is NOT fillable. It is always set through $user->transactions()->create().
    protected $fillable = [
        'category_id',
        'title',
        'amount',
        'type',
        'description',
        'transaction_date',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            // "date:Y-m-d" keeps the date in a format that <input type="date"> understands.
            'transaction_date' => 'date:Y-m-d',
        ];
    }

    // The user who owns this transaction.
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // The category this transaction belongs to.
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
