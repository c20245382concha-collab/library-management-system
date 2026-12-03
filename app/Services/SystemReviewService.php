<?php

namespace App\Services;

use App\Models\SystemReview;

class SystemReviewService
{
    public function paginate(?string $search = null, int $perPage = 12)
    {
        return SystemReview::query()
            ->when($search, function ($query, $search) {
                $search = '%'.mb_strtolower(trim($search)).'%';

                $query->where(function ($q) use ($search) {
                    $q->whereRaw('LOWER(name) LIKE ?', [$search])
                        ->orWhereRaw('LOWER(email) LIKE ?', [$search]);
                });
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();
    }

    private function sanitize(array $data): array
    {
        return [
            'name' => strip_tags(trim($data['name'])),
            'email' => strtolower(trim($data['email'])),
            'rating' => (int) $data['rating'],
            'feedback' => strip_tags(trim($data['feedback'])),
        ];
    }

    public function create(array $data): SystemReview
    {
        return SystemReview::create(
            $this->sanitize($data)
        );
    }

    public function update(SystemReview $systemReview, array $data): bool
    {
        return $systemReview->update(
            $this->sanitize($data)
        );
    }

    public function delete(SystemReview $systemReview): bool
    {
        return $systemReview->delete();
    }
}
