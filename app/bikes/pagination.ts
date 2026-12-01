export const BIKES_PER_PAGE = 20;

export type CatalogRoute = "/bikes" | "/brands";
export type CatalogSearchParams = { page?: string | string[] };

export function catalogPageHref(page: number, route: CatalogRoute = "/bikes") {
  return page === 1 ? route : `${route}?page=${page}`;
}

export function getCatalogPage({ page }: CatalogSearchParams, bikeCount: number) {
  if (typeof page !== "string" || !/^\d+$/.test(page)) return 1;
  return Math.max(1, Math.min(Number(page), Math.ceil(bikeCount / BIKES_PER_PAGE)));
}
