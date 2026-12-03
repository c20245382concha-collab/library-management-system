<?php

namespace App\Services;

use App\Models\Genre;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class GenreService
{
    public function getAll(int $perPage = 12, ?string $search = null): LengthAwarePaginator
    {
        return Genre::query()
            ->when($search, function ($query, $search) {
                $search = '%'.mb_strtolower(trim($search)).'%';

                $query->where(function ($query) use ($search) {
                    $query->whereRaw('LOWER(genre_name) LIKE ?', [$search])
                        ->orWhereRaw('LOWER(description) LIKE ?', [$search]);
                });
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();
    }

    public function create(array $data): Genre
    {
        return Genre::create($this->sanitize($data));
    }

    public function update(Genre $genre, array $data): Genre
    {
        $genre->update($this->sanitize($data));

        return $genre->refresh();
    }

    public function delete(Genre $genre): void
    {
        $genre->delete();
    }

    private function sanitize(array $data): array
    {
        return [
            'genre_name' => trim(strip_tags($data['genre_name'])),
            'description' => isset($data['description'])
                ? trim(strip_tags($data['description']))
                : null,

            'cover_image_url' => !empty($data['cover_image_url'])
                ? trim($data['cover_image_url'])
                : null,
        ];
    }
}