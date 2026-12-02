<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $review = $this->route('review');

        return [
            'book_id' => [
                'required',
                'integer',
                'exists:books,id',
                Rule::unique('reviews', 'book_id')
                    ->where('user_id', $this->user()?->id)
                    ->ignore($review?->id),
            ],
            'stars' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:5000'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $bookId = (int) $this->input('book_id');

            if (
                $bookId > 0
                && $this->user()?->hasBorrowedBook($bookId) !== true
            ) {
                $validator->errors()->add(
                    'book_id',
                    'You can only review a book after borrowing it.'
                );
            }
        });
    }
}
