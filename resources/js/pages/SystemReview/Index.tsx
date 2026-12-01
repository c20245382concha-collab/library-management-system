
import ResourceIndex, {
    type ResourceIndexProps,
} from '@/components/resources/resource-index';

interface Props {
    reviews: ResourceIndexProps['items'];
    averageRating: number;
    totalReviews: number;
    filters?: ResourceIndexProps['filters'];
    canManage?: boolean;
}

export default function Index({
    reviews,
    averageRating,
    totalReviews,
    filters,
    canManage = true,
}: Props) {
    return (
        <ResourceIndex
            title="System Reviews"
            description="Browse feedback and ratings submitted by library users."
            resource="system-reviews"
            items={reviews}
            filters={filters}
            canManage={canManage}
            canCreate={true}
            canShow={false}
            canEdit={false}
            averageRating={averageRating}
            totalReviews={totalReviews}
            columns={[
                { key: 'name', label: 'Name' },
                { key: 'email', label: 'Email' },
                {
                    key: 'rating',
                    label: 'Rating',
                    render: (row) => {
                        const rating = Math.max(
                            0,
                            Math.min(5, Number(row.rating) || 0)
                        );

                        return (
                            <div
                                className="flex items-center gap-1 whitespace-nowrap"
                                aria-label={`${rating} out of 5 stars`}
                            >
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <span
                                        key={star}
                                        className={
                                            star <= rating
                                                ? 'text-yellow-500'
                                                : 'text-muted-foreground/30'
                                        }
                                    >
                                        ★
                                    </span>
                                ))}

                                <span className="ml-1 text-xs text-muted-foreground">
                                    ({rating}/5)
                                </span>
                            </div>
                        );
                    },
                },
                { key: 'feedback', label: 'Feedback' },
            ]}
        />
    );
}
