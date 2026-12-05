export function getPaginationRange(page = 1, pageSize = 12) {
  const safePage = Math.max(1, Number(page) || 1)
  const safeSize = Math.min(100, Math.max(1, Number(pageSize) || 12))
  const from = (safePage - 1) * safeSize
  const to = from + safeSize - 1
  return { from, to, page: safePage, pageSize: safeSize }
}

export function sanitizeIlike(input = '') {
  return String(input).trim().replace(/[%_,]/g, ' ')
}

export function normalizeError(error, fallbackMessage = 'Something went wrong') {
  if (error?.name === 'AbortError') {
    const abortErr = new Error('Request was cancelled');
    abortErr.isAbort = true;
    return abortErr;
  }

  const message = error?.message || fallbackMessage;
  const isNetworkError =
    error instanceof TypeError ||
    /failed to fetch|networkerror|load failed|fetch failed|err_network/i.test(message);

  const normalized = new Error(
    isNetworkError ? 'Network connection issue. Check your internet and try again.' : message
  );
  normalized.code = error?.code ?? null;
  normalized.details = error?.details ?? null;
  normalized.isNetworkError = isNetworkError;
  return normalized;
}

export function unwrapResult(result, context = 'Supabase query') {
  if (!result) {
    throw normalizeError(null, `${context}: Empty response`);
  }
  if (result.error) {
    throw normalizeError(result.error, `${context}: ${result.error.message}`);
  }
  return result.data;
}

export function unwrapPagedResult(result, page, pageSize, context = 'Supabase query') {
  if (result.error) {
    throw normalizeError(result.error, `${context}: ${result.error.message}`);
  }

  const totalCount = result.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const items = result.data ?? [];

  return {
    items,
    isEmpty: items.length === 0,
    page,
    pageSize,
    totalCount,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}