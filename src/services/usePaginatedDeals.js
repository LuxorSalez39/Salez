import { useCallback, useEffect, useMemo, useState } from 'react';
import { dealsService } from '../services/dealsService';
import { clearQueryCache, runDedupedQuery } from '../services/requestCache';
import { normalizeError } from '../services/queryHelpers';

export function usePaginatedDeals(options = {}) {
    const {
        search = '',
        storeId = null,
        categoryId = null,
        locationId = null,
        dealType = null,
        minDiscount = null,
        minPrice = null,
        maxPrice = null,
        featuredOnly = false,
        sortBy = 'newest',
        page = 1,
        pageSize = 12,
    } = options;

    const queryParams = useMemo(
        () => ({
            search: search.trim(),
            storeId: storeId || null,
            categoryId: categoryId || null,
            locationId: locationId || null,
            dealType: dealType || null,
            minDiscount: minDiscount ?? null,
            minPrice: minPrice ?? null,
            maxPrice: maxPrice ?? null,
            featuredOnly: Boolean(featuredOnly),
            sortBy,
            page: Math.max(1, Number(page) || 1),
            pageSize: Math.min(50, Math.max(1, Number(pageSize) || 12)),
        }),
        [
            search,
            storeId,
            categoryId,
            locationId,
            dealType,
            minDiscount,
            minPrice,
            maxPrice,
            featuredOnly,
            sortBy,
            page,
            pageSize,
        ]
    );

    const cacheKey = useMemo(() => `deals:${JSON.stringify(queryParams)}`, [queryParams]);
    const requestId = `${cacheKey}:${reloadToken}`;

    const [state, setState] = useState({
        items: [],
        totalCount: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
        loading: true,
        error: null,
        isEmpty: false,
        settledRequestId: null,
    });

    const [reloadToken, setReloadToken] = useState(0);

    const retry = useCallback(() => {
        clearQueryCache(cacheKey);
        setReloadToken((n) => n + 1);
    }, [cacheKey]);

    useEffect(() => {
        let active = true;
        const forceRefresh = reloadToken > 0;

        runDedupedQuery(cacheKey, () => dealsService.getActiveDeals(queryParams), {
            ttlMs: 15000,
            forceRefresh,
        })
            .then((result) => {
                if (!active) return;
                setState({
                    items: result.items,
                    totalCount: result.totalCount,
                    totalPages: result.totalPages,
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage,
                    loading: false,
                    error: null,
                    isEmpty: result.items.length === 0,
                    settledRequestId: requestId,
                });
            })
            .catch((err) => {
                if (!active || err?.isAbort) return;
                const normalized = normalizeError(err, 'Failed to load deals');
                setState((prev) => ({
                    ...prev,
                    loading: false,
                    error: normalized,
                    isEmpty: prev.items.length === 0,
                    settledRequestId: requestId,
                }));
            });

        return () => {
            active = false;
        };
    }, [cacheKey, queryParams, reloadToken, requestId]);

    const { settledRequestId, ...visibleState } = state;

    return {
        ...visibleState,
        loading: settledRequestId !== requestId,
        error: settledRequestId === requestId ? state.error : null,
        page: queryParams.page,
        pageSize: queryParams.pageSize,
        retry,
    };
}