import Link from "next/link";
import { IconChevronLeft, IconChevronRight } from "./icons";

interface Props {
  page: number;
  pageCount: number;
  basePath: string;
  params?: Record<string, string>;
}

function buildHref(basePath: string, params: Record<string, string>, page: number): string {
  const search = new URLSearchParams(params);
  if (page > 1) search.set("sayfa", String(page));
  else search.delete("sayfa");
  const qs = search.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Sayfalama bağlantıları (sunucu tarafı, tamamen çalışır). */
export default function Pagination({ page, pageCount, basePath, params = {} }: Props) {
  if (pageCount <= 1) return null;

  const pages: number[] = [];
  const from = Math.max(1, page - 2);
  const to = Math.min(pageCount, page + 2);
  for (let i = from; i <= to; i++) pages.push(i);

  return (
    <nav className="pagination" aria-label="Sayfalar">
      {page > 1 ? (
        <Link className="page-btn" href={buildHref(basePath, params, page - 1)} rel="prev">
          <IconChevronLeft size={16} /> Önceki
        </Link>
      ) : (
        <span className="page-btn disabled" aria-disabled="true">
          <IconChevronLeft size={16} /> Önceki
        </span>
      )}

      {from > 1 && (
        <>
          <Link className="page-btn" href={buildHref(basePath, params, 1)}>
            1
          </Link>
          {from > 2 && <span className="page-btn disabled">…</span>}
        </>
      )}

      {pages.map((p) =>
        p === page ? (
          <span key={p} className="page-btn current" aria-current="page">
            {p}
          </span>
        ) : (
          <Link key={p} className="page-btn" href={buildHref(basePath, params, p)}>
            {p}
          </Link>
        )
      )}

      {to < pageCount && (
        <>
          {to < pageCount - 1 && <span className="page-btn disabled">…</span>}
          <Link className="page-btn" href={buildHref(basePath, params, pageCount)}>
            {pageCount}
          </Link>
        </>
      )}

      {page < pageCount ? (
        <Link className="page-btn" href={buildHref(basePath, params, page + 1)} rel="next">
          Sonraki <IconChevronRight size={16} />
        </Link>
      ) : (
        <span className="page-btn disabled" aria-disabled="true">
          Sonraki <IconChevronRight size={16} />
        </span>
      )}
    </nav>
  );
}
