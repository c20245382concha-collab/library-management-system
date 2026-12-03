<?php

namespace App\Http\Controllers;

use App\Http\Requests\GenreRequest;
use App\Http\Requests\SearchRequest;
use App\Models\Genre;
use App\Services\GenreService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GenreController extends Controller
{
    public function __construct(
        private GenreService $genreService
    ) {}

    public function index(SearchRequest $request): Response
    {
        $isAdmin = $request->user()?->role?->role_name === 'Admin/Librarian';

        return Inertia::render('Genres/Index', [
            'title' => 'Genres',
            'items' => $this->genreService->getAll(
                search: $request->validated('search')
            ),
            'columns' => [
                ['key' => 'genre_name', 'label' => 'Genre'],
                ['key' => 'description', 'label' => 'Description'],
            ],
            'filters' => $request->safe()->only('search'),
            'canManage' => $isAdmin,
            'canCreate' => $isAdmin,
            'canEdit' => $isAdmin,
            'canShow' => true,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Genres/Create', [
            'title' => 'Genre',
            'resource' => 'genres',
        ]);
    }

    public function store(GenreRequest $request): RedirectResponse
    {
        $this->genreService->create($request->validated());

        return to_route('genres.index')
            ->with('success', 'Genre created successfully.');
    }

    public function show(Request $request, Genre $genre): Response
    {
        $genre->load([
            'books' => fn ($query) => $query
                ->with(['author', 'publisher'])
                ->latest(),
        ]);

        $isAdmin = $request->user()?->role?->role_name === 'Admin/Librarian';

        return Inertia::render('Genres/Show', [
            'title' => 'Genre',
            'item' => $genre,
            'columns' => [
                ['key' => 'genre_name', 'label' => 'Genre'],
                ['key' => 'description', 'label' => 'Description'],
            ],
            'canManage' => $isAdmin,
        ]);
    }

    public function edit(Genre $genre): Response
    {
        return Inertia::render('Genres/Edit', [
            'title' => 'Genre',
            'resource' => 'genres',
            'recordId' => $genre->id,
            'values' => $genre->only([
                'genre_name',
                'description',
                'cover_image_url',
            ]),
        ]);
    }

    public function update(GenreRequest $request, Genre $genre): RedirectResponse
    {
        $this->genreService->update($genre, $request->validated());

        return to_route('genres.index')
            ->with('success', 'Genre updated successfully.');
    }

    public function destroy(Genre $genre): RedirectResponse
    {
        $this->genreService->delete($genre);

        return to_route('genres.index')
            ->with('success', 'Genre deleted successfully.');
    }
}