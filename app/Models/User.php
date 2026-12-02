<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function borrowingRequests(): HasMany
    {
        return $this->hasMany(BorrowingRequest::class);
    }

    public function approvedBorrowingRequests(): HasMany
    {
        return $this->hasMany(
            BorrowingRequest::class,
            'approved_by'
        );
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function isAdmin(): bool
    {
        return $this->role?->role_name === 'Admin/Librarian';
    }

    public function isMember(): bool
    {
        return $this->role?->role_name === 'Member/Student';
    }

    public function hasBorrowedBook(int $bookId): bool
    {
        return $this->borrowingRequests()
            ->whereIn('status', ['borrowed', 'returned'])
            ->whereHas('items', function ($query) use ($bookId) {
                $query->where('book_id', $bookId);
            })
            ->exists();
    }
}
