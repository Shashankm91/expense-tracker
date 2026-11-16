# Personal Expense Tracker: Install Guide

Ye zip ek **overlay** hai. Isme sirf custom files hain. Laravel + React Starter Kit tum khud banate ho, phir ye files upar se merge karte ho.

## 1. Project banao
```bash
composer global update laravel/installer
laravel new expense-tracker      # Starter kit: React, Auth: Laravel built-in
cd expense-tracker
```

## 2. MySQL database + .env
```sql
CREATE DATABASE expense_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
`.env` mein:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=expense_tracker
DB_USERNAME=root
DB_PASSWORD=your_password
```

## 3. Is zip ko project ke root mein unzip karo (folders merge honge)
Agar pehle `php artisan make:model ... -m` se migrations/models bana chuke ho, to wo purani migration files delete kar do. Is zip ki migrations use hongi.

Overwrite sirf ye ek file hogi: `resources/js/pages/dashboard.tsx` (starter kit ka dashboard replace hota hai, yehi chahiye).

## 4. Do chhote manual edits

### a) `app/Models/User.php`
Top par import add karo:
```php
use Illuminate\Database\Eloquent\Relations\HasMany;
```
Class ke andar ye do methods add karo:
```php
    public function categories(): HasMany
    {
        return $this->hasMany(Category::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }
```
Agar `implements MustVerifyEmail` active hai to hata do (email verification nahi chahiye).

### b) `routes/web.php`
1. Starter kit ka purana dashboard route delete karo (`Route::get('dashboard', ...)` wala, ya jo bhi `->name('dashboard')` wala ho).
2. File ke end mein ye line add karo:
```php
require __DIR__.'/expense.php';
```

## 5. Migrate, seed, run
```bash
php artisan migrate
php artisan db:seed --class=CategorySeeder   # optional: register karne ke baad, default categories ke liye
composer run dev
```

## 6. Tests
```bash
php artisan test
```
Tests default `phpunit.xml` ki database (usually SQLite in-memory) par chalte hain. MySQL ki zarurat nahi.

## Zip mein kya hai
| Folder | Files |
|---|---|
| `app/Models` | Category, Transaction |
| `app/Policies` | CategoryPolicy, TransactionPolicy (auto-discovered) |
| `app/Http/Requests` | CategoryRequest, TransactionRequest |
| `app/Http/Controllers` | Dashboard, Category, Transaction |
| `database/` | 2 migrations, 2 factories, CategorySeeder |
| `routes/expense.php` | saare app routes |
| `tests/Feature` | CategoryTest, TransactionTest, DashboardTest |
| `resources/js` | layout, components, pages, types, lib/format.ts |

## Currency badalni ho
`resources/js/lib/format.ts` ke top par `CURRENCY` aur `LOCALE` change karo (abhi INR / en-IN hai).

## Troubleshooting
- Profile link 404 de: starter kit ka profile URL alag ho to `resources/js/components/expense-sidebar.tsx` mein `/settings/profile` badlo.
- Sidebar 2 baar dikhe: starter kit ka `app.tsx` pages ko default layout mein wrap kar raha hai; mujhe `resources/js/app.tsx` paste karo.
- Logout kaam na kare: Fortify ka logout `POST /logout` hai; agar kit ka URL alag ho to sidebar mein badlo.
