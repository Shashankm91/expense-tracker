<?php

namespace App\Http\Controllers;

use App\Http\Requests\TransactionRequest;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        // Start from the logged-in user's transactions, then add filters one by one.
        $query = $user->transactions()->with('category');

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->input('search') . '%');
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->input('category_id'));
        }

        if ($request->filled('from')) {
            $query->whereDate('transaction_date', '>=', $request->input('from'));
        }

        if ($request->filled('to')) {
            $query->whereDate('transaction_date', '<=', $request->input('to'));
        }

        $transactions = $query
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('transactions/index', [
            'transactions' => $transactions,
            'categories' => $this->categoryOptions($request),
            'filters' => [
                'search' => $request->input('search', ''),
                'type' => $request->input('type', ''),
                'category_id' => $request->input('category_id', ''),
                'from' => $request->input('from', ''),
                'to' => $request->input('to', ''),
            ],
            'messages' => [
                'success' => session('success'),
                'error' => session('error'),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('transactions/create', [
            'categories' => $this->categoryOptions($request),
        ]);
    }

    public function store(TransactionRequest $request): RedirectResponse
    {
        // user_id comes from the login session, never from the form.
        $request->user()->transactions()->create($request->validated());

        return redirect()->route('transactions.index')
            ->with('success', 'Transaction created successfully.');
    }

    public function edit(Request $request, Transaction $transaction): Response
    {
        Gate::authorize('update', $transaction);

        return Inertia::render('transactions/edit', [
            'transaction' => $transaction,
            'categories' => $this->categoryOptions($request),
        ]);
    }

    public function update(TransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        $transaction->update($request->validated());

        return redirect()->route('transactions.index')
            ->with('success', 'Transaction updated successfully.');
    }

    public function destroy(Transaction $transaction): RedirectResponse
    {
        Gate::authorize('delete', $transaction);

        $transaction->delete();

        return redirect()->route('transactions.index')
            ->with('success', 'Transaction deleted successfully.');
    }

    // The logged-in user's categories, used by the filter and by the form dropdown.
    private function categoryOptions(Request $request)
    {
        return $request->user()->categories()->orderBy('name')->get(['id', 'name', 'type']);
    }
}
