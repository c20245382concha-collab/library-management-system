<?php

use App\Http\Controllers\AuthorController;
use App\Http\Controllers\AuthorProfileController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\BorrowingRequestController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GenreController;
use App\Http\Controllers\PublisherController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SystemReviewController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

/*
|--------------------------------------------------------------------------
| Authenticated Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth'])->group(function () {

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');

    // Books - View only
    Route::get('/books', [BookController::class, 'index'])
        ->name('books.index');

    Route::get('/books/{book}', [BookController::class, 'show'])
        ->whereNumber('book')
        ->name('books.show');

    // Genres - View only
    Route::get('/genres', [GenreController::class, 'index'])
        ->name('genres.index');

    Route::get('/genres/{genre}', [GenreController::class, 'show'])
        ->whereNumber('genre')
        ->name('genres.show');

    // Authors - View only
    Route::get('/authors', [AuthorController::class, 'index'])
        ->name('authors.index');

    Route::get('/authors/{author}', [AuthorController::class, 'show'])
        ->whereNumber('author')
        ->name('authors.show');

    /*
    |--------------------------------------------------------------------------
    | System Reviews
    |--------------------------------------------------------------------------
    */

    Route::get('/system-reviews', [SystemReviewController::class, 'index'])
        ->name('system-reviews.index');

    Route::get('/system-reviews/create', [SystemReviewController::class, 'create'])
        ->name('system-reviews.create');

    Route::get('/system-reviews/{systemReview}', [SystemReviewController::class, 'show'])
        ->whereNumber('systemReview')
        ->name('system-reviews.show');

    Route::post('/system-reviews', [SystemReviewController::class, 'store'])
        ->name('system-reviews.store');

    Route::post('/user-guide/dismiss', function (Request $request) {
        $request->user()
            ->forceFill(['has_seen_guide' => true])
            ->save();

        return back();
    })->name('user-guide.dismiss');
    /*
    |--------------------------------------------------------------------------
    | Member / Student Routes
    |--------------------------------------------------------------------------
    */

    Route::middleware(['role:Member/Student'])->group(function () {

        // Cart
        Route::get('/cart', [CartController::class, 'index'])
            ->name('cart.index');

        Route::post('/cart/{book}', [CartController::class, 'store'])
            ->name('cart.store');

        Route::patch('/cart/{cartItem}', [CartController::class, 'update'])
            ->name('cart.update');

        Route::delete('/cart/{cartItem}', [CartController::class, 'destroy'])
            ->name('cart.destroy');

        // Borrowing Requests
        Route::get('/my-borrowing-requests', [BorrowingRequestController::class, 'myRequests'])
            ->name('borrowing-requests.mine');

        Route::post('/borrowing-requests', [BorrowingRequestController::class, 'store'])
            ->name('borrowing-requests.store');

        Route::post('/books/{book}/borrowing-requests', [BorrowingRequestController::class, 'requestBook'])
            ->whereNumber('book')
            ->name('borrowing-requests.book');

        // Cancel own pending borrowing request
        Route::patch(
            '/borrowing-requests/{borrowingRequest}/cancel',
            [BorrowingRequestController::class, 'cancel']
        )->name('borrowing-requests.cancel');

        // Reviews
        Route::get('/reviews/create', [ReviewController::class, 'create'])
            ->name('reviews.create');

        Route::post('/reviews', [ReviewController::class, 'store'])
            ->name('reviews.store');

        Route::get('/reviews/{review}/edit', [ReviewController::class, 'edit'])
            ->middleware('can:update,review')
            ->name('reviews.edit');

        Route::put('/reviews/{review}', [ReviewController::class, 'update'])
            ->middleware('can:update,review')
            ->name('reviews.update');

        Route::delete('/reviews/{review}', [ReviewController::class, 'destroy'])
            ->middleware('can:delete,review')
            ->name('reviews.destroy');
    });
});

/*
|--------------------------------------------------------------------------
| Admin / Librarian Routes
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'role:Admin/Librarian'])->group(function () {

    // System Reviews Management
    Route::resource('/system-reviews', SystemReviewController::class)
        ->except(['index', 'show', 'create', 'store']);

    // Books Management
    Route::resource('/books', BookController::class)
        ->except(['index', 'show']);

    // Authors Management
    Route::resource('/authors', AuthorController::class)
        ->except(['index', 'show']);

    // Author Profiles
    Route::resource('/author-profiles', AuthorProfileController::class);

    // Publishers
    Route::resource('/publishers', PublisherController::class);

    // Genres Management
    Route::resource('/genres', GenreController::class)
        ->except(['index', 'show']);

    // Users
    Route::resource('/users', UserController::class);

    /*
    |--------------------------------------------------------------------------
    | Borrowing Requests Management
    |--------------------------------------------------------------------------
    */

    Route::get('/borrowing-requests', [BorrowingRequestController::class, 'index'])
        ->name('borrowing-requests.index');

    Route::patch('/borrowing-requests/{borrowingRequest}/approve', [BorrowingRequestController::class, 'approve'])
        ->name('borrowing-requests.approve');

    Route::patch('/borrowing-requests/{borrowingRequest}/reject', [BorrowingRequestController::class, 'reject'])
        ->name('borrowing-requests.reject');

    Route::patch('/borrowing-requests/{borrowingRequest}/issue', [BorrowingRequestController::class, 'issue'])
        ->name('borrowing-requests.issue');

    Route::patch('/borrowing-requests/{borrowingRequest}/return', [BorrowingRequestController::class, 'returnBook'])
        ->name('borrowing-requests.return');

    // Reviews Management
    Route::get('/reviews', [ReviewController::class, 'index'])
        ->name('reviews.index');
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
