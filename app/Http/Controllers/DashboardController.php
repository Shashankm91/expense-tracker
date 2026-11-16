<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        // The database adds everything up for us. We never load all rows into PHP.
        $totalIncome = (float) $user->transactions()->where('type', 'income')->sum('amount');
        $totalExpense = (float) $user->transactions()->where('type', 'expense')->sum('amount');

        $recentTransactions = $user->transactions()
            ->with('category')
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->take(5)
            ->get();

        // Expense categories that have transactions, with the total spent in each one.
        $expenseByCategory = $user->categories()
            ->where('type', 'expense')
            ->whereHas('transactions')
            ->withSum('transactions as total', 'amount')
            ->orderByDesc('total')
            ->get()
            ->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'total' => (float) $category->total,
            ]);

        return Inertia::render('dashboard', [
            'totals' => [
                'income' => $totalIncome,
                'expense' => $totalExpense,
                'balance' => round($totalIncome - $totalExpense, 2),
                'count' => $user->transactions()->count(),
            ],
            'recentTransactions' => $recentTransactions,
            'expenseByCategory' => $expenseByCategory,
            'monthlySummary' => $this->monthlySummary($user),
            'messages' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    // Income and expense totals for each of the last 6 months (one small query per month).
    private function monthlySummary(User $user): array
    {
        $summary = [];

        for ($monthsAgo = 5; $monthsAgo >= 0; $monthsAgo--) {
            $start = now()->startOfMonth()->subMonths($monthsAgo);
            $end = $start->copy()->endOfMonth();

            $totals = $user->transactions()
                ->whereBetween('transaction_date', [$start->toDateString(), $end->toDateString()])
                ->selectRaw("SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income")
                ->selectRaw("SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense")
                ->first();

            $summary[] = [
                'month' => $start->format('M Y'),
                'income' => (float) $totals->income,
                'expense' => (float) $totals->expense,
            ];
        }

        return $summary;
    }
}
