import Link from "next/link";
import "./pagination.css";

type PaginationProps = {
  basePath: string;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  extraParams?: Record<string, string | undefined>;
};

function buildPageHref(
  basePath: string,
  page: number,
  extraParams?: Record<string, string | undefined>
) {
  const params = new URLSearchParams();

  if (extraParams) {
    for (const [key, value] of Object.entries(extraParams)) {
      if (value) params.set(key, value);
    }
  }

  // Keep page 1 on the clean URL for SEO
  if (page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function Pagination({
  basePath,
  currentPage,
  totalItems,
  pageSize,
  extraParams,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="croloft-pagination" aria-label="Pagination">
      <p className="croloft-pagination__meta">
        Page {safePage} of {totalPages} ({totalItems} total)
      </p>

      <div className="croloft-pagination__controls">
        <Link
          href={buildPageHref(basePath, safePage - 1, extraParams)}
          aria-disabled={safePage <= 1}
          className={`croloft-pagination__link ${
            safePage <= 1 ? "croloft-pagination__link--disabled" : ""
          }`}
        >
          Previous
        </Link>

        {pages.map((page) => (
          <Link
            key={page}
            href={buildPageHref(basePath, page, extraParams)}
            aria-current={page === safePage ? "page" : undefined}
            className="croloft-pagination__link"
          >
            {page}
          </Link>
        ))}

        <Link
          href={buildPageHref(basePath, safePage + 1, extraParams)}
          aria-disabled={safePage >= totalPages}
          className={`croloft-pagination__link ${
            safePage >= totalPages ? "croloft-pagination__link--disabled" : ""
          }`}
        >
          Next
        </Link>
      </div>
    </nav>
  );
}