import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { productApi } from '../api/client';

export const useProducts = ({ search, category, sortBy, sortOrder }) => {
    return useInfiniteQuery({
        queryKey: ['products', { search, category, sortBy, sortOrder }],
        queryFn: async ({ pageParam = 1 }) => {
            return productApi.getProducts({
                page: pageParam,
                limit: 50, // Fetch 50 items per page to support smooth scrolling
                search,
                category,
                sortBy,
                sortOrder
            });
        },
        getNextPageParam: (lastPage) => {
            // If the current page is less than total pages, fetch the next one
            if (lastPage.meta.page < lastPage.meta.totalPages) {
                return lastPage.meta.page + 1;
            }
            return undefined; // No more pages
        },
    });
};

export const useProductDetail = (id) => {
    return useQuery({
        queryKey: ['product', id],
        queryFn: () => productApi.getProductById(id),
        enabled: !!id, // Only fetch if ID exists
        staleTime: 1000 * 60 * 5, // Cache for 5 minutes (Performance optimization)
    });
};
