import type { Field } from '@/components/resources/resource-form';

export function getPublisherFields(): Field[] {
    return [
        {
            name: 'publisher_name',
            label: 'Publisher Name',
            required: true,
            placeholder: 'Enter publisher name',
        },
        {
            name: 'description',
            label: 'Description',
            type: 'textarea',
            required: false,
            placeholder: 'Write a short description about this publisher...',
        },
    ];
}
