/** Client-side paging for lists that were fully loaded. Mirrors the Laravel paginator `meta` block. */
export function paginate(items, page, perPage = 10) {
  const total = items.length
  const last_page = Math.max(1, Math.ceil(total / perPage))
  const current_page = Math.min(Math.max(1, page), last_page)
  const start = (current_page - 1) * perPage
  const data = items.slice(start, start + perPage)
  return {
    data,
    meta: {
      current_page,
      last_page,
      per_page: perPage,
      total,
      from: total === 0 ? 0 : start + 1,
      to: start + data.length
    }
  }
}

/** Normalises a (possibly missing) API meta block so <Pagination> always has what it needs. */
export function normaliseMeta(meta, fallbackCount = 0) {
  return {
    current_page: meta?.current_page || 1,
    last_page: meta?.last_page || 1,
    per_page: meta?.per_page || fallbackCount,
    total: meta?.total ?? fallbackCount,
    from: meta?.from ?? (fallbackCount ? 1 : 0),
    to: meta?.to ?? fallbackCount
  }
}
