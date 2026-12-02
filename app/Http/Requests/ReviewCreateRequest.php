<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReviewCreateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'book_id' => ['sometimes', 'nullable', 'integer', 'exists:books,id'],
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
