import type { Field } from '@/components/resources/resource-form';

export function getGenreFields(): Field[] {
    return [
        {
            name: 'genre_name',
            label: 'Genre Name',
            required: true,
            placeholder: 'Enter genre name',
        },
        {
            name: 'description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Describe this genre',
        },
        {
            name: 'cover_image_url',
            label: 'Cover Image URL',
            type: 'url',
            imagePreview: true,
            required: false,
            placeholder: 'https://example.com/genre-cover.jpg',
        },
    ];
}