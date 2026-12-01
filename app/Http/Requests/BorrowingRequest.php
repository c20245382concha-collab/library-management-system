<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BorrowingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'items' => [
                'required',
                'array',
                'min:1',
            ],

            'items.*.book_id' => [
                'required',
                'integer',
                'distinct',
                'exists:books,id',
            ],

            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'items.required' => 'Your cart is empty.',
            'items.min' => 'Please add at least one book to your cart.',
            'items.*.book_id.required' => 'A selected book is missing.',
            'items.*.book_id.distinct' => 'A book cannot appear more than once.',
            'items.*.book_id.exists' => 'One of the selected books no longer exists.',
            'items.*.quantity.required' => 'Please specify the quantity for each book.',
            'items.*.quantity.min' => 'Each book quantity must be at least 1.',
        ];
    }
}
