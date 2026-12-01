<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        /*
         * Persistent member shopping cart.
         */
        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->foreignId('book_id')
                ->constrained('books')
                ->cascadeOnDelete();

            $table->unsignedInteger('quantity')->default(1);

            $table->timestamps();

            $table->unique(['user_id', 'book_id']);
        });

        /*
         * Books belonging to each grouped borrowing request.
         */
        Schema::create('borrowing_request_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('borrowing_request_id')
                ->constrained('borrowing_requests')
                ->cascadeOnDelete();

            $table->foreignId('book_id')
                ->constrained('books')
                ->restrictOnDelete();

            $table->unsignedInteger('quantity')->default(1);

            $table->timestamps();

            $table->unique(['borrowing_request_id', 'book_id']);
        });

        /*
         * Preserve existing borrowing requests.
         * Each old request becomes one child item with quantity 1.
         */
        DB::table('borrowing_requests')
            ->select(['id', 'book_id'])
            ->orderBy('id')
            ->chunk(500, function ($requests) {
                $items = [];

                foreach ($requests as $request) {
                    $items[] = [
                        'borrowing_request_id' => $request->id,
                        'book_id' => $request->book_id,
                        'quantity' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }

                if (! empty($items)) {
                    DB::table('borrowing_request_items')->insert($items);
                }
            });

        /*
         * Remove the old single-book relationship from the parent request.
         */
        Schema::table('borrowing_requests', function (Blueprint $table) {
            $table->dropForeign(['book_id']);
            $table->dropIndex(['book_id', 'status']);
            $table->dropColumn('book_id');
        });
    }

    public function down(): void
    {
        /*
         * Check whether rollback is possible BEFORE changing the schema.
         */
        $requests = DB::table('borrowing_request_items')
            ->select([
                'borrowing_request_id',
                'book_id',
            ])
            ->orderBy('id')
            ->get()
            ->groupBy('borrowing_request_id');

        $hasMultipleBooks = $requests->contains(
            fn ($items) => $items->count() > 1
        );

        if ($hasMultipleBooks) {
            throw new RuntimeException(
                'Cannot roll back: grouped borrowing requests contain multiple books.'
            );
        }

        $requestsWithoutBooks = DB::table('borrowing_requests')
            ->whereNotIn(
                'id',
                DB::table('borrowing_request_items')
                    ->select('borrowing_request_id')
            )
            ->exists();

        if ($requestsWithoutBooks) {
            throw new RuntimeException(
                'Cannot roll back: some borrowing requests have no associated books.'
            );
        }

        /*
         * Restore the original single-book column.
         */
        Schema::table('borrowing_requests', function (Blueprint $table) {
            $table->foreignId('book_id')
                ->nullable()
                ->after('user_id')
                ->constrained('books')
                ->restrictOnDelete();
        });

        /*
         * Restore the first book for each request.
         */
        foreach ($requests as $requestId => $items) {
            DB::table('borrowing_requests')
                ->where('id', $requestId)
                ->update([
                    'book_id' => $items->first()->book_id,
                ]);
        }

        /*
         * Restore the original index.
         */
        Schema::table('borrowing_requests', function (Blueprint $table) {
            $table->index(['book_id', 'status']);
        });

        /*
         * Remove the new tables.
         */
        Schema::dropIfExists('borrowing_request_items');
        Schema::dropIfExists('cart_items');
    }
};
