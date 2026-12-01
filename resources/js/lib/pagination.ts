export function paginationHref(url: string): string {
    const parsedUrl = new URL(url, 'http://pagination.local');

    return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
}
